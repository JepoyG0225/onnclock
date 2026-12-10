import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'
import { z } from 'zod'
import { allowAuthAttempt, tokenDigest, validPasswordLength } from '@/lib/global/account-security'

const schema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().refine(validPasswordLength, 'Use at least 12 characters and no more than 72 UTF-8 bytes.'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }

    const { token, password } = parsed.data
    if (!await allowAuthAttempt('reset-submit', token, 5, 3600))
      return NextResponse.json({ error: 'Too many attempts. Request a new reset link.' }, { status: 429 })
    const digest = tokenDigest(token)

    const user = await prisma.user.findUnique({
      where: { passwordResetToken: digest },
      select: { id: true, isActive: true, passwordResetExpiry: true },
    })

    if (!user?.isActive || !user.passwordResetExpiry || user.passwordResetExpiry <= new Date()) {
      return NextResponse.json({ error: 'Reset link is invalid or has expired.' }, { status: 400 })
    }

    const passwordHash = await hash(password, 12)

    const result = await prisma.user.updateMany({
      where: { id: user.id, isActive: true, passwordResetToken: digest, passwordResetExpiry: { gt: new Date() } },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiry: null,
      },
    })

    if (result.count !== 1) return NextResponse.json({ error: 'Reset link is invalid or has expired.' }, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[POST /api/auth/reset-password]', err)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
