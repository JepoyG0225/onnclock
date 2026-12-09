import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import { prisma } from '@/lib/prisma'
import { jurisdictionSchema } from '@/lib/global/jurisdiction'

async function access(id: string, write: boolean) {
  const result = await requireAuth()
  if (result.error) return result
  if (!await ctxHasPermission(result.ctx, write ? 'employees:write' : 'employees:read')) {
    return { ctx: null, error: NextResponse.json({ error: 'Access denied.' }, { status: 403 }) }
  }
  const employee = await prisma.employee.findFirst({ where: {
    id, companyId: result.ctx.companyId,
    ...(result.ctx.managedDepartmentId ? { departmentId: result.ctx.managedDepartmentId } : {}),
  }, select: { id: true } })
  if (!employee) return { ctx: null, error: NextResponse.json({ error: 'Employee not found.' }, { status: 404 }) }
  return result
}
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { ctx, error } = await access(id, false)
  if (error) return error
  const records = await prisma.$queryRaw<Array<{ id: string; profile: Record<string, unknown>; createdAt: Date }>>`
    SELECT "id", "profile", "createdAt" FROM "global"."employee_jurisdictions"
    WHERE "companyId" = ${ctx.companyId} AND "employeeId" = ${id}
    ORDER BY "effectiveFrom" DESC`
  return NextResponse.json({ records: records.map(row => ({ ...row.profile, id: row.id, createdAt: row.createdAt })) })
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { ctx, error } = await access(id, true)
  if (error) return error
  const parsed = jurisdictionSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 422 })
  const recordId = randomUUID()
  const saved = await prisma.$transaction(async tx => {
    const count = await tx.$executeRaw`
      INSERT INTO "global"."employee_jurisdictions" ("id", "employeeId", "companyId", "effectiveFrom", "profile", "createdBy")
      VALUES (${recordId}, ${id}, ${ctx.companyId}, ${parsed.data.effectiveFrom}::date, ${JSON.stringify(parsed.data)}::jsonb, ${ctx.userId})
      ON CONFLICT ("employeeId", "effectiveFrom") DO NOTHING`
    if (!count) return false
    await tx.auditLog.create({ data: { companyId: ctx.companyId, userId: ctx.userId, action: 'CREATE',
      entity: 'EmployeeJurisdiction', entityId: recordId, newValues: { employeeId: id, ...parsed.data } } })
    return true
  })
  if (!saved) return NextResponse.json({ error: 'A jurisdiction already exists for this date. Existing history is preserved; choose a new effective date.' }, { status: 409 })
  return NextResponse.json({ id: recordId }, { status: 201 })
}
