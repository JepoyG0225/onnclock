import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { documentAccess } from "@/lib/documents/access";
import {
  readChecklist,
  requiredTypes,
  currentDocuments,
} from "@/lib/documents/policy";
import {
  hrRequestStorage,
  fileMime,
  FILE_LIMIT,
} from "@/lib/hr-requests/storage";
import { authorizedStaff } from "@/lib/hr-center/reminders";
import { z } from "zod";
export async function GET(req: NextRequest) {
  const a = await documentAccess();
  if (a.error || !a.ctx) return a.error!;
  const portal = req.nextUrl.searchParams.get("portal") === "true";
  if (portal ? !a.employee : !a.read)
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  const employeeId = portal
    ? a.employee!.id
    : req.nextUrl.searchParams.get("employeeId");
  if (!employeeId)
    return NextResponse.json({ error: "Select an employee" }, { status: 422 });
  const employee = await prisma.employee.findFirst({
    where: { id: employeeId, companyId: a.ctx.companyId },
    include: { documents: { orderBy: { uploadedAt: "desc" } } },
  });
  if (!employee)
    return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  const [records, config, revisions] = await Promise.all([
    prisma.hrOperation.findMany({
      where: {
        companyId: a.ctx.companyId,
        employeeId,
        kind: { in: ["DOCUMENT_SUBMISSION", "DOCUMENT_REQUEST"] },
      },
      include: {
        files: { select: { id: true, fileName: true, createdAt: true } },
        events: { orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
      take: 300,
    }),
    prisma.hrOperation.findUnique({
      where: { requestKey: "document-checklist:" + a.ctx.companyId },
    }),
    prisma.hrOperation.findMany({where:{companyId:a.ctx.companyId,employeeId,kind:"DOCUMENT_SUBMISSION",status:"APPROVED"},select:{data:true,status:true}}),
  ]);
  return NextResponse.json(
    {
      employee: {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
      },
      documents: employee.documents,
      currentIds: currentDocuments(employee.documents, revisions).map(
        (d) => d.id,
      ),
      requirements: requiredTypes(readChecklist(config?.data), employee),
      records: records.map((r) => ({
        ...r,
        data: { ...(r.data as object) },
        files: r.files.map((f) => ({
          ...f,
          url: "/api/document-workflow/file/" + f.id,
        })),
      })),
      canReview: !portal && a.manage,
      canUpload: portal || a.upload,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(req: NextRequest) {
  const a = await documentAccess();
  if (a.error || !a.ctx) return a.error!;
  const portal = req.nextUrl.searchParams.get("portal") === "true";
  if (portal ? !a.employee : !a.upload)
    return NextResponse.json(
      { error: "Upload access required" },
      { status: 403 },
    );
  if (Number(req.headers.get("content-length") || 0) > FILE_LIMIT + 100000)
    return NextResponse.json(
      { error: "Maximum file size is 4 MB" },
      { status: 413 },
    );
  const form = await req.formData(),
    employeeId = portal ? a.employee!.id : String(form.get("employeeId") || "");
  const employee = await prisma.employee.findFirst({
    where: { id: employeeId, companyId: a.ctx.companyId, isActive: true },
  });
  if (!employee)
    return NextResponse.json({ error: "Employee not found" }, { status: 404 });
  const documentType = String(form.get("documentType") || "").trim(),
    replacesId = String(form.get("replacesId") || ""),
    expiry = String(form.get("expiresAt") || ""),
    file = form.get("file");
  if (!documentType || documentType.length > 100)
    return NextResponse.json(
      { error: "Enter a document type up to 100 characters" },
      { status: 422 },
    );
  if (
    expiry &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(expiry) ||
      isNaN(Date.parse(expiry)) ||
      new Date(expiry).toISOString().slice(0, 10) !== expiry)
  )
    return NextResponse.json({ error: "Invalid expiry date" }, { status: 422 });
  if (
    replacesId &&
    !(await prisma.employeeDocument.findFirst({
      where: {
        id: replacesId,
        employeeId,
        documentType: { equals: documentType, mode: "insensitive" },
      },
    }))
  )
    return NextResponse.json(
      { error: "Replacement must match an existing document of this type" },
      { status: 422 },
    );
  if (!(file instanceof File) || !file.size || file.size > FILE_LIMIT)
    return NextResponse.json(
      { error: "Choose a PDF or image up to 4 MB" },
      { status: 422 },
    );
  const bytes = Buffer.from(await file.arrayBuffer()),
    mime = fileMime(bytes);
  if (!mime)
    return NextResponse.json(
      { error: "Use a PDF, JPG, PNG or WEBP file" },
      { status: 422 },
    );
  const total = await prisma.hrOperationFile.aggregate({
    where: {
      operation: { companyId: a.ctx.companyId, kind: "DOCUMENT_SUBMISSION" },
    },
    _sum: { size: true },
  });
  if ((total._sum.size || 0) + file.size > 2 * 1024 * 1024 * 1024)
    return NextResponse.json(
      {
        error:
          "Document submission storage limit reached (2 GB). Contact your administrator.",
      },
      { status: 422 },
    );
  const storage = await hrRequestStorage(),
    storagePath = `${a.ctx.companyId}/employee-submissions/${employeeId}/${randomUUID()}`;
  const uploaded = await storage.upload(storagePath, bytes, {
    contentType: mime,
    upsert: false,
  });
  if (uploaded.error)
    return NextResponse.json(
      { error: "Upload failed. Retry." },
      { status: 503 },
    );
  try {
    const reviewers = await authorizedStaff(a.ctx.companyId, "DOCUMENT");
    await prisma.$transaction(async (tx) => {
      const r = await tx.hrOperation.create({
        data: {
          requestKey: randomUUID(),
          companyId: a.ctx!.companyId,
          employeeId,
          kind: "DOCUMENT_SUBMISSION",
          title: documentType,
          status: "PENDING",
          createdBy: a.ctx!.userId,
          data: { documentType, replacesId, expiresAt: expiry },
          files: {
            create: {
              fileName: file.name.slice(0, 200),
              mime,
              size: file.size,
              storagePath,
            },
          },
          events: {
            create: {
              actorId: a.ctx!.userId,
              action: "SUBMITTED",
              detail: { documentType },
            },
          },
        },
      });
      await tx.notification.createMany({
        data: reviewers.map((userId) => ({
          companyId: a.ctx!.companyId,
          userId,
          type: "GENERIC" as const,
          title: "Employee document awaiting review",
          body: `${employee.firstName} ${employee.lastName}: ${documentType}`,
          link: "/employee-files?employee=" + employeeId,
        })),
      });
      await tx.auditLog.create({
        data: {
          companyId: a.ctx!.companyId,
          userId: a.ctx!.userId,
          action: "SUBMIT",
          entity: "EmployeeDocument",
          entityId: employeeId,
          newValues: { employeeId, recordId: r.id, documentType },
        },
      });
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    await storage.remove([storagePath]);
    throw e;
  }
}
const decision = z.object({
  id: z.string().min(1),
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().trim().max(1000).default(""),
});
export async function PATCH(req: NextRequest) {
  const a = await documentAccess();
  if (a.error || !a.ctx) return a.error!;
  if (!a.manage)
    return NextResponse.json(
      { error: "Document review access required" },
      { status: 403 },
    );
  const p = decision.safeParse(await req.json().catch(() => null));
  if (!p.success || (p.data.action === "REJECT" && !p.data.reason))
    return NextResponse.json(
      { error: "Choose a decision and provide a reason for rejection" },
      { status: 422 },
    );
  const result = await prisma
    .$transaction(async (tx) => {
      const r = await tx.hrOperation.findFirst({
        where: {
          id: p.data.id,
          companyId: a.ctx!.companyId,
          kind: "DOCUMENT_SUBMISSION",
        },
        include: { files: true, employee: { select: { userId: true } } },
      });
      if (!r || r.status !== "PENDING") return false;
      const claimed = await tx.hrOperation.updateMany({
        where: { id: r.id, status: "PENDING", version: r.version },
        data: {
          status: p.data.action === "APPROVE" ? "APPROVED" : "REJECTED",
          version: { increment: 1 },
        },
      });
      if (!claimed.count) return false;
      const data = r.data as {
        documentType: string;
        replacesId: string;
        expiresAt: string;
      };
      let documentId = "";
      if (p.data.action === "APPROVE") {
        if (!r.files[0] || !r.employeeId) throw Error("Submission has no file");
        await tx.$queryRaw`SELECT id FROM employees WHERE id=${r.employeeId} FOR UPDATE`;
        if (data.replacesId) {
          const conflict = await tx.hrOperation.findFirst({
            where: {
              companyId: a.ctx!.companyId,
              employeeId: r.employeeId,
              kind: "DOCUMENT_SUBMISSION",
              status: "APPROVED",
              id: { not: r.id },
              data: { path: ["replacesId"], equals: data.replacesId },
            },
          });
          if (conflict)
            throw Error(
              "This document has already been replaced. Reject this submission and request the current version.",
            );
        }
        const doc = await tx.employeeDocument.create({
          data: {
            employeeId: r.employeeId,
            documentType: data.documentType,
            fileName: r.files[0].fileName,
            fileSize: r.files[0].size,
            fileUrl: "/api/document-workflow/file/" + r.files[0].id,
            expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
          },
        });
        documentId = doc.id;
        await tx.hrOperation.update({
          where: { id: r.id },
          data: { data: { ...data, documentId } },
        });
        await tx.hrOperation.updateMany({
          where: {
            companyId: a.ctx!.companyId,
            employeeId: r.employeeId,
            kind: "DOCUMENT_REQUEST",
            status: "OPEN",
            title: { equals: data.documentType, mode: "insensitive" },
          },
          data: { status: "COMPLETED" },
        });
      }
      await tx.hrOperationEvent.create({
        data: {
          operationId: r.id,
          actorId: a.ctx!.userId,
          action: p.data.action,
          detail: { reason: p.data.reason, documentId },
        },
      });
      await tx.auditLog.create({
        data: {
          companyId: a.ctx!.companyId,
          userId: a.ctx!.userId,
          action: p.data.action,
          entity: "EmployeeDocument",
          entityId: r.employeeId!,
          oldValues: { status: "PENDING" },
          newValues: {
            employeeId: r.employeeId,
            recordId: r.id,
            status: p.data.action,
            documentId,
          },
        },
      });
      if (r.employee?.userId)
        await tx.notification.create({
          data: {
            companyId: a.ctx!.companyId,
            userId: r.employee.userId,
            type: "GENERIC",
            title:
              "Document " +
              (p.data.action === "APPROVE" ? "approved" : "rejected"),
            body: r.title + (p.data.reason ? ": " + p.data.reason : ""),
            link: "/portal/hr-documents",
          },
        });
      return true;
    })
    .catch((e) => ({
      error: e instanceof Error ? e.message : "Review failed",
    }));
  if (typeof result === "object")
    return NextResponse.json(result, { status: 409 });
  return NextResponse.json(
    result
      ? { success: true }
      : { error: "Submission already reviewed or unavailable" },
    { status: result ? 200 : 409 },
  );
}
