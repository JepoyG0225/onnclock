import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendPasswordResetEmail } from '@/lib/mailer'
import crypto from 'crypto'
import { allowAuthAttempt, globalPublicOrigin, tokenDigest } from '@/lib/global/account-security'
import { z } from 'zod'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()
    if (!z.string().email().max(254).safeParse(email).success) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    if (process.env.GLOBAL_EMAIL_ENABLED !== 'true' || !process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS)
      return NextResponse.json({ error: 'Password recovery is temporarily unavailable. Contact your administrator.' }, { status: 503 })
    const appUrl = globalPublicOrigin()
    if (!await allowAuthAttempt('password-reset', email, 3, 3600)) return NextResponse.json({ ok: true })
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      select: { id: true, email: true, isActive: true },
    })

    // Always return success to avoid leaking whether an email exists
    if (!user || !user.isActive) {
      return NextResponse.json({ ok: true })
    }

    const token = crypto.randomBytes(32).toString('hex')
    const expiry = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken: tokenDigest(token), passwordResetExpiry: expiry },
    })

    const resetUrl = `${appUrl}/reset-password?token=${token}`

    try {
      await sendPasswordResetEmail(user.email, resetUrl)
    } catch (mailErr) {
      console.error('[global password recovery] Delivery failed')
      await prisma.user.updateMany({ where: { id: user.id, passwordResetToken: tokenDigest(token) }, data: { passwordResetToken: null, passwordResetExpiry: null } })
      // Still return ok — don't leak internal errors to the client
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[POST /api/auth/forgot-password]', err)
    return NextResponse.json({ ok: true })
  }
}
