import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { requireBilling, subscriptionSnapshot } from '@/lib/billing/manual'
import { randomUUID } from 'node:crypto'
import { computeCreditApplied } from '@/lib/billing/credit'
import { effectiveDiscountPct } from '@/lib/billing/pricing'

const schema = z.object({
  billingCycle: z.enum(['3_MONTH', '6_MONTH', 'ANNUAL']),
  seatCount: z.number().int().min(1),
  pricePerSeat: z.union([z.literal(50), z.literal(100)]).default(50),
})

const DURATION_MONTHS = { '3_MONTH': 3, '6_MONTH': 6, ANNUAL: 12 } as const

const PRORATION_WINDOW_DAYS = 10
const PRORATION_WINDOW_MS = PRORATION_WINDOW_DAYS * 24 * 60 * 60 * 1000

/** Random suffix prevents concurrent checkout invoice-number collisions. */
async function nextInvoiceNo(): Promise<string> {
  return `INV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${randomUUID().slice(0, 12).toUpperCase()}`
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = await requireBilling(ctx)
  if (denied) return denied

  const pending = await prisma.invoice.findFirst({ where: { companyId: ctx.companyId, status: 'UNPAID', notes: { contains: '"paymentProvider":"MANUAL_QR"' } } })
  if (pending) return NextResponse.json({ error: 'A payment is already awaiting review. Please wait for the system administrator.' }, { status: 409 })

  let body: z.infer<typeof schema>
  try {
    body = schema.parse(await req.json())
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { billingCycle, seatCount, pricePerSeat } = body

  const employeeCount = await prisma.employee.count({
    where: { companyId: ctx.companyId, isActive: true },
  })
  const billedSeatCount = Math.max(employeeCount, seatCount)

  const now = new Date()
  const existingSub = await prisma.subscription.findUnique({
    where: { companyId: ctx.companyId },
    select: {
      id: true, status: true, billingCycle: true, pricePerSeat: true,
      seatCount: true, currentPeriodStart: true, currentPeriodEnd: true,
    },
  })

  const months = DURATION_MONTHS[billingCycle]
  const discountPct = effectiveDiscountPct(billingCycle, billedSeatCount)
  const isSameCycleChange = existingSub?.billingCycle === billingCycle
  const withinProrationWindow = Boolean(
    existingSub?.currentPeriodStart &&
    now.getTime() - existingSub.currentPeriodStart.getTime() <= PRORATION_WINDOW_MS,
  )
  const hasActiveRemainingPeriod =
    existingSub?.status === 'ACTIVE' &&
    !!existingSub.currentPeriodEnd &&
    existingSub.currentPeriodEnd.getTime() > now.getTime() &&
    withinProrationWindow

  let periodStart = now
  let periodEnd = new Date(now)
  periodEnd.setMonth(periodEnd.getMonth() + months)

  const subtotalBase = pricePerSeat * months * billedSeatCount
  const newCycleTotal = subtotalBase * (1 - discountPct / 100)

  let subtotal = subtotalBase
  let remainingCredit = 0

  if (hasActiveRemainingPeriod && existingSub?.currentPeriodStart && existingSub.currentPeriodEnd) {
    const periodMs = Math.max(1, existingSub.currentPeriodEnd.getTime() - existingSub.currentPeriodStart.getTime())
    const remainingMs = Math.max(0, existingSub.currentPeriodEnd.getTime() - now.getTime())
    const remainingRatio = Math.min(1, remainingMs / periodMs)
    const existingCycle = (existingSub.billingCycle ?? 'ANNUAL') as keyof typeof DURATION_MONTHS
    const existingMonths = DURATION_MONTHS[existingCycle] ?? 12
    const existingDiscountFactor = 1 - effectiveDiscountPct(existingCycle, Number(existingSub.seatCount ?? 0)) / 100
    const oldCycleTotal = Number(existingSub.pricePerSeat) * existingMonths * Number(existingSub.seatCount) * existingDiscountFactor
    remainingCredit = Math.round(oldCycleTotal * remainingRatio * 100) / 100

    const discountFactor = 1 - discountPct / 100
    if (isSameCycleChange) {
      const delta = Math.max(0, newCycleTotal - oldCycleTotal)
      const prorated = Math.round(delta * remainingRatio * 100) / 100
      subtotal = discountFactor > 0 ? Math.round((prorated / discountFactor) * 100) / 100 : prorated
      periodStart = now
      periodEnd = existingSub.currentPeriodEnd
    } else {
      const net = Math.max(0, newCycleTotal - remainingCredit)
      subtotal = discountFactor > 0 ? Math.round((net / discountFactor) * 100) / 100 : net
    }
  }

  const total = Math.max(0, Math.round((subtotal - (subtotal * discountPct / 100)) * 100) / 100)

  const sub = await prisma.subscription.upsert({
    where: { companyId: ctx.companyId },
    update: { updatedAt: new Date() },
    create: {
      id: `sub_${ctx.companyId}`,
      companyId: ctx.companyId,
      plan: 'TRIAL',
      status: 'TRIAL',
      updatedAt: new Date(),
    },
  })

  const creditBalance = Number(
    (sub as unknown as { creditBalance?: { toNumber(): number } | number }).creditBalance ?? 0,
  )
  const creditApplied = computeCreditApplied(
    typeof creditBalance === 'object' && creditBalance !== null
      ? (creditBalance as { toNumber(): number }).toNumber()
      : creditBalance,
    total,
  )
  const totalAfterCredit = Math.max(0, parseFloat((total - creditApplied).toFixed(2)))



  const invoiceNo = await nextInvoiceNo()
  const dueDate = new Date(now)
  dueDate.setDate(dueDate.getDate() + 7)

  const subscriptionActivationPayload = {
    plan: (billingCycle === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY') as 'ANNUAL' | 'MONTHLY',
    status: 'ACTIVE' as const,
    billingCycle,
    pricePerSeat,
    seatCount: billedSeatCount,
    periodStart: periodStart.toISOString(),
    periodEnd: periodEnd.toISOString(),
    skipPeriodReset: Boolean(hasActiveRemainingPeriod && isSameCycleChange),
    creditApplied,
  }

  const invoice = await prisma.invoice.create({
    data: {
      id: `inv_${randomUUID()}`,
      companyId: ctx.companyId,
      subscriptionId: sub.id,
      invoiceNo,
      status: 'DRAFT',
      periodStart,
      periodEnd,
      seatCount: billedSeatCount,
      pricePerSeat,
      subtotal,
      discountPct,
      discountAmount: subtotal * discountPct / 100,
      total: totalAfterCredit,
      paymentMethodCode: 'MANUAL_QR',
      paymentMethodLabel: 'Scan QR & upload receipt',
      dueDate,
      notes: JSON.stringify({
        paymentProvider: 'MANUAL_QR',
        subscriptionSnapshot: subscriptionSnapshot(sub),
        prorationApplied: hasActiveRemainingPeriod,
        sameCycleProration: isSameCycleChange,
        remainingCredit,
        subscriptionActivationPayload,
      }),
      updatedAt: new Date(),
    },
  })

  return NextResponse.json({
    invoiceNo: invoice.invoiceNo,
    invoiceId: invoice.id,
    amountDue: totalAfterCredit,
    creditApplied,
  })
}
