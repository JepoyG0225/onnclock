import { requireBilling } from '@/lib/billing/manual'
import { NextResponse } from 'next/server'
import { requireAuth, requireAdminOrHR } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = await requireBilling(ctx)
  if (denied) return denied

  const invoices = await prisma.invoice.findMany({
    where: {
      companyId: ctx.companyId,
      // Exclude VOID invoices that were never paid — these are abandoned QR Ph
      // payment sessions (created as VOID, paidAt=null). Real voided invoices
      // (e.g. refunds) will have paidAt set.
      OR: [{ NOT: { status: 'VOID', paidAt: null } }, { notes: { contains: '\"paymentProvider\":\"MANUAL_QR\"' } }],
    },
    orderBy: { createdAt: 'desc' },
    select: {
      notes: true,
      id: true,
      invoiceNo: true,
      status: true,
      periodStart: true,
      periodEnd: true,
      seatCount: true,
      pricePerSeat: true,
      subtotal: true,
      discountPct: true,
      discountAmount: true,
      total: true,
      paymentMethodCode: true,
      paymentMethodLabel: true,
      dueDate: true,
      paidAt: true,
      createdAt: true,
    },
  })

  return NextResponse.json({
    invoices: invoices.map(inv => ({
      ...inv,
      notes: undefined,
      manualPayment: (() => { try { return JSON.parse(inv.notes || '{}').paymentProvider === 'MANUAL_QR' } catch { return false } })(),
      reviewNote: (() => { try { return JSON.parse(inv.notes || '{}').reviewNote ?? null } catch { return null } })(),
      pricePerSeat: Number(inv.pricePerSeat),
      subtotal: Number(inv.subtotal),
      discountPct: Number(inv.discountPct),
      discountAmount: Number(inv.discountAmount),
      total: Number(inv.total),
    })),
  })
}
