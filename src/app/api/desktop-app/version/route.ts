import { NextRequest, NextResponse } from 'next/server'
import { resolveDesktopInstallerUrl, macSiliconRelease } from '@/lib/desktop-download'

function normalizeVersion(value: string | undefined): string {
  const v = String(value ?? '').trim()
  return /^\d+\.\d+\.\d+$/.test(v) ? v : ''
}

export async function GET(req: NextRequest) {
  const platform = req.nextUrl.searchParams.get('platform')
  const legacyVersion =
    normalizeVersion(process.env.DESKTOP_APP_LATEST_VERSION) ||
    normalizeVersion(process.env.NEXT_PUBLIC_DESKTOP_APP_LATEST_VERSION) ||
    '1.1.17'

  const silicon = platform === 'mac' && req.nextUrl.searchParams.get('arch') === 'arm64' ? macSiliconRelease('employee') : null
  const latestVersion = silicon?.version ?? (platform === 'windows' ? normalizeVersion(process.env.DESKTOP_APP_LATEST_VERSION_WINDOWS) || '1.1.21' : platform === 'mac' ? normalizeVersion(process.env.DESKTOP_APP_LATEST_VERSION_MAC) || legacyVersion : legacyVersion)

  // Platform-specific download URLs (for the in-app auto-downloader)
  const winUrl  = resolveDesktopInstallerUrl('employee', 'windows')
  const macUrl  = resolveDesktopInstallerUrl('employee', 'mac', silicon ? 'arm64' : undefined)

  const downloadUrlWindows = winUrl  ? '/api/desktop-app/download/employee/windows' : null
  const downloadUrlMac     = macUrl  ? '/api/desktop-app/download/employee/mac' + (silicon ? '?arch=arm64' : '')     : null
  // Generic fallback (backward-compat)
  const downloadUrl        = winUrl || macUrl ? '/api/desktop-app/download' : null

  return NextResponse.json({
    latestVersion,
    downloadUrl,
    downloadUrlWindows,
    downloadUrlMac,
    notes: process.env.DESKTOP_APP_RELEASE_NOTES ?? null,
    checkedAt: new Date().toISOString(),
  })
}
