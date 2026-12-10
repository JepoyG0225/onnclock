"use client";
import { globalFetch as fetch } from '@/lib/global/paths'

import Link from "next/link";
import { useEffect, useState } from "react";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { ModuleHeading } from "@/components/ui/module-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AppSpinner } from "@/components/ui/AppSpinner";
import { Download, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
type Log = {
  id: string;
  recordUrl?:string|null;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
  userName: string | null;
  userEmail: string | null;
  userId: string;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
};
export default function AuditPage() {
  const [filters, setFilters] = useState({
      q: "",
      employee: "",
      entity: "",
      action: "",
      user: "",
      start: "",
      end: "",
    }),
    [page, setPage] = useState(1),
    [data, setData] = useState<{
      logs: Log[];
      totalCount: number;
      entities: string[];
      actions: string[];
      users: { id: string; name: string }[];
      employees?:{id:string;name:string}[];
    }>({ logs: [], totalCount: 0, entities: [], actions: [], users: [] }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [selected, setSelected] = useState<Log | null>(null);
  const params = new URLSearchParams({
    ...filters,
    page: String(page),
    limit: "30",
  }).toString();
  useEffect(() => {
    const c = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch("/api/settings/audit?" + params, {
          signal: c.signal,
        });
        const d = await r.json();
        if (!r.ok) throw Error(d.error || "Unable to load audit records");
        setData(d);
        setError("");
      } catch (e) {
        if (!c.signal.aborted)
          setError(e instanceof Error ? e.message : "Unable to load records");
      } finally {
        if (!c.signal.aborted) setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(t);
      c.abort();
    };
  }, [params]);
  function filter(k: keyof typeof filters, v: string) {
    setFilters((f) => ({ ...f, [k]: v }));
    setPage(1);
  }
  async function download() {
    const r = await fetch("/api/settings/audit?" + params + "&format=csv");
    if (!r.ok) {
      toast.error((await r.json()).error);
      return;
    }
    const url = URL.createObjectURL(await r.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = "audit-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  const keys = selected
    ? [
        ...new Set([
          ...Object.keys(selected.oldValues ?? {}),
          ...Object.keys(selected.newValues ?? {}),
        ]),
      ]
    : [];
  return (
    <div className="space-y-5">
      <SettingsTabs />
      <ModuleHeading
        eyebrow="Accountability"
        title="Audit & Compliance"
        description="Find who changed a record, when it changed, and the recorded before and after values."
        actions={
          <Button onClick={download}>
            <Download size={16} />
            Export filtered events
          </Button>
        }
      />
      <div className="grid gap-3 rounded-2xl border bg-white p-4 sm:grid-cols-3">
        <Input
          aria-label="Search audit"
          placeholder="Search action, module or record ID"
          value={filters.q}
          onChange={(e) => filter("q", e.target.value)}
        />
        <select aria-label="Employee timeline" className="h-10 min-w-0 rounded-xl border px-3 text-sm" value={filters.employee} onChange={e=>filter('employee',e.target.value)}><option value="">All employee timelines</option>{data.employees?.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select>
        {(["entity", "action", "user"] as const).map((k) => (
          <select
            key={k}
            aria-label={k}
            className="h-10 min-w-0 rounded-xl border px-3 text-sm"
            value={filters[k]}
            onChange={(e) => filter(k, e.target.value)}
          >
            <option value="">All {k === "entity" ? "modules" : k + "s"}</option>
            {(k === "user"
              ? data.users
              : (k === "entity" ? data.entities : data.actions).map((v) => ({
                  id: v,
                  name: v,
                }))
            ).map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        ))}
        {(["start", "end"] as const).map((k) => (
          <label className="text-xs text-slate-500" key={k}>
            {k === "start" ? "From" : "Through"}
            <Input
              aria-label={k + " date"}
              type="date"
              value={filters[k]}
              onChange={(e) => filter(k, e.target.value)}
            />
          </label>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : loading ? (
        <AppSpinner className="py-12" />
      ) : (
        <section className="overflow-hidden rounded-2xl border bg-white">
          <div className="border-b p-4 text-sm text-slate-500">
            {data.totalCount.toLocaleString()} matching events - Philippine time
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {[
                    "Date / time",
                    "Performed by",
                    "Module",
                    "Action",
                    "Details",
                  ].map((h) => (
                    <th key={h} className="p-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.logs.map((l) => (
                  <tr key={l.id} className="border-t hover:bg-orange-50/40">
                    <td className="whitespace-nowrap p-4 text-xs">
                      {new Date(l.createdAt).toLocaleString("en-PH", {
                        timeZone: "Asia/Manila",
                      })}
                    </td>
                    <td className="p-4">
                      {l.userName || l.userEmail || l.userId}
                    </td>
                    <td className="p-4">{l.entity}</td>
                    <td className="p-4">
                      <span className="rounded-lg bg-blue-50 px-2 py-1 text-xs text-primary">
                        {l.action}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        className="whitespace-nowrap text-[#0054d7]"
                        onClick={() => setSelected(l)}
                      >
                        View changes
                      </button>
                      {l.recordUrl&&<Link className="mt-2 block text-xs text-blue-700" href={l.recordUrl}>Open related record</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.logs.length && (
            <p className="p-10 text-center text-slate-500">
              No events match these filters.
            </p>
          )}
          <div className="flex items-center justify-between border-t p-4 text-sm">
            <span>
              Page {page} of {Math.max(1, Math.ceil(data.totalCount / 30))}
            </span>
            <div className="flex gap-2">
              <Button
                aria-label="Previous page"
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </Button>
              <Button
                aria-label="Next page"
                variant="outline"
                disabled={page * 30 >= data.totalCount}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </section>
      )}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selected?.action} - {selected?.entity}
            </DialogTitle>
          </DialogHeader>
          <p className="break-all text-xs text-slate-500">
            Record: {selected?.entityId}
          </p>
          <div className="space-y-3">
            {keys.map((k) => (
              <div key={k} className="rounded-xl border p-3">
                <h3 className="mb-2 text-sm font-semibold text-primary">{k}</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(["oldValues", "newValues"] as const).map((side, i) => (
                    <div
                      key={side}
                      className={
                        i
                          ? "rounded-lg bg-green-50 p-3"
                          : "rounded-lg bg-slate-50 p-3"
                      }
                    >
                      <p className="mb-2 text-xs text-slate-500">
                        {i ? "After" : "Before"}
                      </p>
                      <pre className="whitespace-pre-wrap break-all text-xs">
                        {JSON.stringify(selected?.[side]?.[k], null, 2) ??
                          "Not recorded"}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {!keys.length && (
              <p>No field-level values were recorded for this event.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
