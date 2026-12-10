import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
export async function privateAttachmentStorage(bucket: string) {
  const client = getSupabaseAdmin()
  const result = await client.storage.getBucket(bucket)
  if (result.error || !result.data || result.data.public) throw new Error('Private attachment storage is unavailable.')
  return client.storage.from(bucket)
}
export function attachmentUrl(module: 'tasks' | 'budget-requisitions', id: string, key: string) {
  return `/api/${module}/${id}/attachments?download=${encodeURIComponent(key)}`
}
export function attachmentKey(url: string) {
  if (!url.startsWith('/api/tasks/') && !url.startsWith('/api/budget-requisitions/')) return null
  return new URL(url, 'https://global.invalid').searchParams.get('download')
}
export async function attachmentRedirect(bucket: string, key: string, filename: string) {
  const signed = await (await privateAttachmentStorage(bucket)).createSignedUrl(key, 60, { download: filename })
  if (signed.error) return NextResponse.json({ error: 'File temporarily unavailable' }, { status: 503 })
  return NextResponse.redirect(signed.data.signedUrl, { headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } })
}
