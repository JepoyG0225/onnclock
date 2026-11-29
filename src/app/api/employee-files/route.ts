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
  const [employees, config, canManage, canUpload] = await Promise.all([
    prisma.employee.findMany({
      where: { companyId: ctx.companyId, isActive: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeNo: true,
        documents: true,
      },
      orderBy: { lastName: "asc" },
    }),
    prisma.hrOperation.findUnique({
      where: { requestKey: "document-checklist:" + ctx.companyId },
    }),
    ctxHasPermission(ctx, "documents:manage"),
    ctxHasPermission(ctx, "employees:write"),
  ]);
  return NextResponse.json(
    {
      employees,
      requirements: (config?.data as { types?: string[] } | null)?.types ?? [],
      canManage,
      canUpload,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
const schema = z.object({
  types: z.array(z.string().trim().min(1).max(100)).max(50),
});
export async function POST(req: NextRequest) {
  const { ctx, error } = await access("documents:manage");
  if (error || !ctx) return error!;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter up to 50 document types, each 1-100 characters." },
      { status: 422 },
    );
  const types = [
    ...new Map(parsed.data.types.map((t) => [t.toLowerCase(), t])).values(),
  ];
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
        data: { types },
        createdBy: ctx.userId,
      },
      update: { data: { types }, version: { increment: 1 } },
    });
    await tx.auditLog.create({
      data: {
        companyId: ctx.companyId,
        userId: ctx.userId,
        action: "UPDATE",
        entity: "DocumentChecklist",
        entityId: requestKey,
        oldValues: old?.data ?? {},
        newValues: { types },
      },
    });
  });
  return NextResponse.json({ requirements: types });
}
