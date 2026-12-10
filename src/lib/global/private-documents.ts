import { getSupabaseAdmin } from '@/lib/supabase/admin'
export const GLOBAL_DOCUMENT_BUCKET = 'global-employee-documents'
export async function privateDocuments() {
  const client = getSupabaseAdmin()
  const { data, error } = await client.storage.getBucket(GLOBAL_DOCUMENT_BUCKET)
  if (error || !data || data.public) throw new Error('Private employee document storage is unavailable.')
  return client.storage.from(GLOBAL_DOCUMENT_BUCKET)
}
export function documentReference(companyId: string, employeeId: string, name: string) {
  for (const value of [companyId, employeeId, name]) if (!/^[a-zA-Z0-9_.-]+$/.test(value) || value.includes('..')) throw new Error('Invalid document location.')
  return `${companyId}/${employeeId}/${name}`
}
export function storedDocumentPath(reference: string, companyId: string, employeeId: string) {
  const prefix = `global-document:${companyId}/${employeeId}/`
  if (!reference.startsWith(prefix)) return null
  const name = reference.slice(prefix.length)
  return documentReference(companyId, employeeId, name)
}
