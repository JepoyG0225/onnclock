"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FileText, ArrowUpRight, Search } from "lucide-react";
import { ModuleHeading } from "@/components/ui/module-heading";
import { Input } from "@/components/ui/input";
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
  {
    id: "payroll",
    name: "Payroll register",
    group: "Payroll",
    description: "Select a payroll run to review and export its register.",
    href: "/payroll",
  },
  {
    id: "thirteenth",
    name: "13th-month pay",
    group: "Payroll",
    description: "Annual computations and payroll review.",
    href: "/thirteenth-month",
  },
];
export default function ReportsPage() {
  const [q, setQ] = useState(""),
    [group, setGroup] = useState("All"),
    [selected, setSelected] = useState("sss");
  const rows = reports.filter(
    (r) =>
      (group === "All" || r.group === group) &&
      `${r.name} ${r.description}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="space-y-5 min-w-0">
      <ModuleHeading
        eyebrow="Reporting workspace"
        title="Reports Center"
        description="Find a report, review the figures, then export the selected period."
      />
      <div className="flex flex-wrap gap-3 rounded-2xl border bg-white p-4">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <Input
            aria-label="Search reports"
            className="pl-9"
            placeholder="Search reports..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          aria-label="Report category"
          className="rounded-xl border px-3 text-sm"
          value={group}
          onChange={(e) => setGroup(e.target.value)}
        >
          {["All", "Government", "Payroll", "Attendance", "People"].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {rows.map((r) => (
          <article
            key={r.id}
            className={`rounded-2xl border bg-white p-4 ${selected === r.id ? "border-[#ff5900] ring-1 ring-orange-100" : "border-slate-200"}`}
          >
            <FileText className="mb-3 text-[#ff5900]" size={20} />
            <p className="text-[10px] uppercase tracking-wide text-slate-500">
              {r.group}
            </p>
            <h2 className="mt-1 font-semibold text-primary">{r.name}</h2>
            <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">
              {r.description}
            </p>
            {r.group === "Government" ? (
              <button
                className="mt-4 text-sm font-semibold text-[#0054d7]"
                onClick={() => setSelected(r.id)}
              >
                Preview report
              </button>
            ) : (
              <Link
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0054d7]"
                href={r.href}
              >
                Open reports <ArrowUpRight size={14} />
              </Link>
            )}
          </article>
        ))}
      </div>
      {!rows.length && (
        <p className="p-6 text-center text-slate-500">No matching reports.</p>
      )}
      <section
        className="min-w-0 rounded-2xl border bg-slate-50 p-3 sm:p-5"
        aria-label="Report preview"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-primary">Report preview</h2>
          <Link
            className="text-xs text-[#0054d7]"
            href={reports.find((r) => r.id === selected)!.href}
          >
            Open full report
          </Link>
        </div>
        {selected === "sss" ? (
          <SSS />
        ) : selected === "philhealth" ? (
          <PH />
        ) : selected === "pagibig" ? (
          <PI />
        ) : (
          <BIR />
        )}
      </section>
    </div>
  );
}
