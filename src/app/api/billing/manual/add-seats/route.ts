import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { requireBilling, subscriptionSnapshot } from '@/lib/billing/manual'
import { randomUUID } from 'node:crypto'
import { computeCreditApplied } from '@/lib/billing/credit'
import { effectiveDiscountPct } from '@/lib/billing/pricing'

const schema = z.object({
  additionalSeats: z.number().int().min(1).max(1_000),
})

const DURATION_MONTHS = { '3_MONTH': 3, '6_MONTH': 6, ANNUAL: 12, MONTHLY: 1 } as const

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
  const { additionalSeats } = body

  const sub = await prisma.subscription.findUnique({
    where: { companyId: ctx.companyId },
    select: {
      id: true, status: true, billingCycle: true, pricePerSeat: true,
      seatCount: true, currentPeriodStart: true, currentPeriodEnd: true,
      creditBalance: true,
    },
  })
  if (!sub || sub.status !== 'ACTIVE') {
    return NextResponse.json(
      { error: 'Add-seats requires an ACTIVE subscription. Please subscribe to a plan first.' },
      { status: 400 },
    )
  }
  if (!sub.currentPeriodStart || !sub.currentPeriodEnd) {
    return NextResponse.json(
      { error: 'Subscription period is incomplete. Contact support.' },
      { status: 400 },
    )
  }

  const now = new Date()
  const cycleKey = (sub.billingCycle ?? 'ANNUAL') as keyof typeof DURATION_MONTHS
  const cycleMonths = DURATION_MONTHS[cycleKey] ?? 12
  const discountPct = effectiveDiscountPct(cycleKey, Number(sub.seatCount ?? 0) + additionalSeats)
  const pricePerSeat = Number(sub.pricePerSeat)

  const totalCycleMs = Math.max(1, sub.currentPeriodEnd.getTime() - sub.currentPeriodStart.getTime())
  const remainingMs = Math.max(0, sub.currentPeriodEnd.getTime() - now.getTime())
  const remainingRatio = Math.min(1, remainingMs / totalCycleMs)
  if (remainingRatio <= 0) {
    return NextResponse.json(
      { error: 'Your current cycle has ended. Please renew before adding seats.' },
      { status: 400 },
    )
  }

  const subtotalBase = parseFloat(
    (additionalSeats * cycleMonths * pricePerSeat * remainingRatio).toFixed(2),
  )
  const discountAmount = parseFloat((subtotalBase * discountPct / 100).toFixed(2))
  const total = Math.max(0, parseFloat((subtotalBase - discountAmount).toFixed(2)))

  const creditBalance = Number(sub.creditBalance ?? 0)
  const creditApplied = computeCreditApplied(creditBalance, total)
  const totalAfterCredit = Math.max(0, parseFloat((total - creditApplied).toFixed(2)))



  const invoiceNo = await nextInvoiceNo()
  const dueDate = new Date(now)
  dueDate.setDate(dueDate.getDate() + 7)

  const subscriptionActivationPayload = {
    addSeats: additionalSeats,
    pricePerSeat,
    billingCycle: cycleKey,
    status: 'ACTIVE' as const,
    creditApplied,
  }

  const invoice = await prisma.invoice.create({
    data: {
      id: `inv_${randomUUID()}`,
      companyId: ctx.companyId,
      subscriptionId: sub.id,
      invoiceNo,
      status: 'DRAFT',
      periodStart: now,
      periodEnd: sub.currentPeriodEnd,
      seatCount: additionalSeats,
      pricePerSeat,
      subtotal: subtotalBase,
      discountPct,
      discountAmount,
      total: totalAfterCredit,
      paymentMethodCode: 'MANUAL_QR',
      paymentMethodLabel: 'Scan QR & upload receipt',
      dueDate,
      notes: JSON.stringify({
        paymentProvider: 'MANUAL_QR',
        subscriptionSnapshot: subscriptionSnapshot(sub),
        addSeatsRequest: {
          additionalSeats,
          remainingRatio,
          cycleMonths,
          discountPct,
        },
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
