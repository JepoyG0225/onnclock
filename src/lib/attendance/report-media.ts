import { prisma } from '@/lib/prisma'
import type { Prisma } from '@prisma/client'
export const selfieFields = [
  ['clockInPhoto', 'timeIn', 'Clock-in selfie'],
  ['breakInPhoto', 'breakIn', 'Break start selfie'],
  ['breakOutPhoto', 'breakOut', 'Break end selfie'],
  ['clockOutPhoto', 'timeOut', 'Clock-out selfie'],
] as const
export async function reportMedia(ids: string[], scope: Prisma.EmployeeWhereInput, companyId: string, type: string) {
  const result: { dtrRecordId: string; id: string; kind: 'selfie' | 'capture'; label: string; capturedAt: Date | null; url: string }[] = []
  if (type !== 'captures') for (const [field, time, label] of selfieFields) {
    const rows = await prisma.dTRRecord.findMany({ where: { id: { in: ids }, employee: scope, [field]: { not: null } }, select: { id: true, timeIn: true, timeOut: true, breakIn: true, breakOut: true } })
    for (const r of rows) result.push({ dtrRecordId: r.id, id: r.id + ':' + field, kind: 'selfie', label, capturedAt: r[time], url: '/api/attendance/reports/media?id=' + encodeURIComponent(r.id) + '&kind=' + field })
  }
  if (type !== 'selfies') {
    const where = { companyId, dtrRecordId: { in: ids }, dtrRecord: { employee: scope } }
    // Read lightweight metadata in batches. Images are fetched only for the
    // preview page being displayed, or when the user requests the full PDF.
    let cursor: string | undefined
    while (true) {
      const rows = await prisma.attendanceScreenshot.findMany({ where, orderBy: [{ capturedAt: 'asc' }, { id: 'asc' }], take: 500, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}), select: { id: true, dtrRecordId: true, capturedAt: true } })
      for (const r of rows) result.push({ ...r, kind: 'capture', label: 'Screen capture', url: '/api/attendance/reports/media?id=' + encodeURIComponent(r.id) + '&kind=capture' })
      if (rows.length < 500) break
      cursor = rows[rows.length - 1].id
    }
  }
  return result
}
