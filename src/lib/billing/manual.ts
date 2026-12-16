import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getEffectivePermissions } from '@/lib/auth/effective-permissions'
import type { AuthContext } from '@/lib/api-auth'

export async function requireBilling(ctx: AuthContext) {
  if (!ctx.companyId) return NextResponse.json({ error: 'Select a company first.' }, { status: 400 })
  const permissions = await getEffectivePermissions(ctx.actorRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : ctx.role, ctx.companyId, ctx.userId)
  return permissions.includes('billing:manage') ? null : NextResponse.json({ error: 'Billing management permission required.' }, { status: 403 })
}

export function validProof(value: string) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match) return false
  const bytes = Buffer.from(match[2], 'base64')
  if (!bytes.length || bytes.length > 1_800_000 || bytes.toString('base64') !== match[2]) return false
  if (match[1] === 'png') return bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
  if (match[1] === 'jpeg') return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
  return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
}

export const proofSchema = z.object({
  paymentMethodCode: z.string().min(1).max(80),
  reference: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{4,80}$/, 'Enter the transfer reference (4–80 letters, numbers or hyphens).'),
  proofOfPaymentDataUrl: z.string().max(2_500_000).refine(validProof, 'Upload a PNG, JPG or WebP receipt up to 1.8 MB.'),
})

export function subscriptionSnapshot(sub: { status: string; billingCycle: string | null; seatCount: number; pricePerSeat: unknown; currentPeriodStart: Date | null; currentPeriodEnd: Date | null }) {
  return JSON.stringify([sub.status, sub.billingCycle, sub.seatCount, Number(sub.pricePerSeat), sub.currentPeriodStart?.toISOString() ?? null, sub.currentPeriodEnd?.toISOString() ?? null])
}
