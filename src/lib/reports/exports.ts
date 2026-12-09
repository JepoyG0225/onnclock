import { prisma } from "@/lib/prisma";
import { getEffectivePermissions } from "@/lib/auth/effective-permissions";
import {
  presetSchema,
  reportPermission,
  dueKey,
  periodFor,
  csvCell,
  type Preset,
} from "./saved";
export async function buildReportCsv(
  companyId: string,
  p: Preset,
  now = new Date(),
) {
  if (!presetSchema.safeParse(p).success) throw new Error("Unsupported Global report.");
  if(p.report === "analytics")throw new Error("HR Analytics does not support CSV summary exports.");
  const company = await prisma.company.findUniqueOrThrow({ where: { id: companyId }, select: { timezone: true } });
  const { year, month } = periodFor(p, now, company.timezone),
    start = new Date(Date.UTC(year, month - 1, 1)),
    end = new Date(Date.UTC(year, month, 1));
  let rows: unknown[][] = [];
  if (p.report === "attendance") {
    const records = await prisma.dTRRecord.findMany({
      where: { employee: { companyId }, date: { gte: start, lt: end } },
      include: {
        employee: {
          select: { employeeNo: true, firstName: true, lastName: true },
        },
      },
      orderBy: { date: "asc" },
      take: 10001,
    });
    if (records.length > 10000)
      throw Error(
        "Report exceeds 10,000 rows. Use a smaller report from Attendance Reports.",
      );
    rows = [
      [
        "Employee number",
        "Employee",
        "Date",
        "Clock in (UTC)",
        "Clock out (UTC)",
        "Regular hours",
        "OT hours",
        "Late minutes",
        "Undertime minutes",
      ],
      ...records.map((r) => [
        r.employee.employeeNo,
        r.employee.lastName + ", " + r.employee.firstName,
        r.date.toISOString().slice(0, 10),
        r.timeIn?.toISOString(),
        r.timeOut?.toISOString(),
        r.regularHours,
        r.overtimeHours,
        r.lateMinutes,
        r.undertimeMinutes,
      ]),
    ];
  } else {
    const slips = await prisma.payslip.findMany({
      where: {
        employee: { companyId },
        payrollRun: {
          payDate: { gte: start, lt: end },
          ...(p.report === "thirteenth" ? { runType: "THIRTEENTH_MONTH" } : {}),
        },
      },
      include: {
        employee: {
          select: { employeeNo: true, firstName: true, lastName: true },
        },
        payrollRun: { select: { payDate: true, status: true } },
      },
      take: 10001,
      orderBy: { employeeId: "asc" },
    });
    if (slips.length > 10000)
      throw Error("Report exceeds 10,000 rows. Use payroll run exports.");
    const fields =
      p.report === "sss"
        ? ["sssEmployee", "sssEmployer", "sssEc"]
        : p.report === "philhealth"
          ? ["philhealthEmployee", "philhealthEmployer"]
          : p.report === "pagibig"
            ? ["pagibigEmployee", "pagibigEmployer"]
            : p.report === "bir"
              ? ["taxableIncome", "withholdingTax"]
              : ["basicSalary", "grossPay", "totalDeductions", "netPay"];
    rows = [
      ["Employee number", "Employee", "Pay date", "Run status", ...fields],
      ...slips.map((r) => [
        r.employee.employeeNo,
        r.employee.lastName + ", " + r.employee.firstName,
        r.payrollRun.payDate.toISOString().slice(0, 10),
        r.payrollRun.status,
        ...fields.map((f) =>
          String((r as unknown as Record<string, unknown>)[f]),
        ),
      ]),
    ];
  }
  return {
    csv: "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n"),
    fileName: `${p.report}-summary-${year}-${String(month).padStart(2, "0")}.csv`,
    rowCount: rows.length - 1,
    period: `${year}-${String(month).padStart(2, "0")}`,
  };
}
export async function scheduledReportExports() {
  const presets = await prisma.hrOperation.findMany({
    where: { kind: "REPORT_PRESET", status: "ACTIVE" },
    orderBy: { createdAt: "asc" },
    take: 1000,
  });
  let generated = 0;
  for (const preset of presets) {
    const parsed = presetSchema.safeParse(preset.data);
    if (!parsed.success || parsed.data.schedule === "NONE") continue;
    const p = parsed.data;
    const member = await prisma.userCompany.findFirst({
      where: {
        companyId: preset.companyId,
        userId: preset.createdBy,
        isActive: true,
        user: { isActive: true },
      },
    });
    if (!member) continue;
    const grants = await getEffectivePermissions(
      member.role,
      preset.companyId,
      member.userId,
    );
    if (!grants.includes(reportPermission[p.report])) continue;
    const company = await prisma.company.findUniqueOrThrow({ where: { id: preset.companyId }, select: { timezone: true } });
    const key = `report-export:${preset.id}:${dueKey(p.schedule, new Date(), company.timezone)}`;
    if (
      await prisma.hrOperation.findUnique({
        where: { requestKey: key },
        select: { id: true },
      })
    )
      continue;
    try {
      const exportData = await buildReportCsv(preset.companyId, p);
      await prisma.$transaction(async (tx) => {
        const artifact = await tx.hrOperation.create({
          data: {
            requestKey: key,
            companyId: preset.companyId,
            kind: "REPORT_EXPORT",
            title: p.name,
            status: "READY",
            createdBy: preset.createdBy,
            data: { ...exportData, report: p.report, presetId: preset.id },
          },
        });
        await tx.notification.create({
          data: {
            companyId: preset.companyId,
            userId: preset.createdBy,
            type: "GENERIC",
            title: "Scheduled report ready",
            body: p.name + " - " + exportData.period,
            link: "/reports?export=" + artifact.id,
          },
        });
      });
      generated++;
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") continue;
      const message = e instanceof Error ? e.message : "Export failed";
      console.error("[report schedule]", preset.id, message);
      await prisma.hrOperation.upsert({
        where: { requestKey: key },
        create: {
          requestKey: key,
          companyId: preset.companyId,
          kind: "REPORT_EXPORT",
          title: p.name,
          status: "FAILED",
          createdBy: preset.createdBy,
          data: { report: p.report, presetId: preset.id, error: message },
        },
        update: {},
      });
    }
  }
  return generated;
}
