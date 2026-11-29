import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getEffectivePermissions } from "@/lib/auth/effective-permissions";
import { prisma } from "@/lib/prisma";
import { presetSchema, reportPermission } from "@/lib/reports/saved";
export async function GET() {
  const a = await requireAuth();
  if (a.error) return a.error;
  const grants = await getEffectivePermissions(
      a.ctx.role,
      a.ctx.companyId,
      a.ctx.userId,
    ),
    allowed = Object.keys(reportPermission).filter((r) =>
      grants.includes(reportPermission[r]),
    );
  const [presets,exports]=await Promise.all([
    prisma.hrOperation.findMany({where:{companyId:a.ctx.companyId,createdBy:a.ctx.userId,kind:'REPORT_PRESET',status:'ACTIVE'},orderBy:{createdAt:'desc'},take:50}),
    prisma.hrOperation.findMany({where:{companyId:a.ctx.companyId,createdBy:a.ctx.userId,kind:'REPORT_EXPORT',status:{in:['READY','FAILED']}},orderBy:{createdAt:'desc'},take:20})
  ]);
  const records=[...presets,...exports];
  return NextResponse.json(
    {
      allowed,
      records: records
        .filter((r) => allowed.includes((r.data as { report: string }).report))
        .map((r) => ({
          ...r,
          data: { ...(r.data as object), csv: undefined },
        })),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(req: NextRequest) {
  const a = await requireAuth();
  if (a.error) return a.error;
  const body = await req.json().catch(() => null),
    p = presetSchema.safeParse(body);
  if (!p.success)
    return NextResponse.json(
      { error: p.error.issues[0].message },
      { status: 422 },
    );
  const grants = await getEffectivePermissions(
    a.ctx.role,
    a.ctx.companyId,
    a.ctx.userId,
  );
  if (!grants.includes(reportPermission[p.data.report]))
    return NextResponse.json(
      { error: "Report access required" },
      { status: 403 },
    );
  if (
    (await prisma.hrOperation.count({
      where: {
        companyId: a.ctx.companyId,
        createdBy: a.ctx.userId,
        kind: "REPORT_PRESET",
        status: "ACTIVE",
      },
    })) >= 50
  )
    return NextResponse.json(
      { error: "Maximum 50 saved presets. Remove an unused preset." },
      { status: 422 },
    );
  const r = await prisma.hrOperation.create({
    data: {
      requestKey: randomUUID(),
      companyId: a.ctx.companyId,
      kind: "REPORT_PRESET",
      status: "ACTIVE",
      title: p.data.name,
      createdBy: a.ctx.userId,
      data: p.data,
    },
  });
  return NextResponse.json({ id: r.id }, { status: 201 });
}
export async function DELETE(req: NextRequest) {
  const a = await requireAuth();
  if (a.error) return a.error;
  const id = req.nextUrl.searchParams.get("id") || "";
  await prisma.hrOperation.updateMany({
    where: {
      id,
      companyId: a.ctx.companyId,
      createdBy: a.ctx.userId,
      kind: "REPORT_PRESET",
    },
    data: { status: "ARCHIVED" },
  });
  return NextResponse.json({ success: true });
}
