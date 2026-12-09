"use client";
import { isGlobalRouteAvailable } from "@/lib/global/access";
import SavedReports from "@/components/reports/SavedReports";
import { ReportPeriod } from "@/components/reports/ReportPeriod";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FileText, ArrowUpRight } from "lucide-react";
import { ModuleHeading } from "@/components/ui/module-heading";
import { AppSpinner } from "@/components/ui/AppSpinner";
const SSS = dynamic(() => import("./sss/page"), {
    loading: () => (
      <AppSpinner className="py-12" message="Loading report preview..." />
    ),
  }),
  PH = dynamic(() => import("./philhealth/page"), {
    loading: () => (
      <AppSpinner className="py-12" message="Loading report preview..." />
    ),
  }),
  PI = dynamic(() => import("./pagibig/page"), {
    loading: () => (
      <AppSpinner className="py-12" message="Loading report preview..." />
    ),
  }),
  BIR = dynamic(() => import("./bir/page"), {
    loading: () => (
      <AppSpinner className="py-12" message="Loading report preview..." />
    ),
  });
const Attendance = dynamic(
  () => import("@/components/attendance/AttendanceReports"),
  {
    loading: () => (
      <AppSpinner className="py-12" message="Loading report preview..." />
    ),
  },
);
const Analytics = dynamic(() => import("@/components/reports/HRAnalytics"), { loading: () => <AppSpinner className="py-12" message="Loading HR analytics..." /> });
const reports = [
  {
    id: "analytics",
    name: "HR Analytics",
    group: "People",
    description: "Explore workforce trends and HR insights.",
    href: "/analytics",
  },
  {
    id: "sss",
    name: "SSS contributions",
    group: "Government",
    description: "Review employee, employer and EC contributions.",
    href: "/reports/sss",
  },
  {
    id: "philhealth",
    name: "PhilHealth premiums",
    group: "Government",
    description: "Review monthly premium remittances.",
    href: "/reports/philhealth",
  },
  {
    id: "pagibig",
    name: "Pag-IBIG contributions",
    group: "Government",
    description: "Review employee and employer contributions.",
    href: "/reports/pagibig",
  },
  {
    id: "bir",
    name: "BIR & tax reports",
    group: "Government",
    description: "Withholding tax, certificates and annual reports.",
    href: "/reports/bir",
  },
  {
    id: "attendance",
    name: "Attendance reports",
    group: "Attendance",
    description: "Timesheets, daily activities and attendance summaries.",
    href: "/attendance/reports",
  },

].filter(report => isGlobalRouteAvailable(report.href));
export default function ReportsPage() {
  const [selected, setSelected] = useState("attendance");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("report");
    if (reports.some(r => r.id === requested)) setSelected(requested!);
  }, []);
  const [allowed, setAllowed] = useState<string[] | null>(null),
    [month, setMonth] = useState(new Date().getMonth() + 1),
    [year, setYear] = useState(new Date().getFullYear());
  const available = reports.filter((r) => allowed?.includes(r.id));
  function allow(ids: string[]) {
    ids = ids.filter(id => reports.some(report => report.id === id));
    setAllowed(ids);
    setSelected((s) => (ids.includes(s) ? s : (ids[0] ?? "attendance")));
  }

  const report = reports.find((r) => r.id === selected) ?? reports[0];
  const hasPreview = report.group === "Government" || selected === "attendance" || selected === "analytics";
  return (
    <div className="min-w-0 space-y-5">
      <ModuleHeading
        eyebrow="Reporting workspace"
        title="Reports Center"
        description="Choose a report, review the figures, then export the selected period."
      />
      <div className="rounded-2xl border bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="report-type"
              className="mb-2 block text-xs font-medium text-primary"
            >
              Report type
            </label>
            <select
              id="report-type"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-orange-200"
            >
              {["Attendance", "People"].map(
                (group) => (
                  <optgroup key={group} label={group}>
                    {available
                      .filter((r) => r.group === group)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </optgroup>
                ),
              )}
            </select>
          </div>
          {selected !== "analytics" && <Link
            href={report.href}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ff5900] px-4 text-sm font-medium text-white hover:bg-orange-600"
          >
            Open {hasPreview ? "full report" : "reports"}
            <ArrowUpRight size={16} />
          </Link>}
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          {report.description}
        </p>
      </div>
      {selected !== "analytics" && <div className="flex flex-wrap gap-3">
        <label className="text-xs">
          Month
          <select
            className="ml-2 rounded-lg border p-2"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          Year
          <input
            className="ml-2 w-24 rounded-lg border p-2"
            type="number"
            min={2000}
            max={2100}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          />
        </label>
      </div>}
      <SavedReports
        visibleReports={reports.map(r => r.id)}
        report={selected}
        month={month}
        year={year}
        onAllowed={allow}
        onApply={(p) => {
          if (!available.some(r => r.id === p.report)) return;
          setSelected(p.report);
          setMonth(p.month);
          setYear(p.year);
        }}
      />
      {allowed === null ? (
        <AppSpinner className="py-8" message="Loading report access..." />
      ) : !available.length ? (
        <p>No reports are available for your role.</p>
      ) : (
        <ReportPeriod.Provider
          key={`${selected}-${month}-${year}`}
          value={{
            month,
            year,
            onChange: (m, y) => {
              setMonth(m);
              setYear(y);
            },
          }}
        >
          {hasPreview ? (
            <section
              className="min-w-0 rounded-2xl border bg-slate-50 p-3 sm:p-5"
              aria-label="Report preview"
            >
              {selected === "analytics" ? (
                <Analytics />
              ) : selected === "sss" ? (
                <SSS />
              ) : selected === "philhealth" ? (
                <PH />
              ) : selected === "pagibig" ? (
                <PI />
              ) : selected === "bir" ? (
                <BIR />
              ) : (
                <Attendance />
              )}
            </section>
          ) : (
            <div className="rounded-2xl border bg-white p-6 text-center sm:p-10">
              <FileText className="mx-auto mb-3 text-[#ff5900]" size={28} />
              <h2 className="font-semibold text-primary">{report.name}</h2>
              <p className="mt-2 text-sm text-slate-500">
                Use Open reports to select a period and review{" "}
                {report.name.toLowerCase()}.
              </p>
            </div>
          )}
        </ReportPeriod.Provider>
      )}
    </div>
  );
}
