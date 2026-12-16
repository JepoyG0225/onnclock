import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAuth, requireSuperAdmin } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { subscriptionSnapshot } from '@/lib/billing/manual'

const schema = z.object({ status: z.enum(['PAID', 'VOID']), note: z.string().trim().max(500).default('') })

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = requireSuperAdmin(ctx)
  if (denied) return denied
  const body = schema.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Choose approve or reject.' }, { status: 400 })
  if (body.data.status === 'VOID' && !body.data.note) return NextResponse.json({ error: 'Enter a rejection reason.' }, { status: 400 })
  const { id } = await params
  try {
    const invoice = await prisma.$transaction(async tx => {
      const found = await tx.invoice.findUnique({ where: { id } })
      if (!found) throw new Error('Payment not found.')
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${`billing:${found.companyId}`}))`
      const row = await tx.invoice.findUniqueOrThrow({ where: { id } })
      if (row.status === body.data.status) return { id, status: row.status, paidAt: row.paidAt }
      if (row.status !== 'UNPAID') throw new Error('Only pending payments can be reviewed.')
      const notes = JSON.parse(row.notes || '{}')
      if (!['MANUAL', 'MANUAL_QR'].includes(notes.paymentProvider) && !notes.manualEntry) throw new Error('Digital payments must be confirmed by their payment provider.')
      if (!notes.proofOfPaymentDataUrl && !notes.manualEntry) throw new Error('A payment receipt is required.')
      const now = new Date()
      const changed = await tx.invoice.updateMany({ where: { id, status: 'UNPAID' }, data: {
        status: body.data.status, paidAt: body.data.status === 'PAID' ? now : null, updatedAt: now,
        notes: JSON.stringify({ ...notes, reviewNote: body.data.note, reviewedAt: now.toISOString(), reviewedBy: ctx.userId }),
      } })
      if (changed.count !== 1) throw new Error('Payment already reviewed. Refresh the list.')
      const activation = notes.subscriptionActivationPayload
      if (body.data.status === 'PAID' && activation) {
        const sub = await tx.subscription.findUniqueOrThrow({ where: { id: row.subscriptionId } })
        if (sub.companyId !== row.companyId) throw new Error('Subscription company mismatch.')
        if (notes.subscriptionSnapshot && notes.subscriptionSnapshot !== subscriptionSnapshot(sub)) throw new Error('The subscription changed after this payment was quoted. Reject and reconcile the payment before requesting a new quote.')
        const credit = Number(activation.creditApplied ?? 0)
        if (!Number.isFinite(credit) || credit < 0 || Number(sub.creditBalance) < credit) throw new Error('The quoted billing credit is no longer available.')
        if ((activation.addSeats || activation.skipPeriodReset) && (!sub.currentPeriodEnd || sub.currentPeriodEnd <= now)) throw new Error('The original subscription period has ended. Reconcile this payment before renewal.')
        const end = new Date(now)
        const months: Record<string, number> = { '3_MONTH': 3, '6_MONTH': 6, ANNUAL: 12, MONTHLY: 1 }
        end.setMonth(end.getMonth() + (months[activation.billingCycle] ?? 12))
        const result = await tx.subscription.updateMany({ where: { id: sub.id, companyId: row.companyId, updatedAt: sub.updatedAt, creditBalance: { gte: credit } }, data: {
          ...(activation.addSeats ? { seatCount: { increment: Number(activation.addSeats) } } : {
            plan: activation.plan, status: 'ACTIVE', billingCycle: activation.billingCycle,
            seatCount: Number(activation.seatCount), pricePerSeat: Number(activation.pricePerSeat),
            ...(activation.skipPeriodReset ? {} : { currentPeriodStart: now, currentPeriodEnd: end }),
            trialEndsAt: null, cancelledAt: null,
          }),
          creditBalance: { decrement: credit }, updatedAt: now,
        } })
        if (result.count !== 1) throw new Error('Subscription changed during review. Please retry.')
      }
      return { id, status: body.data.status, paidAt: body.data.status === 'PAID' ? now : null }
    }, { timeout: 15000 })
    return NextResponse.json({ invoice })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Payment review failed.' }, { status: 409 })
  }
}
