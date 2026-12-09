import { zonedDate } from '@/lib/attendance/timezone';
import { z } from "zod";
import type { Permission } from "@/lib/auth/permissions";
export const reportPermission: Record<string, Permission> = {
  attendance: "dtr:read",
  analytics: "analytics:read",
};
export const presetSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    report: z.enum([
      "sss",
      "philhealth",
      "pagibig",
      "bir",
      "attendance",
      "payroll",
      "thirteenth",
      "analytics",
    ]),
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(2000).max(2100),
    favorite: z.boolean().default(false),
    schedule: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY"]).default("NONE"),
    period: z.enum(["SAVED", "PREVIOUS_MONTH"]).default("PREVIOUS_MONTH"),
  })
  .refine(v => v.report === "attendance" || v.report === "analytics", { message: "This report is not available in OnClock Global." })
  .refine((v) => v.report !== "analytics" || v.schedule === "NONE", {
    message:
      "HR Analytics supports saved presets; scheduled exports are available for payroll, attendance and government summaries.",
  });
export type Preset = z.infer<typeof presetSchema>;
export function dueKey(frequency: string, date: Date, timezone = 'UTC') {
  const ph = zonedDate(date, timezone);
  const day = ph.toISOString().slice(0, 10);
  if (frequency === "DAILY") return day;
  if (frequency === "MONTHLY") return day.slice(0, 7);
  if (frequency === "WEEKLY") {
    ph.setUTCDate(ph.getUTCDate() - ((ph.getUTCDay() + 6) % 7));
    return ph.toISOString().slice(0, 10);
  }
  return null;
}
export function periodFor(p: Preset, date: Date, timezone = 'UTC') {
  if (p.period === "SAVED") return { year: p.year, month: p.month };
  const ph = zonedDate(date, timezone);
  ph.setUTCDate(1);
  ph.setUTCMonth(ph.getUTCMonth() - 1);
  return { year: ph.getUTCFullYear(), month: ph.getUTCMonth() + 1 };
}
export const csvCell = (v: unknown) =>
  '"' +
  String(v ?? "")
    .replace(/^[=+@-]/, "'$&")
    .replaceAll('"', '""') +
  '"';
