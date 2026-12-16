import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { proofSchema, requireBilling, subscriptionSnapshot } from '@/lib/billing/manual'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const denied = await requireBilling(ctx)
  if (denied) return denied
  if (Number(req.headers.get('content-length')) > 2_600_000) return NextResponse.json({ error: 'Receipt is too large.' }, { status: 413 })
  const parsed = proofSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 })
  const { id } = await params
  const body = parsed.data
  try {
    const invoice = await prisma.$transaction(async tx => {
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${`billing:${ctx.companyId}`}))`
      await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${`receipt:${body.paymentMethodCode}:${body.reference}`}))`
      const row = await tx.invoice.findFirst({ where: { id, companyId: ctx.companyId } })
      if (!row) throw new Error('Invoice not found.')
      const notes = JSON.parse(row.notes || '{}')
      if (notes.paymentProvider !== 'MANUAL_QR') throw new Error('This invoice does not accept manual proof.')
      if (row.status === 'UNPAID' && notes.reference === body.reference) return { id: row.id, invoiceNo: row.invoiceNo }
      if (row.status !== 'DRAFT' || row.dueDate < new Date()) throw new Error('This payment quote is no longer available. Start a new payment.')
      const sub = await tx.subscription.findUniqueOrThrow({ where: { id: row.subscriptionId } })
      if (notes.subscriptionSnapshot !== subscriptionSnapshot(sub)) throw new Error('Your subscription changed. Start a new payment for the updated amount.')
      const pending = await tx.invoice.findFirst({ where: { companyId: ctx.companyId, status: 'UNPAID', notes: { contains: '\"paymentProvider\":\"MANUAL_QR\"' } } })
      if (pending) throw new Error('You already have a payment awaiting review. Please wait for the system administrator.')
      const duplicate = await tx.invoice.findFirst({ where: { paymentMethodCode: body.paymentMethodCode, status: { in: ['UNPAID', 'PAID'] }, notes: { contains: `"reference":"${body.reference}"` } } })
      if (duplicate) throw new Error('This transfer reference has already been submitted.')
      const method = await tx.paymentMethod.findFirst({ where: { code: body.paymentMethodCode, isActive: true, qrImageUrl: { not: null } } })
      if (!method) throw new Error('This payment method is unavailable.')
      const changed = await tx.invoice.updateMany({ where: { id, companyId: ctx.companyId, status: 'DRAFT' }, data: {
        status: 'UNPAID', paymentMethodCode: method.code, paymentMethodLabel: method.label,
        notes: JSON.stringify({ ...notes, ...body, proofUploadedAt: new Date().toISOString(), submittedBy: ctx.userId }), updatedAt: new Date(),
      } })
      if (changed.count !== 1) throw new Error('Payment changed. Please refresh.')
      return { id: row.id, invoiceNo: row.invoiceNo }
    }, { timeout: 15000 })
    return NextResponse.json({ invoice })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Unable to submit payment.' }, { status: 409 })
  }
}
