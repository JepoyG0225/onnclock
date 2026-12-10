/** Build-time prefix for the isolated Global application. Never infer it from PH cookies. */
export const GLOBAL_BASE_PATH = process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH === '/global' ? '/global' : ''
export const GLOBAL_COOKIE_PATH = GLOBAL_BASE_PATH || '/'
export function globalPath<T extends string | null | undefined>(value: T): T {
 if (!value || !value.startsWith('/') || value.startsWith('//') || !GLOBAL_BASE_PATH) return value
 if (value === GLOBAL_BASE_PATH || value.startsWith(GLOBAL_BASE_PATH + '/') || value.startsWith(GLOBAL_BASE_PATH + '?') || value.startsWith(GLOBAL_BASE_PATH + '#')) return value
 return (GLOBAL_BASE_PATH + value) as T
}
/** Preserve third-party URLs and Request options; only prefix relative application requests. */
export function globalFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
 return globalThis.fetch(typeof input === 'string' ? globalPath(input) : input, init)
}
export const GLOBAL_PORTAL_COOKIE = 'onclock-global-portal'
export function portalCookie(enabled: boolean) {
 return `${GLOBAL_PORTAL_COOKIE}=${enabled ? '1' : ''}; path=${GLOBAL_COOKIE_PATH}; SameSite=Lax${enabled ? '' : '; Max-Age=0'}${typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''}`
}

export function globalStorageKey(key: string) { return 'onclock-global:' + key }
