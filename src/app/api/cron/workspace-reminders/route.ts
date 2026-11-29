import { NextRequest, NextResponse } from "next/server";
import { automaticDocumentReminders } from "@/lib/documents/reminders";
import { scheduledReportExports } from "@/lib/reports/exports";
export const maxDuration = 300;
export async function GET(req: NextRequest) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  )
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    reminders: await automaticDocumentReminders(),
    exports: await scheduledReportExports(),
  });
}
