import { globalPath } from '@/lib/global/paths'
import { NextRequest, NextResponse } from 'next/server'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { regionalProfileSchema } from '@/lib/international/region'
import { allowAuthAttempt, validPasswordLength } from '@/lib/global/account-security'

const registrationSchema = z.object({
 name: z.string().trim().min(1).max(200),
 adminEmail: z.string().trim().toLowerCase().email(),
 adminPassword: z.string().refine(validPasswordLength, 'Use at least 12 characters and no more than 72 UTF-8 bytes.'),
 firstName: z.string().trim().min(1).max(100),
 lastName: z.string().trim().min(1).max(100),
 region: regionalProfileSchema,
}).strict()

export async function POST(req: NextRequest) {
  try {
    const parsed = registrationSchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 422 })
    const { name, adminEmail, adminPassword, firstName, lastName, region } = parsed.data

    if (!await allowAuthAttempt('signup', adminEmail, 3, 3600)) return NextResponse.json({ error: 'Please wait before trying again.' }, { status: 429 })
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const passwordHash = await hash(adminPassword, 12)
    const configuredBaseDomain = (process.env.PORTAL_BASE_DOMAIN || '').trim()
    const requestHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').trim()
    const protocol =
      process.env.NODE_ENV === 'production'
        ? 'https'
        : ((req.headers.get('x-forwarded-proto') || 'http').split(',')[0] || 'http')
    const baseDomain = configuredBaseDomain || requestHost || 'localhost:3000'

    const company = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: adminEmail,
          passwordHash,
          name: `${firstName} ${lastName}`.trim(),
        },
      })

      const company = await tx.company.create({
        data: {
          name,
          email: adminEmail,
          portalSubdomain: null,
          timezone: region.timezone,
          payrollCurrency: region.currency,
          globalPilotProfile: region,
          portalUrl: `${protocol}://${baseDomain}${globalPath('/portal')}`,
        },
      })

      await tx.userCompany.create({
        data: { userId: user.id, companyId: company.id, role: 'COMPANY_ADMIN', isActive: false },
      })

      // Global policies and holidays are configured explicitly; never seed Philippine law.

      const trialEndsAt = new Date()
      trialEndsAt.setDate(trialEndsAt.getDate() + 14)
      await tx.subscription.create({
        data: {
          id: `sub_${company.id}`,
          companyId: company.id,
          plan: 'TRIAL',
          status: 'TRIAL',
          trialEndsAt,
          pricePerSeat: 0,
          seatCount: 0,
          updatedAt: new Date(),
        },
      })

      return company
    })

    return NextResponse.json({ company, activationRequired: true }, { status: 201 })
  } catch (error) {
    console.error('Company creation error:', error)
    return NextResponse.json({ error: 'Failed to create company' }, { status: 500 })
  }
}
