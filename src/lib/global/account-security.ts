import { GLOBAL_BASE_PATH } from './paths'
import { createHash, createHmac } from 'node:crypto'
import { prisma } from '@/lib/prisma'

export function tokenDigest(token: string) { return createHash('sha256').update(token).digest('hex') }
export function sessionVersion(passwordHash: string) { return tokenDigest(passwordHash) }
export function validPasswordLength(password: string) {
  return password.length >= 12 && Buffer.byteLength(password, 'utf8') <= 72
}
export function globalPublicOrigin() {
  const value = process.env.GLOBAL_APP_URL || process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '')
  const url = new URL(value)
  if (url.username || url.password || (url.protocol !== 'https:' && process.env.NODE_ENV === 'production')) throw new Error('Configure a secure Global app URL.')
  if (url.search || url.hash) throw new Error('Global app URL must not contain a query or fragment.')
  const pathname = url.pathname.replace(/\/+$/, '') || GLOBAL_BASE_PATH
  return `${url.origin}${pathname}`
}
/** Shared counter: atomic across serverless instances; no plaintext email addresses. */
export async function allowAuthAttempt(scope: string, subject: string, limit: number, seconds: number) {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('Global authentication secret is required.')
  const key = createHmac('sha256', secret).update(`${scope}:${subject.trim().toLowerCase()}`).digest('hex')
  const now = new Date(), start = new Date(Math.floor(now.getTime() / (seconds * 1000)) * seconds * 1000)
  const expiry = new Date(start.getTime() + seconds * 1000)
  const rows = await prisma.$queryRaw<Array<{attempts: number}>>`
    INSERT INTO "global"."auth_rate_limits" ("key", "windowStart", "attempts", "expiresAt")
    VALUES (${key}, ${start}, 1, ${expiry})
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE WHEN "auth_rate_limits"."windowStart" = EXCLUDED."windowStart" THEN LEAST("auth_rate_limits"."attempts" + 1, 1000000) ELSE 1 END,
      "windowStart" = EXCLUDED."windowStart", "expiresAt" = EXCLUDED."expiresAt"
    RETURNING "attempts"`
  return rows[0].attempts <= limit
}
