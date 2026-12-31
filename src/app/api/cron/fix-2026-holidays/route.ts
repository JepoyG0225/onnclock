import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// TEMPORARY: remove this route and its vercel.json entry once it has run.
// The Vercel build cannot reach the database, so migration
// 202612310001_fix_2026_synced_holiday_types is applied from the running app.
// Safe to repeat: corrected rows no longer match. Only sync-created rows are
// touched; holidays added by hand are left alone. Must stay one statement.
const FIX_SQL = String.raw`
UPDATE "public"."holidays"
SET "type" = (CASE
  WHEN "name" ~* 'edsa|people power' THEN 'SPECIAL_WORKING'
  ELSE 'SPECIAL_NON_WORKING'
END)::"public"."HolidayType"
WHERE "date" >= DATE '2026-01-01' AND "date" < DATE '2027-01-01'
  AND "type" = 'REGULAR'
  AND ("description" LIKE '[AUTO:PH\_HOLIDAYS]%'
    OR "description" LIKE '[AUTO:GOOGLE\_CALENDAR]%'
    OR "description" LIKE '[AUTO:PUBLIC\_PH\_HOLIDAYS]%')
  AND "name" !~* 'regular holiday'
  AND "name" ~* 'edsa|people power|christmas eve|new year.?s eve|last day of (the )?year|all saints|all souls|ninoy aquino|immaculate conception|(chinese|lunar) new year|(black|holy|easter) saturday|election|iglesia ni cristo'`

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const corrected = await prisma.$executeRawUnsafe(FIX_SQL)
  const dec24 = await prisma.holiday.groupBy({
    by: ['type'],
    where: { date: new Date('2026-12-24T00:00:00.000Z') },
    _count: true,
  })
  const result = { corrected, dec24: Object.fromEntries(dec24.map(r => [r.type, r._count])) }
  console.log('[fix-2026-holidays]', JSON.stringify(result))
  return NextResponse.json(result)
}
