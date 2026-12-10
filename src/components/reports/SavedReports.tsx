"use client";
import { globalFetch as fetch } from '@/lib/global/paths'

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { periodFor, type Preset } from "@/lib/reports/saved";
type Item = {
  id: string;
  kind: string;
  title: string;
  createdAt: string;
  status: string;
  data: Preset & {
    fileName?: string;
    error?: string;
    presetId?: string;
    period: string;
    rowCount?: number;
  };
};
export default function SavedReports({
  report,
  month,
  year,
  onApply,
  onAllowed,
  visibleReports,
}: {
  visibleReports?: string[];
  report: string;
  month: number;
  year: number;
  onApply: (p: Preset) => void;
  onAllowed: (r: string[]) => void;
}) {
  const [records, setRecords] = useState<Item[]>([]),
    [name, setName] = useState(""),
    [favorite, setFavorite] = useState(true),
    [schedule, setSchedule] = useState("NONE"),
    [period, setPeriod] = useState("PREVIOUS_MONTH"),
    [busy, setBusy] = useState(false),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  async function load() {
    try {
      const r = await fetch("/api/report-presets"),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      setRecords(d.records.filter((r: Item) => !visibleReports || visibleReports.includes(r.data.report)));
      onAllowed(d.allowed);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function save() {
    setBusy(true);
    try {
      const r = await fetch("/api/report-presets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            report,
            month,
            year,
            favorite,
            schedule,
            period,
          }),
        }),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      setName("");
      setOpen(false);
      await load();
      toast.success("Report preset saved");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      const r = await fetch("/api/report-presets?id=" + id, {
        method: "DELETE",
      });
      if (!r.ok) throw Error("Unable to remove preset");
      await load();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function download(id: string) {
    try {
      const r = await fetch("/api/report-presets/export?id=" + id);
      if (!r.ok) throw Error((await r.json()).error);
      const url = URL.createObjectURL(await r.blob()),
        a = document.createElement("a");
      a.href = url;
      a.download =
        r.headers
          .get("content-disposition")
          ?.match(/filename="([^"]+)"/)?.[1] || "report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(String(e));
    }
  }
  const presets = records
    .filter((r) => r.kind === "REPORT_PRESET")
    .sort((a, b) => Number(b.data.favorite) - Number(a.data.favorite));
  return (
    <div className="space-y-3 rounded-2xl border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-primary">
          Saved reports & scheduled exports
        </h2>
        <Button variant="outline" onClick={() => setOpen((v) => !v)}>
          Save current selection
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
          <button onClick={load} className="ml-2 underline">
            Retry
          </button>
        </p>
      )}
      {open && (
        <div className="space-y-3 rounded-xl bg-slate-50 p-4">
          <label className="block text-xs">
            Preset name
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              placeholder="e.g. Monthly SSS review"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              Scheduled CSV summary
              <select
                className="mt-1 h-10 w-full rounded-lg border px-3"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
              >
                <option value="NONE">Off</option>
                {report !== "analytics" && (
                  <>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                  </>
                )}
              </select>
            </label>
            <label className="block text-xs">
              Export period
              <select
                className="mt-1 h-10 w-full rounded-lg border px-3"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="PREVIOUS_MONTH">Previous calendar month</option>
                <option value="SAVED">Selected month and year</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
            />
            Favorite
          </label>
          <p className="text-xs text-slate-500">
            Schedules run at 8 AM Philippine time. Weekly and monthly schedules
            generate once per calendar week/month. CSV summaries use saved
            records; statutory forms remain available in the full report.
            Notifications and downloads are private to you.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={busy || !name.trim()} onClick={save}>
              Save preset
            </Button>
          </div>
        </div>
      )}
      {!presets.length && (
        <p className="text-sm text-slate-500">
          Save your report type and period for quick access.
        </p>
      )}
      {presets.map((r) => (
        <div
          key={r.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
        >
          <div>
            <p className="text-sm font-medium">
              {r.data.favorite ? "Favorite - " : ""}
              {r.title}
            </p>
            <p className="text-xs text-slate-500">
              {r.data.report} | {r.data.year}-
              {String(r.data.month).padStart(2, "0")} |{" "}
              {r.data.schedule === "NONE"
                ? "Manual export"
                : r.data.schedule.toLowerCase() + " export"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onApply({...r.data,...periodFor(r.data,new Date())})}>
              Apply
            </Button>
            {r.data.report !== "analytics" && (
              <Button variant="outline" onClick={() => download(r.id)}>
                CSV
              </Button>
            )}
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => remove(r.id)}
            >
              Remove
            </Button>
          </div>
        </div>
      ))}
      {!!records.some((r) => r.kind === "REPORT_EXPORT") && (
        <details>
          <summary className="cursor-pointer text-sm font-medium">
            Generated downloads
          </summary>
          <div className="mt-3 space-y-2">
            {records
              .filter((r) => r.kind === "REPORT_EXPORT")
              .map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-lg border p-3"
                >
                  <div>
                    <p className="text-sm">{r.title}</p>
                    <p className="text-xs text-slate-500">
                      {r.status === "FAILED"
                        ? r.data.error
                        : `${r.data.period} | ${r.data.rowCount} rows`}{" "}
                      | {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      download(r.status === "FAILED" ? r.data.presetId! : r.id)
                    }
                  >
                    {r.status === "FAILED" ? "Retry CSV" : "Download"}
                  </Button>
                </div>
              ))}
          </div>
        </details>
      )}
    </div>
  );
}
