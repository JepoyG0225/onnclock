import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, requireSuperAdmin } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

interface ProofPayload {
  proofOfPaymentDataUrl?: string | null
  proofUploadedAt?: string
  reference?: string
  reviewNote?: string
  manualEntry?: boolean
  adminNotes?: string | null
  // Digital payment fields (QR Ph / Maya)
  paymentProvider?: string | null
  paymentIntentId?: string | null
  mayaCheckoutId?: string | null
}

export async function GET() {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = requireSuperAdmin(ctx)
  if (denied) return denied

  const invoices = await prisma.invoice.findMany({
    where: {
      notes: { not: null },
      status: { not: 'DRAFT' },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      company: {
        select: { id: true, name: true, email: true },
      },
    },
    take: 300,
  })

  const payments = invoices
    .map((invoice) => {
      let parsed: ProofPayload = {}
      if (invoice.notes) {
        try {
          parsed = JSON.parse(invoice.notes) as ProofPayload
        } catch {
          parsed = {}
        }
      }
      // Show if: has proof image, manually recorded by admin, OR paid via digital provider (QR Ph / Maya)
      const isDigitalPayment = !!(parsed.paymentProvider && !['MANUAL', 'MANUAL_QR'].includes(parsed.paymentProvider))
      if (!parsed.proofOfPaymentDataUrl && !parsed.manualEntry && !isDigitalPayment) return null

      return {
        id: invoice.id,
        invoiceNo: invoice.invoiceNo,
        company: invoice.company,
        status: invoice.status,
        total: Number(invoice.total),
        paymentMethodLabel: invoice.paymentMethodLabel,
        createdAt: invoice.createdAt,
        paidAt: invoice.paidAt,
        proofOfPaymentDataUrl: parsed.proofOfPaymentDataUrl ?? null,
        proofUploadedAt: parsed.proofUploadedAt ?? null,
        manualEntry: parsed.manualEntry ?? false,
        adminNotes: parsed.reviewNote || parsed.adminNotes || null,
        reference: parsed.reference ?? null,
        // Digital payment fields — passed through for UI badge/display
        paymentProvider: parsed.paymentProvider ?? null,
        paymentIntentId: parsed.paymentIntentId ?? null,
        mayaCheckoutId: parsed.mayaCheckoutId ?? null,
      }
    })
    .filter(Boolean)

  return NextResponse.json({ payments })
}


export async function POST(req: NextRequest) {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = requireSuperAdmin(ctx)
  if (denied) return denied

  const body = await req.json()
  const { companyId, amount, paymentMethodLabel, notes, status, proofOfPaymentDataUrl } = body

  if (!companyId || !amount) {
    return NextResponse.json({ error: 'companyId and amount are required' }, { status: 400 })
  }

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { id: true } })
  if (!company) return NextResponse.json({ error: 'Company not found' }, { status: 404 })

  // Get or create subscription reference
  const sub = await prisma.subscription.upsert({
    where: { companyId },
    update: {},
    create: {
      id: `sub_${companyId}`,
      companyId,
      plan: 'MONTHLY',
      status: 'ACTIVE',
      billingCycle: 'MONTHLY',
      pricePerSeat: 50,
      seatCount: 1,
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
      updatedAt: new Date(),
    },
    select: { id: true },
  })

  const invoiceNo = `INV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${randomUUID().slice(0, 12).toUpperCase()}`

  const now = new Date()
  const invoice = await prisma.invoice.create({
    data: {
      id: `inv_manual_${companyId}_${Date.now()}`,
      companyId,
      subscriptionId: sub.id,
      invoiceNo,
      status: status ?? 'PAID',
      periodStart: now,
      periodEnd: now,
      seatCount: 0,
      pricePerSeat: 0,
      subtotal: Number(amount),
      discountPct: 0,
      discountAmount: 0,
      total: Number(amount),
      paymentMethodLabel: paymentMethodLabel ?? 'Manual',
      paymentMethodCode: 'MANUAL',
      dueDate: now,
      paidAt: status === 'PAID' || !status ? now : null,
      notes: JSON.stringify({
        proofOfPaymentDataUrl: proofOfPaymentDataUrl ?? null,
        proofUploadedAt: now.toISOString(),
        manualEntry: true,
        adminNotes: notes ?? null,
      }),
      updatedAt: now,
    },
    include: { company: { select: { id: true, name: true, email: true } } },
  })

  return NextResponse.json({ invoice })
}

