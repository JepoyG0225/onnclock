// Runs once each time an app server starts. See fix-2026-types.ts (temporary).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.VERCEL_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build') {
    const { fix2026HolidayTypes } = await import('@/lib/holidays/fix-2026-types')
    await fix2026HolidayTypes()
  }
}
