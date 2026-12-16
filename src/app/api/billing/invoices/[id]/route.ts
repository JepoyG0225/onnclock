import { requireBilling } from '@/lib/billing/manual'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, requireAdminOrHR } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { ensureDefaultPaymentMethods } from '@/lib/billing/payment-methods'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = await requireBilling(ctx)
  if (denied) return denied

  await ensureDefaultPaymentMethods()

  const invoice = await prisma.invoice.findFirst({
    where: { id, companyId: ctx.companyId },
    include: {
      company: {
        select: { name: true, email: true, address: true, city: true, province: true, phone: true, tin: true },
      },
      subscription: {
        select: { seatCount: true, pricePerSeat: true },
      },
    },
  })
  if (!invoice) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const paymentMethods = await prisma.paymentMethod.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  const rawPricePerSeat = Number(invoice.pricePerSeat)
  const rawSeatCount = Number(invoice.seatCount)
  const fallbackPricePerSeat = Number(invoice.subscription?.pricePerSeat ?? 0)
  const fallbackSeatCount = Number(invoice.subscription?.seatCount ?? 0)
  const effectivePricePerSeat = rawPricePerSeat > 0 ? rawPricePerSeat : fallbackPricePerSeat

  let effectiveSeatCount = rawSeatCount > 0 ? rawSeatCount : fallbackSeatCount
  // Derive months from the pre-discount subtotal (subtotal = price × months ×
  // seats) when we know the price and seats — this stays correct now that 3M/6M
  // plans can also carry a discount. Fall back to the legacy discount heuristic
  // only when seats are unknown (old invoices that predate stored seatCount).
  const monthsBilled = effectivePricePerSeat > 0 && effectiveSeatCount > 0
    ? Math.max(1, Math.round(Number(invoice.subtotal) / (effectivePricePerSeat * effectiveSeatCount)))
    : (Number(invoice.discountPct) > 0 ? 12 : 1)
  if (effectiveSeatCount <= 0 && effectivePricePerSeat > 0) {
    const estimatedSeats = Math.round(Number(invoice.subtotal) / (effectivePricePerSeat * monthsBilled))
    effectiveSeatCount = Math.max(1, estimatedSeats)
  }

  return NextResponse.json({
    invoice: {
      ...invoice,
      pricePerSeat: rawPricePerSeat,
      subtotal: Number(invoice.subtotal),
      discountPct: Number(invoice.discountPct),
      discountAmount: Number(invoice.discountAmount),
      total: Number(invoice.total),
      effectivePricePerSeat,
      effectiveSeatCount,
      monthsBilled,
    },
    paymentMethods,
  })
}

// Approval is restricted to the system-admin review endpoint.
export async function PATCH() {
  return NextResponse.json({ error: 'Payments must be reviewed in System Admin > Payments.' }, { status: 403 })
}
