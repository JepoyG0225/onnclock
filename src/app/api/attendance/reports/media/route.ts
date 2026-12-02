import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { activityScope } from '@/lib/attendance/activities'
import { selfieFields } from '@/lib/attendance/report-media'
import { prisma } from '@/lib/prisma'
export async function GET(req: NextRequest) {
  const { ctx, error } = await requireAuth(undefined, req)
  if (error) return error
  let scope
  try { scope = await activityScope(ctx, true) } catch { return NextResponse.json({ error: 'Attendance report access is required.' }, { status: 403 }) }
  const id = req.nextUrl.searchParams.get('id') ?? '', kind = req.nextUrl.searchParams.get('kind')
  let source: string | null = null
  if (kind === 'capture') {
    const row = await prisma.attendanceScreenshot.findFirst({ where: { id, companyId: ctx.companyId, dtrRecord: { employee: scope } }, select: { imageDataUrl: true } })
    source = row?.imageDataUrl ?? null
  } else {
    const field = selfieFields.find(([f]) => f === kind)?.[0]
    if (!field) return NextResponse.json({ error: 'Invalid image type.' }, { status: 400 })
    const row = await prisma.dTRRecord.findFirst({ where: { id, employee: scope }, select: { clockInPhoto: true, breakInPhoto: true, breakOutPhoto: true, clockOutPhoto: true } })
    source = row?.[field] ?? null
  }
  const match = source && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(source)
  if (!match) return NextResponse.json({ error: 'Image not found.' }, { status: 404 })
  return new NextResponse(Buffer.from(match[2], 'base64'), { headers: { 'Content-Type': 'image/' + match[1], 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}
