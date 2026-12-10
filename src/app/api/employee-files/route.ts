import {
  checklistSchema,
  prepareChecklistInput,
  checklistValidationMessage,
  readChecklist,
  requiredTypes,
  currentDocuments,
} from "@/lib/documents/policy";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { ctxHasPermission } from "@/lib/auth/effective-permissions";
import { requireHrisProApi } from "@/lib/hris-pro";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
async function access(permission: "employees:read" | "documents:manage") {
  const a = await requireAuth();
  if (a.error) return a;
  if (!(await ctxHasPermission(a.ctx, permission)))
    return {
      ...a,
      error: NextResponse.json(
        { error: "Document access required" },
        { status: 403 },
      ),
    };
  return { ...a, error: await requireHrisProApi(a.ctx.companyId) };
}
export async function GET() {
  const { ctx, error } = await access("employees:read");
  if (error || !ctx) return error!;
  const [
    employees,
    config,
    canManage,
    canUpload,
    revisions,
    departments,
    positions,
  ] = await Promise.all([
    prisma.employee.findMany({
      where: { companyId: ctx.companyId, isActive: true, ...(ctx.managedDepartmentId ? { departmentId: ctx.managedDepartmentId } : {}) },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeNo: true,
        documents: true,
        departmentId: true,
        positionId: true,
        employmentStatus: true, employmentType:true,
      },
      orderBy: { lastName: "asc" },
    }),
    prisma.hrOperation.findUnique({
      where: { requestKey: "document-checklist:" + ctx.companyId },
    }),
    ctxHasPermission(ctx, "documents:manage"),
    ctxHasPermission(ctx, "employees:write"),
    prisma.hrOperation.findMany({
      where: {
        companyId: ctx.companyId,
        kind: "DOCUMENT_SUBMISSION",
        status: "APPROVED",
      },
      select: { data: true, status: true },
    }),
    prisma.department.findMany({
      where: { companyId: ctx.companyId },
      select: { id: true, name: true },
    }),
    prisma.position.findMany({
      where: { companyId: ctx.companyId },
      select: { id: true, title: true },
    }),
  ]);
  return NextResponse.json(
    {
      employees: employees.map((e) => ({
        ...e,
        allDocuments: e.documents.map(d => ({ ...d, fileUrl: `/api/employees/${e.id}/documents/${d.id}` })),
        documents: currentDocuments(e.documents, revisions).map(d => ({ ...d, fileUrl: `/api/employees/${e.id}/documents/${d.id}` })),
        requirements: requiredTypes(readChecklist(config?.data), e),
      })),
      ...readChecklist(config?.data),
      requirements: readChecklist(config?.data).types,
      departments,
      positions,
      canManage,
      canUpload,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
const schema = checklistSchema;
export async function POST(req: NextRequest) {
  const { ctx, error } = await access("documents:manage");
  if (error || !ctx) return error!;
  const parsed = schema.safeParse(prepareChecklistInput(await req.json().catch(() => null)));
  if (!parsed.success)
    return NextResponse.json(
      { error: checklistValidationMessage(parsed.error) },
      { status: 422 },
    );
  const types = [
    ...new Map(parsed.data.types.map((t) => [t.toLowerCase(), t])).values(),
  ];
  const rules = parsed.data.rules;
  for (const rule of rules) {
    if (
      rule.departmentId &&
      !(await prisma.department.findFirst({
        where: { id: rule.departmentId, companyId: ctx.companyId },
      }))
    )
      return NextResponse.json(
        { error: "Invalid department" },
        { status: 422 },
      );
    if (
      rule.positionId &&
      !(await prisma.position.findFirst({
        where: { id: rule.positionId, companyId: ctx.companyId },
      }))
    )
      return NextResponse.json({ error: "Invalid position" }, { status: 422 });
  }
  const payload = { types, rules, reminders: parsed.data.reminders };
  await prisma.$transaction(async (tx) => {
    const requestKey = "document-checklist:" + ctx.companyId;
    const old = await tx.hrOperation.findUnique({ where: { requestKey } });
    await tx.hrOperation.upsert({
      where: { requestKey },
      create: {
        requestKey,
        companyId: ctx.companyId,
        kind: "DOCUMENT_CHECKLIST_CONFIG",
        title: "Employee document requirements",
        status: "ACTIVE",
        data: payload,
        createdBy: ctx.userId,
      },
      update: { data: payload, version: { increment: 1 } },
    });
    await tx.auditLog.create({
      data: {
        companyId: ctx.companyId,
        userId: ctx.userId,
        action: "UPDATE",
        entity: "DocumentChecklist",
        entityId: requestKey,
        oldValues: old?.data ?? {},
        newValues: payload,
      },
    });
  });
  return NextResponse.json({ requirements: types });
}
