import { eligibleOtHours } from '@/lib/payroll/ot-policy'
import { resolveShiftForDtr, type DtrShiftAssignment } from '@/lib/timesheet/compute'
import { activityScope } from '@/lib/attendance/activities'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, resolveCompanyIdForRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { buildOtMapKey, getResolvedAutoOtDays, getApprovedOtHoursMap, isOvertimeEnabledForCompany } from '@/lib/overtime-requests'
import { dtrSchema, upsertDtrRecord } from '@/lib/timesheet/dtr-upsert'

function rawOvertimeHours(record: { overtimeHours: unknown; regularHours: unknown; timeIn: Date | null; timeOut: Date | null; breakIn: Date | null; breakOut: Date | null }) {
  // Zero is a valid computed/imported result. Reconstructing OT here with
  // an assumed break invents pending hours that have no matching request.
  return Math.max(0, Number(record.overtimeHours ?? 0))
}

export async function GET(req: NextRequest) {
  const { ctx, error } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const companyId = resolveCompanyIdForRequest(ctx, req)
  const employeeId  = searchParams.get('employeeId')
  const periodStart = searchParams.get('from')
  const periodEnd   = searchParams.get('to')
  const completed   = searchParams.get('completed')
  const page        = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
  const limit       = Math.min(2000, parseInt(searchParams.get('limit') ?? '31'))

  const where: Record<string, unknown> = {}
  if (!companyId) {
    return NextResponse.json({ error: 'companyId is required' }, { status: 400 })
  }
  where.employee = {
    ...await activityScope({ ...ctx, companyId }),
    ...(employeeId ? { id: employeeId } : {}),
  }

  if (periodStart && periodEnd) {
    const start = new Date(periodStart)
    const end = new Date(periodEnd)
    const endPlus = new Date(end)
    endPlus.setDate(endPlus.getDate() + 1)
    where.date = {
      gte: start,
      lt: endPlus,
    }
  }

  if (completed === '1' || completed === 'true') {
    where.timeOut = { not: null }
  }

  const [records, total, approvedOtMap, companyOvertimeEnabled, resolvedOtDays] = await Promise.all([
    prisma.dTRRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            employeeNo: true,
            overtimePayOverride: true,
            trackTime: true,
            disableHolidayPay: true,
            disableEarlyInOt: true,
            disableBeyondScheduleOt: true,
            workScheduleId: true,
            department: { select: { name: true } },
            workSchedule: true,
          },
        },
        _count: {
          select: {
            screenCaptures: true,
          },
        },
      },
      orderBy: [{ date: 'desc' }, { employee: { lastName: 'asc' } }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.dTRRecord.count({ where }),
    periodStart && periodEnd
      ? getApprovedOtHoursMap({
          companyId,
          dateFrom: new Date(periodStart),
          dateTo: new Date(periodEnd),
        })
      : Promise.resolve(new Map<string, number>()),
    isOvertimeEnabledForCompany(companyId),
    periodStart && periodEnd ? getResolvedAutoOtDays({ companyId, dateFrom: new Date(periodStart), dateTo: new Date(periodEnd) }) : Promise.resolve(new Set<string>()),
  ])

  // Resolve per-day schedules in one query, not one concurrent query per timesheet.
  const restrictedRecords = records.filter(r => r.employee.disableEarlyInOt !== r.employee.disableBeyondScheduleOt)
  const assignmentsByDay = new Map<string, DtrShiftAssignment[]>()
  if (restrictedRecords.length) {
    const dates = restrictedRecords.map(r => r.date.getTime())
    const assignments = await prisma.employeeShiftAssignment.findMany({
      where: {
        employeeId: { in: [...new Set(restrictedRecords.map(r => r.employeeId))] },
        date: { gte: new Date(Math.min(...dates)), lte: new Date(Math.max(...dates)) },
        isRestDay: false,
      },
      orderBy: { id: 'asc' },
      select: { employeeId: true, date: true, timeIn: true, timeOut: true,
        schedule: { select: { timezone: true, timeIn: true, timeOut: true, breakMinutes: true, workHoursPerDay: true, breakEnabled: true } },
      },
    })
    for (const assignment of assignments) {
      const key = buildOtMapKey(assignment.employeeId, assignment.date)
      const group = assignmentsByDay.get(key) ?? []
      group.push(assignment)
      assignmentsByDay.set(key, group)
    }
  }

  const normalized = await Promise.all(records.map(async ({ _count, clockInPhoto, breakInPhoto, breakOutPhoto, clockOutPhoto, ...record }) => {
    const otEnabled = (companyOvertimeEnabled || record.employee.overtimePayOverride) && !(record.employee.disableEarlyInOt && record.employee.disableBeyondScheduleOt)
    const approvedOt = approvedOtMap.get(buildOtMapKey(record.employeeId, record.date)) ?? 0
    let rawOt = rawOvertimeHours(record)
    const policy = record.employee
    if (policy.disableEarlyInOt && policy.disableBeyondScheduleOt) {
      rawOt = 0
    } else if (policy.disableEarlyInOt || policy.disableBeyondScheduleOt) {
      const shift = await resolveShiftForDtr({
        employeeId: record.employeeId, date: record.date, actualTimeIn: record.timeIn,
        assignments: assignmentsByDay.get(buildOtMapKey(record.employeeId, record.date)) ?? [],
        employee: { ...policy, workSchedule: policy.workSchedule ? {
          ...policy.workSchedule,
          breakMinutes: policy.workSchedule.breakEnabled === false ? 0 : policy.workSchedule.breakMinutes,
        } : null },
      })
      rawOt = Math.min(rawOt, eligibleOtHours(record, shift, policy))
    }
    return {
      ...record,
      selfieCount: [clockInPhoto, breakInPhoto, breakOutPhoto, clockOutPhoto].filter(Boolean).length,
      // `overtimeHours` stays APPROVED-only — payroll pays approved OT, and
      // the employee portal reads this field, so it must not promise hours
      // nobody has signed off on.
      overtimePayEnabled: Boolean(otEnabled),
      overtimeHours: otEnabled ? approvedOt : 0,
      // OT that's on the clock data but not yet approved. Surfaced separately
      // so the timesheet column can show hours as they're worked instead of
      // sitting blank until an approver acts — without inflating the paid
      // figure above. Approved hours are subtracted so a partially-approved
      // day doesn't double-count.
      pendingOvertimeHours: otEnabled && !resolvedOtDays.has(buildOtMapKey(record.employeeId, record.date))
        ? Math.round(Math.max(0, rawOt - approvedOt) * 100) / 100
        : 0,
      unreportedOvertimeHours: 0,
      screenCaptureCount: _count.screenCaptures,
    }
  }))

  return NextResponse.json({ records: normalized, total, page, limit })
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireAuth()
  if (error) return error
  const companyId = resolveCompanyIdForRequest(ctx, req)
  if (!companyId) {
    return NextResponse.json({ error: 'companyId is required' }, { status: 400 })
  }

  const body = await req.json()
  const parsed = dtrSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const record = await upsertDtrRecord(companyId, parsed.data)
  if (!record) return NextResponse.json({ error: 'Employee not found' }, { status: 404 })

  return NextResponse.json(record, { status: 201 })
}
