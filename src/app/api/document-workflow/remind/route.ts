import { NextRequest, NextResponse } from "next/server";
import { documentAccess } from "@/lib/documents/access";
import { remindDocuments } from "@/lib/documents/reminders";
export async function POST(req: NextRequest) {
  const a = await documentAccess();
  if (a.error || !a.ctx) return a.error!;
  if (!a.manage)
    return NextResponse.json(
      { error: "Document management access required" },
      { status: 403 },
    );
  const body = await req.json().catch(() => ({}));
  if (typeof body.employeeId !== "string")
    return NextResponse.json({ error: "Select an employee" }, { status: 422 });
  return NextResponse.json({
    sent: await remindDocuments(a.ctx.companyId, a.ctx.userId, body.employeeId),
  });
}
