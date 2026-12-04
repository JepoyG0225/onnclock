type DesktopRole = 'admin' | 'employee'
type DesktopPlatform = 'windows' | 'mac'

// Immutable installers verified on Apple Silicon, signed and notarized before publication.
const PUBLISHED_MAC_SILICON = {
  admin: { version: '1.1.22', url: 'https://uughscwxexcipojotjzh.supabase.co/storage/v1/object/public/download/OnClock-Admin-Desktop-1.1.22-mac-arm64.dmg' },
  employee: { version: '1.1.23', url: 'https://uughscwxexcipojotjzh.supabase.co/storage/v1/object/public/download/OnClock-Desktop-1.1.23-mac-arm64.dmg' },
}

export function macSiliconRelease(role: DesktopRole) {
  const url = role === 'admin' ? process.env.DESKTOP_INSTALLER_URL_ADMIN_MAC_ARM64 : process.env.DESKTOP_INSTALLER_URL_EMPLOYEE_MAC_ARM64
  const version = role === 'admin' ? process.env.DESKTOP_APP_VERSION_ADMIN_MAC_ARM64 : process.env.DESKTOP_APP_VERSION_EMPLOYEE_MAC_ARM64
  if (!url && !version) return PUBLISHED_MAC_SILICON[role]
  return url && /^https:\/\//.test(url) && version && /^\d+\.\d+\.\d+$/.test(version) ? { url, version } : null
}

export function resolveDesktopInstallerUrl(role: DesktopRole, platform: DesktopPlatform, arch?: string | null): string | null {
  if (platform === 'mac' && arch === 'arm64') return macSiliconRelease(role)?.url ?? null
  const byRolePlatform =
    role === 'employee'
      ? platform === 'mac'
        ? process.env.DESKTOP_INSTALLER_URL_EMPLOYEE_MAC
        : process.env.DESKTOP_INSTALLER_URL_EMPLOYEE_WINDOWS
      : platform === 'mac'
        ? process.env.DESKTOP_INSTALLER_URL_ADMIN_MAC
        : process.env.DESKTOP_INSTALLER_URL_ADMIN_WINDOWS

  const byPlatform = platform === 'mac' ? process.env.DESKTOP_INSTALLER_URL_MAC : process.env.DESKTOP_INSTALLER_URL

  return byRolePlatform || byPlatform || (platform === 'windows' ? process.env.DESKTOP_INSTALLER_URL : null) || null
}

export const DESKTOP_DOWNLOAD_ENV_HELP =
  'Installer not configured. Set DESKTOP_INSTALLER_URL plus optional role/platform URLs (DESKTOP_INSTALLER_URL_ADMIN_WINDOWS, DESKTOP_INSTALLER_URL_ADMIN_MAC, DESKTOP_INSTALLER_URL_EMPLOYEE_WINDOWS, DESKTOP_INSTALLER_URL_EMPLOYEE_MAC).'
