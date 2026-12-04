import { NextRequest, NextResponse } from 'next/server'
import { encode } from 'next-auth/jwt'
import { prisma } from '@/lib/prisma'
import { verifyDesktopToken } from '@/lib/desktop-token'

// Employee self-service only. Never promote the desktop token into an admin session.
export async function POST(req: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) return NextResponse.json({ error: 'Session configuration unavailable' }, { status: 503 })
  const bearer = req.headers.get('authorization')
  const actor = bearer?.startsWith('Bearer ') ? verifyDesktopToken(bearer.slice(7)) : null
  if (!actor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const [membership, employee] = await Promise.all([
    prisma.userCompany.findFirst({ where: { userId: actor.userId, companyId: actor.companyId, isActive: true, user: { isActive: true }, company: { isActive: true } }, select: { user: { select: { name: true, email: true } } } }),
    prisma.employee.findFirst({ where: { userId: actor.userId, companyId: actor.companyId, isActive: true }, select: { id: true } }),
  ])
  if (!membership || !employee) return NextResponse.json({ error: 'An active employee account is required.' }, { status: 403 })
  const secure = req.nextUrl.protocol === 'https:'
  const customCookie = process.env.NODE_ENV === 'production' && !!process.env.PORTAL_BASE_DOMAIN
  const name = customCookie ? '__Secure-next-auth.session-token' : secure ? '__Secure-authjs.session-token' : 'authjs.session-token'
  const maxAge = Math.min(8 * 60 * 60, Math.floor((actor.exp - Date.now()) / 1000))
  if (maxAge <= 0) return NextResponse.json({ error: 'Session expired' }, { status: 401 })
  const value = await encode({ secret, salt: name, maxAge, token: { id: actor.userId, sub: actor.userId, email: membership.user.email, name: membership.user.name, companyId: actor.companyId, role: 'EMPLOYEE' } })
  return NextResponse.json({ name, value, maxAge }, { headers: { 'Cache-Control': 'no-store' } })
}
