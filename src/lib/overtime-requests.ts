import { prisma } from '@/lib/prisma'
import { resolveShiftForDtr } from '@/lib/timesheet/compute'
import { eligibleOtHours } from '@/lib/payroll/ot-policy'

const AUTO_OT_REASON_PREFIX = '[AUTO_OT]'

// A single exclusion still permits the other OT category. Both disable OT entirely.
export const OT_ELIGIBLE_EMPLOYEE = { NOT: { disableEarlyInOt: true, disableBeyondScheduleOt: true } } as const

function formatManilaDateKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function formatManilaTime(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const hh = parts.find(p => p.type === 'hour')?.value ?? '00'
  const mm = parts.find(p => p.type === 'minute')?.value ?? '00'
  return `${hh}:${mm}`
}

function buildAutoReason(hours: number): string {
  return `${AUTO_OT_REASON_PREFIX} Auto-generated from attendance (${hours.toFixed(2)}h). Awaiting approval.`
}

/**
 * Whether this employee is on DTR-based pay.
 *
 * Overtime is derived from clock data, so it only means anything for someone
 * whose pay is computed from their DTR. Fails CLOSED (returns false) if the
 * employee can't be read — better to skip creating an overtime row than to
 * invent one for somebody who may not be entitled to it.
 */
export async function isTimeTrackedEmployee(employeeId: string): Promise<boolean> {
  try {
    const emp = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { trackTime: true },
    })
    return emp?.trackTime === true
  } catch {
    return false
  }
}

/** Cap request hours using the same employee exclusions as Timesheets. */
export async function eligibleAutoOtRequestHours(companyId: string, employeeId: string, date: Date, hours: number): Promise<number> {
  const employee = await prisma.employee.findFirst({ where: { id: employeeId, companyId }, include: { workSchedule: true } })
  if (!employee || !employee.trackTime || (employee.disableEarlyInOt && employee.disableBeyondScheduleOt)) return 0
  const stored = Math.max(0, Number(hours) || 0)
  if (!employee.disableEarlyInOt && !employee.disableBeyondScheduleOt) return stored
  const sessions = await prisma.dTRRecord.findMany({ where: { employeeId, date, timeIn: { not: null }, timeOut: { not: null } } })
  let cap = 0
  for (const session of sessions) {
    const shift = await resolveShiftForDtr({ employeeId, date: session.date, actualTimeIn: session.timeIn, employee: { ...employee, workSchedule: employee.workSchedule ? { ...employee.workSchedule, breakMinutes: employee.workSchedule.breakEnabled === false ? 0 : employee.workSchedule.breakMinutes } : null } })
    cap += Math.min(Number(session.overtimeHours ?? 0), eligibleOtHours(session, shift, employee))
  }
  return Math.round(Math.min(stored, Math.max(0, cap)) * 100) / 100
}

export function autoOtRequestReason(hours: number): string { return buildAutoReason(hours) }

export async function syncAutoOvertimeRequest(params: {
  companyId: string
  employeeId: string
  date: Date
  timeIn: Date | null
  timeOut: Date | null
  overtimeHours: number
}) {
  const { companyId, employeeId, date, timeIn, timeOut } = params
  const overtimeHours = Number(params.overtimeHours || 0)
  const normalizedHours = await eligibleAutoOtRequestHours(companyId, employeeId, date, overtimeHours)

  // Two independent reasons to suppress auto-OT, sharing one cleanup path:
  //
  //   1. Overtime pay is disabled company-wide (payroll settings), or
  //   2. This employee isn't on DTR-based pay (trackTime = false). Overtime
  //      is derived entirely from clock data, so for someone whose pay
  //      doesn't come from their DTR it's a number with nothing behind it.
  //
  // In both cases we also delete any PENDING auto-OT already sitting there,
  // so turning either switch off actually clears the queue rather than
  // leaving orphaned rows an approver could still act on.
  const [otEnabled, timeTracked] = await Promise.all([
    isOvertimeEnabledForEmployee(companyId, employeeId),
    isTimeTrackedEmployee(employeeId),
  ])
  if (!otEnabled || !timeTracked) {
    // Delete stale PENDING auto-OT if it exists
    const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(dayStart); dayEnd.setDate(dayEnd.getDate() + 1)
    const stale = await prisma.overtimeRequest.findFirst({
      where: {
        companyId, employeeId,
        date: { gte: dayStart, lt: dayEnd },
        reason: { startsWith: AUTO_OT_REASON_PREFIX },
        status: 'PENDING',
      },
    })
    if (stale) await prisma.overtimeRequest.delete({ where: { id: stale.id } })
    return
  }

  const dayStart = new Date(date)
  dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(dayStart)
  dayEnd.setDate(dayEnd.getDate() + 1)

  const existingAuto = await prisma.overtimeRequest.findFirst({
    where: {
      companyId,
      employeeId,
      date: { gte: dayStart, lt: dayEnd },
      reason: { startsWith: AUTO_OT_REASON_PREFIX },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (!timeIn || !timeOut || normalizedHours <= 0) {
    if (existingAuto?.status === 'PENDING') {
      await prisma.overtimeRequest.delete({ where: { id: existingAuto.id } })
    }
    return
  }

  const startTime = formatManilaTime(timeIn)
  const endTime = formatManilaTime(timeOut)
  const reason = buildAutoReason(normalizedHours)
  const normalizedDate = new Date(formatManilaDateKey(date))

  if (existingAuto) {
    if (existingAuto.status === 'PENDING') {
      await prisma.overtimeRequest.update({
        where: { id: existingAuto.id },
        data: {
          date: normalizedDate,
          startTime,
          endTime,
          hours: normalizedHours,
          reason,
        },
      })
    }
    return
  }

  await prisma.overtimeRequest.create({
    data: {
      companyId,
      employeeId,
      date: normalizedDate,
      startTime,
      endTime,
      hours: normalizedHours,
      reason,
      status: 'PENDING',
    },
  })
}

/**
 * Apply an explicit OT override made by an admin on the timesheet. Unlike the
 * auto-sync (which creates a PENDING request awaiting approval), a manual
 * override is authoritative: we replace the day's auto-OT with an APPROVED
 * request for the overridden hours so it shows on the timesheet (which renders
 * approved OT) AND pays in payroll. Overriding to 0 clears the day's auto-OT.
 */
export async function applyManualOtOverride(params: {
  companyId: string
  employeeId: string
  date: Date
  hours: number
  approvedById: string
  timeIn: Date | null
  timeOut: Date | null
}) {
  const dayStart = new Date(params.date); dayStart.setHours(0, 0, 0, 0)
  const dayEnd = new Date(dayStart); dayEnd.setDate(dayEnd.getDate() + 1)

  // The override supersedes any auto-generated OT for the day, whatever its
  // status. (Employee-filed manual requests — without the AUTO tag — are left
  // untouched.)
  await prisma.overtimeRequest.deleteMany({
    where: {
      companyId: params.companyId,
      employeeId: params.employeeId,
      date: { gte: dayStart, lt: dayEnd },
      reason: { startsWith: AUTO_OT_REASON_PREFIX },
    },
  })

  const hours = Math.round(Math.max(0, Number(params.hours) || 0) * 100) / 100
  // Nothing to credit if OT is disabled for the company or the override is 0.
  if (hours <= 0 || !(await isOvertimeEnabledForEmployee(params.companyId, params.employeeId))) return

  const startTime = params.timeIn ? formatManilaTime(params.timeIn) : '00:00'
  const endTime = params.timeOut ? formatManilaTime(params.timeOut) : '00:00'
  await prisma.overtimeRequest.create({
    data: {
      companyId: params.companyId,
      employeeId: params.employeeId,
      date: new Date(formatManilaDateKey(params.date)),
      startTime,
      endTime,
      hours,
      reason: `${AUTO_OT_REASON_PREFIX} Manual override from timesheet (${hours.toFixed(2)}h).`,
      status: 'APPROVED',
      approvedById: params.approvedById,
      approvedAt: new Date(),
    },
  })
}

/** Resolved auto requests must not become pending again from raw clock hours. */
export async function getResolvedAutoOtDays(params: { companyId: string; dateFrom: Date; dateTo: Date }): Promise<Set<string>> {
  const requests = await prisma.overtimeRequest.findMany({
    where: { companyId: params.companyId, date: { gte: params.dateFrom, lte: params.dateTo }, reason: { startsWith: AUTO_OT_REASON_PREFIX }, status: { not: 'PENDING' } },
    select: { employeeId: true, date: true },
  })
  return new Set(requests.map(r => buildOtMapKey(r.employeeId, r.date)))
}

export async function getApprovedOtHoursMap(params: {
  companyId: string
  dateFrom: Date
  dateTo: Date
}) {
  const requests = await prisma.overtimeRequest.findMany({
    where: {
      companyId: params.companyId,
      status: 'APPROVED',
      date: { gte: params.dateFrom, lte: params.dateTo },
    },
    select: {
      employeeId: true,
      date: true,
      hours: true,
    },
  })

  const map = new Map<string, number>()
  for (const request of requests) {
    const key = `${request.employeeId}:${formatManilaDateKey(request.date)}`
    map.set(key, (map.get(key) ?? 0) + Number(request.hours ?? 0))
  }
  // Apply compensation restrictions to approved hours too (including older approvals).
  const restricted = await prisma.employee.findMany({
    where: { companyId: params.companyId, id: { in: [...new Set(requests.map(r => r.employeeId))] }, OR: [{ disableEarlyInOt: true }, { disableBeyondScheduleOt: true }] },
    include: { workSchedule: true },
  })
  for (const employee of restricted) {
    const sessions = await prisma.dTRRecord.findMany({ where: { employeeId: employee.id, date: { gte: params.dateFrom, lte: params.dateTo } } })
    const caps = new Map<string, number>()
    for (const session of sessions) {
      const shift = await resolveShiftForDtr({ employeeId: employee.id, date: session.date, actualTimeIn: session.timeIn, employee: { ...employee, workSchedule: employee.workSchedule ? { ...employee.workSchedule, breakMinutes: employee.workSchedule.breakEnabled === false ? 0 : employee.workSchedule.breakMinutes } : null } })
      const key = buildOtMapKey(employee.id, session.date)
      caps.set(key, (caps.get(key) ?? 0) + eligibleOtHours(session, shift, employee))
    }
    for (const [key, hours] of map) {
      if (key.startsWith(employee.id + ':')) map.set(key, Math.min(hours, caps.get(key) ?? 0))
    }
  }
  return map
}

export function buildOtMapKey(employeeId: string, date: Date): string {
  return `${employeeId}:${formatManilaDateKey(date)}`
}

/**
 * Check whether OT pay is enabled in the company's payroll settings.
 * Defaults to TRUE if the config row doesn't exist yet (matches payroll compute).
 * Safe to call from any route that handles DTR approval.
 */
export async function isOvertimeEnabledForCompany(companyId: string): Promise<boolean> {
  try {
    const config = await prisma.payrollCycleConfig.findUnique({
      where: { companyId },
      select: { enableOvertime: true },
    })
    return config?.enableOvertime ?? true
  } catch {
    // Table missing or other DB hiccup — fall back to the same default
    // payroll compute uses, so behavior stays consistent.
    return true
  }
}

/** Company policy, with an explicit employee-level opt-in taking precedence. */
export async function isOvertimeEnabledForEmployee(companyId: string, employeeId: string): Promise<boolean> {
  const companyEnabled = await isOvertimeEnabledForCompany(companyId)
  const employee = await prisma.employee.findFirst({
    where: { id: employeeId, companyId },
    select: { overtimePayOverride: true, disableEarlyInOt: true, disableBeyondScheduleOt: true },
  })
  if (!employee || (employee.disableEarlyInOt && employee.disableBeyondScheduleOt)) return false
  return companyEnabled || employee.overtimePayOverride === true
}

/**
 * Approve all PENDING auto-OT requests for a single (employee, date).
 * Returns number of OT request rows updated.
 */
export async function approveAutoOtForDtr(params: {
  companyId: string
  employeeId: string
  date: Date
  approvedById: string
}): Promise<number> {
  const requests = await prisma.overtimeRequest.findMany({ where: { companyId: params.companyId, employeeId: params.employeeId, date: params.date, status: 'PENDING', reason: { startsWith: AUTO_OT_REASON_PREFIX }, employee: OT_ELIGIBLE_EMPLOYEE }, select: { id: true } })
  return approveAutoOtByIds({ ...params, ids: requests.map(r => r.id), dateFrom: params.date, dateTo: params.date })
}

/**
 * Approve a hand-picked set of PENDING auto-OT requests by id.
 *
 * Used by the timesheet-approval modal once the admin has ticked which
 * specific OT rows to approve. We still scope by companyId so a payload
 * carrying ids from another tenant can't sneak through, and we keep the
 * AUTO_OT_REASON_PREFIX filter so manually-filed OT requests stay
 * untouched by this bulk path (they go through their own approval flow).
 */
export async function approveAutoOtByIds(params: {
  companyId: string
  ids: string[]
  employeeId?:string
  dateFrom?:Date
  dateTo?:Date
  approvedById: string
}): Promise<number> {
  if (params.ids.length === 0) return 0
  const candidates=await prisma.overtimeRequest.findMany({where:{id:{in:params.ids},companyId:params.companyId,status:'PENDING',reason:{startsWith:AUTO_OT_REASON_PREFIX},...(params.employeeId?{employeeId:params.employeeId}:{}),...(params.dateFrom&&params.dateTo?{date:{gte:params.dateFrom,lte:params.dateTo}}:{})},select:{id:true,employeeId:true,date:true,hours:true}})
  if(!candidates.length)return 0
  const sessions=await prisma.dTRRecord.findMany({where:{employee:{companyId:params.companyId,trackTime:true},timeIn:{not:null},timeOut:{not:null},approvedBy:params.approvedById,OR:candidates.map(c=>({employeeId:c.employeeId,date:c.date}))},select:{employeeId:true,date:true}})
  const ids=candidates.filter(c=>sessions.some(s=>s.employeeId===c.employeeId&&s.date.getTime()===c.date.getTime())).map(c=>c.id)
  if(!ids.length)return 0
  let approved = 0
  for (const candidate of candidates.filter(c => ids.includes(c.id))) {
    const hours = await eligibleAutoOtRequestHours(params.companyId, candidate.employeeId, candidate.date, Number(candidate.hours))
    if (hours <= 0) continue
    const result = await prisma.overtimeRequest.updateMany({
      where: { id: candidate.id, companyId: params.companyId, status: 'PENDING', reason: { startsWith: AUTO_OT_REASON_PREFIX }, employee: OT_ELIGIBLE_EMPLOYEE },
      data: { hours, reason: `${AUTO_OT_REASON_PREFIX} Approved from attendance (${hours.toFixed(2)}h).`, status: 'APPROVED', approvedById: params.approvedById, approvedAt: new Date() },
    })
    approved += result.count
  }
  return approved
}

/**
 * Bulk-approve PENDING auto-OT requests for a company across a date range.
 * Optionally restrict to a single employee (used by weekly-approve).
 */
export async function approveAutoOtForRange(params: {
  companyId: string
  dateFrom: Date
  dateTo: Date // inclusive end date
  approvedById: string
  employeeId?: string
}): Promise<number> {
  const start = new Date(params.dateFrom)
  start.setHours(0, 0, 0, 0)
  const endPlus = new Date(params.dateTo)
  endPlus.setHours(0, 0, 0, 0)
  endPlus.setDate(endPlus.getDate() + 1)
  const candidates=await prisma.overtimeRequest.findMany({where:{companyId:params.companyId,...(params.employeeId?{employeeId:params.employeeId}:{}),date:{gte:start,lt:endPlus},status:'PENDING',reason:{startsWith:AUTO_OT_REASON_PREFIX}},select:{id:true}})
  return approveAutoOtByIds({companyId:params.companyId,ids:candidates.map(c=>c.id),approvedById:params.approvedById})
}

export async function syncAutoOvertimeRequestsForCompany(params: {
  companyId: string
  dateFrom: Date
  dateTo: Date
}) {
  const records = await prisma.dTRRecord.findMany({
    where: {
      employee: { companyId: params.companyId },
      date: { gte: params.dateFrom, lte: params.dateTo },
      timeIn: { not: null },
      timeOut: { not: null },
    },
    select: {
      employeeId: true,
      date: true,
      timeIn: true,
      timeOut: true,
      overtimeHours: true,
    },
    take: 3000,
    orderBy: { date: 'desc' },
  })

  for (const record of records) {
    await syncAutoOvertimeRequest({
      companyId: params.companyId,
      employeeId: record.employeeId,
      date: record.date,
      timeIn: record.timeIn,
      timeOut: record.timeOut,
      overtimeHours: Number(record.overtimeHours ?? 0),
    })
  }
}
