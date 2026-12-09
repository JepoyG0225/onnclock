import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import { prisma } from '@/lib/prisma'
import { deductionConfigSchema } from '@/lib/global/deductions'
import { regionalProfileSchema } from '@/lib/international/region'

async function access(write = false) {
  const result = await requireAuth()
  if (result.error) return result
  if (!(await ctxHasPermission(result.ctx, write ? 'settings:write' : 'settings:read')))
    return { ctx: null, error: NextResponse.json({ error: 'Access denied.' }, { status: 403 }) }
  return result
}
export async function GET() {
  const { ctx, error } = await access()
  if (error) return error
  const company = await prisma.company.findUnique({ where: { id: ctx.companyId }, select: { globalDeductionConfig: true, globalPilotProfile: true, payrollCurrency: true } })
  if (!company) return NextResponse.json({ error: 'Company not found.' }, { status: 404 })
  const config = deductionConfigSchema.safeParse(company.globalDeductionConfig ?? { version: 0, rules: [] })
  if (!config.success) return NextResponse.json({ error: 'Saved deduction settings need administrator review.' }, { status: 409 })
  return NextResponse.json({ config: config.data, profile: company.globalPilotProfile, currency: company.payrollCurrency }, { headers: { 'Cache-Control': 'no-store' } })
}
export async function PUT(req: NextRequest) {
  const { ctx, error } = await access(true)
  if (error) return error
  const parsed = deductionConfigSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 422 })
  const outcome = await prisma.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "global"."companies" WHERE "id" = ${ctx.companyId} FOR UPDATE`
    const company = await tx.company.findUniqueOrThrow({ where: { id: ctx.companyId }, select: { globalDeductionConfig: true, globalPilotProfile: true } })
    const profile = regionalProfileSchema.safeParse(company.globalPilotProfile)
    if (!profile.success) return { error: 'Save your company country and region first.', status: 422 }
    if (profile.data.country !== 'US' && parsed.data.rules.some(r => r.state)) return { error: 'US state filters can only be used in US workspaces.', status: 422 }
    const current = deductionConfigSchema.safeParse(company.globalDeductionConfig ?? { version: 0, rules: [] })
    if (!current.success || current.data.version !== parsed.data.version) return { error: 'These settings changed. Reload before saving to avoid overwriting another administrator.', status: 409 }
    const config = { ...parsed.data, version: current.data.version + 1 }
    await tx.company.update({ where: { id: ctx.companyId }, data: { globalDeductionConfig: config } })
    await tx.auditLog.create({ data: { companyId: ctx.companyId, userId: ctx.userId, action: 'UPDATE', entity: 'GlobalDeductionConfig', entityId: ctx.companyId, oldValues: current.data, newValues: config } })
    return { config }
  })
  if ('error' in outcome) return NextResponse.json({ error: outcome.error }, { status: outcome.status })
  return NextResponse.json(outcome)
}
