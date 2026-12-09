import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { ctxHasPermission } from "@/lib/auth/effective-permissions";
import { prisma } from "@/lib/prisma";
import {
  regionalProfileSchema,
  PILOT_READINESS,
} from "@/lib/international/region";
async function access(write = false) {
  const result = await requireAuth();
  if (result.error) return result;
  if (
    !(await ctxHasPermission(
      result.ctx,
      write ? "settings:write" : "settings:read",
    ))
  )
    return {
      ctx: null,
      error: NextResponse.json({ error: "Access denied." }, { status: 403 }),
    };
  return result;
}
export async function GET() {
  const { ctx, error } = await access();
  if (error) return error;
  const company = await prisma.company.findUnique({
    where: { id: ctx.companyId },
    select: { globalPilotProfile: true, timezone: true, payrollCurrency: true },
  });
  if (!company)
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  return NextResponse.json({
    profile: company.globalPilotProfile,
    active: { timezone: company.timezone, currency: company.payrollCurrency },
    readiness: PILOT_READINESS,
  });
}
export async function PUT(req: NextRequest) {
  const { ctx, error } = await access(true);
  if (error) return error;
  const parsed = regionalProfileSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 422 },
    );
  const outcome = await prisma.$transaction(async (tx) => {
    const current = await tx.company.findUniqueOrThrow({
      where: { id: ctx.companyId },
      select: { globalPilotProfile: true },
    });
    const previous = regionalProfileSchema.safeParse(current.globalPilotProfile);
    if (previous.success && previous.data.country !== parsed.data.country) return false;
    await tx.company.update({
      where: { id: ctx.companyId },
      data: { globalPilotProfile: parsed.data },
    });
    await tx.auditLog.create({
      data: {
        companyId: ctx.companyId,
        userId: ctx.userId,
        action: "UPDATE",
        entity: "GlobalPilotProfile",
        entityId: ctx.companyId,
        newValues: parsed.data,
        ...(current.globalPilotProfile
          ? { oldValues: current.globalPilotProfile }
          : {}),
      },
    });
    return true;
  });
  if (!outcome) return NextResponse.json({ error: "Create a separate legal-employer workspace to change the employment country." }, { status: 409 });
  return NextResponse.json({ profile: parsed.data });
}
