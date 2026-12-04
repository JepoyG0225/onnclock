import { NextRequest, NextResponse } from 'next/server'
import { DESKTOP_DOWNLOAD_ENV_HELP, resolveDesktopInstallerUrl } from '@/lib/desktop-download'

export async function GET(req: NextRequest) {
  const url = resolveDesktopInstallerUrl('employee', 'mac', req.nextUrl.searchParams.get('arch'))
  if (!url) {
    return NextResponse.json({ error: DESKTOP_DOWNLOAD_ENV_HELP }, { status: 503 })
  }
  return NextResponse.redirect(url, { status: 302 })
}
