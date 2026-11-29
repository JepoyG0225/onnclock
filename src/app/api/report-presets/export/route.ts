import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { getEffectivePermissions } from "@/lib/auth/effective-permissions";
import { prisma } from "@/lib/prisma";
import { reportPermission, presetSchema } from "@/lib/reports/saved";
import { buildReportCsv } from "@/lib/reports/exports";
export async function GET(req: NextRequest) {
  const a = await requireAuth();
  if (a.error) return a.error;
  const id = req.nextUrl.searchParams.get("id") || "",
    r = await prisma.hrOperation.findFirst({
      where: {
        id,
        companyId: a.ctx.companyId,
        createdBy: a.ctx.userId,
        kind: { in: ["REPORT_EXPORT", "REPORT_PRESET"] },
        status: { in: ["READY", "ACTIVE"] },
      },
    });
  if (!r)
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  const data = r.data as { report: string; csv: string; fileName: string },
    grants = await getEffectivePermissions(
      a.ctx.role,
      a.ctx.companyId,
      a.ctx.userId,
    );
  if (!grants.includes(reportPermission[data.report]))
    return NextResponse.json(
      { error: "Report access required" },
      { status: 403 },
    );
  try {
    const output =
      r.kind === "REPORT_EXPORT"
        ? data
        : await buildReportCsv(a.ctx.companyId, presetSchema.parse(r.data));
    return new Response(output.csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${output.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Export failed" },
      { status: 422 },
    );
  }
}
