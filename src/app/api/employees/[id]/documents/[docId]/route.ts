import { unlink } from 'node:fs/promises'
import path from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import { privateDocuments, storedDocumentPath } from '@/lib/global/private-documents'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string; docId: string }> }) {
  const { id, docId } = await params
  const { ctx, error } = await requireAuth()
  if (error) return error
  const canRead = await ctxHasPermission(ctx, 'employees:read')
  const employee = await prisma.employee.findFirst({ where: {
    id, companyId: ctx.companyId,
    ...(canRead ? (ctx.managedDepartmentId ? { departmentId: ctx.managedDepartmentId } : {}) : { userId: ctx.userId }),
  }, select: { id: true } })
  if (!employee) return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  const doc = await prisma.employeeDocument.findFirst({ where: { id: docId, employeeId: id }, select: { fileUrl: true, fileName: true } })
  if (doc && /^\/api\/document-workflow\/file\/[a-zA-Z0-9_-]+$/.test(doc.fileUrl))
    return NextResponse.redirect(new URL(doc.fileUrl, _.url), { headers: { 'Cache-Control': 'private, no-store' } })
  const objectPath = doc && storedDocumentPath(doc.fileUrl, ctx.companyId, id)
  if (!doc || !objectPath) return NextResponse.json({ error: 'Document not found' }, { status: 404 })
  const storage = await privateDocuments()
  const signed = await storage.createSignedUrl(objectPath, 60, { download: doc.fileName })
  if (signed.error) return NextResponse.json({ error: 'Document temporarily unavailable' }, { status: 503 })
  return NextResponse.redirect(signed.data.signedUrl, { headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } })
}

function getStorageBucket() {
  return process.env.SUPABASE_ATTACHMENTS_BUCKET || process.env.SUPABASE_LOGO_BUCKET || 'company-logos'
}

// Legacy local-FS path (pre-Supabase uploads).
function toAbsoluteLocalPath(fileUrl: string): string | null {
  if (!fileUrl.startsWith('/uploads/employee-docs/')) return null
  return path.join(process.cwd(), 'public', fileUrl.replace(/^\/+/, ''))
}

// Extract the Supabase Storage object path from a public URL.
function objectPathFromUrl(fileUrl: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = fileUrl.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(fileUrl.slice(idx + marker.length))
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string; docId: string }> }
) {
  const { id, docId } = await params
  const { ctx, error } = await requireAuth()
  if (error) return error
  if (!await ctxHasPermission(ctx, 'employees:write')) return NextResponse.json({ error: 'Employee document edit access required' }, { status: 403 })

  const employee = await prisma.employee.findFirst({
    where: { id, companyId: ctx.companyId, ...(ctx.managedDepartmentId ? { departmentId: ctx.managedDepartmentId } : {}) },
    select: { id: true },
  })
  if (!employee) return NextResponse.json({ error: 'Employee not found' }, { status: 404 })

  const doc = await prisma.employeeDocument.findFirst({
    where: { id: docId, employeeId: id },
    select: { id: true, fileUrl: true },
  })
  if (!doc) return NextResponse.json({ error: 'Document not found' }, { status: 404 })

  await prisma.employeeDocument.delete({ where: { id: doc.id } })
  const privatePath = storedDocumentPath(doc.fileUrl, ctx.companyId, id)
  if (privatePath) {
    await (await privateDocuments()).remove([privatePath]).catch(() => {})
    return NextResponse.json({ ok: true })
  }

  // Best-effort file cleanup — never block the delete on storage errors.
  const bucket = getStorageBucket()
  const objectPath = objectPathFromUrl(doc.fileUrl, bucket)
  if (objectPath) {
    await getSupabaseAdmin().storage.from(bucket).remove([objectPath]).catch(() => {})
  } else {
    const abs = toAbsoluteLocalPath(doc.fileUrl)
    if (abs) await unlink(abs).catch(() => {})
  }

  return NextResponse.json({ ok: true })
}
