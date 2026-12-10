"use client";
import { globalFetch as fetch, globalPath } from '@/lib/global/paths'

import { useEffect, useState } from "react";
import DocumentWorkflow from "@/components/documents/DocumentWorkflow";
import { type Checklist, checklistSchema, prepareChecklistInput, checklistValidationMessage } from "@/lib/documents/policy";
import Link from "next/link";
import { ModuleHeading } from "@/components/ui/module-heading";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AppSpinner } from "@/components/ui/AppSpinner";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  FileText,
  AlertCircle,
  CheckCircle,
  Upload,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
type Doc = {
  id: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  expiresAt: string | null;
};
type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  employeeNo: string;
  documents: Doc[];
  requirements?: string[];
};
export default function EmployeeFiles() {
  const [data, setData] = useState<{
      employees: Employee[];
      requirements: string[];
      canManage: boolean;
      canUpload: boolean;
      rules?: Checklist["rules"];
      reminders?: boolean;
      departments?: { id: string; name: string }[];
      positions?: { id: string; title: string }[];
    }>({ employees: [], requirements: [], canManage: false, canUpload: false }),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [q, setQ] = useState(""),
    [status, setStatus] = useState("all"),
    [config, setConfig] = useState(false),
    [rules, setRules] = useState<Checklist["rules"]>([]),
    [reminders, setReminders] = useState(false),
    [requirements, setRequirements] = useState<string[]>([]),
    [selected, setSelected] = useState<Employee | null>(null),
    [preview, setPreview] = useState<Doc | null>(null),
    [busy, setBusy] = useState(false),
    [type, setType] = useState(""),
    [customType, setCustomType] = useState(false),
    [expiry, setExpiry] = useState(""),
    [file, setFile] = useState<File | null>(null);
  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/employee-files");
      const d = await r.json();
      if (!r.ok) throw Error(d.error || "Unable to load files");
      setData(d);
      const requested = new URLSearchParams(window.location.search).get(
        "employee",
      );
      if (requested)
        setSelected(
          (current) =>
            current ??
            d.employees.find((e: Employee) => e.id === requested) ??
            null,
        );
      setSelected((s) =>
        s ? (d.employees.find((e: Employee) => e.id === s.id) ?? null) : null,
      );
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load files");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Manila",
  });
  const expired = (d: Doc) => !!d.expiresAt && d.expiresAt.slice(0, 10) < today;
  const soon = (d: Doc) =>
    !!d.expiresAt &&
    !expired(d) &&
    new Date(d.expiresAt).getTime() <= Date.now() + 30 * 86400000;
  const missing = (e: Employee) =>
    (e.requirements ?? data.requirements).filter(
      (t) =>
        !e.documents.some(
          (d) =>
            d.documentType.toLowerCase() === t.toLowerCase() && !expired(d),
        ),
    );
  const rows = data.employees.filter(
    (e) =>
      `${e.firstName} ${e.lastName} ${e.employeeNo}`
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (status === "all" ||
        (status === "missing" && missing(e).length > 0) ||
        (status === "expired" && e.documents.some(expired)) ||
        (status === "soon" && e.documents.some(soon))),
  );
  async function saveRequirements() {
    const parsed = checklistSchema.safeParse(prepareChecklistInput({ rules, reminders, types: requirements }));
    if (!parsed.success) { toast.error(checklistValidationMessage(parsed.error)); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/employee-files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setConfig(false);
      await load();
      toast.success("Requirements saved");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function upload() {
    if (!selected || !file || !type.trim()) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("documentType", type);
      if (expiry) body.set("expiresAt", expiry);
      const r = await fetch("/api/employees/" + selected.id + "/documents", {
        method: "POST",
        body,
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setFile(null);
      setType("");
      setExpiry("");
      await load();
      toast.success("Document uploaded");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <ModuleHeading
        eyebrow="Employee records"
        title="Document Center"
        description="Review document completeness, upcoming expiries and employee files."
        actions={
          data.canManage && (
            <Button
              onClick={() => {
                setRequirements([...data.requirements]);
                setRules(data.rules ?? []);
                setReminders(!!data.reminders);
                setConfig(true);
              }}
            >
              Configure requirements
            </Button>
          )
        }
      />
      {error ? (
        <div role="alert" className="rounded-xl border p-5 text-red-700">
          {error}
          <Button variant="outline" className="ml-3" onClick={load}>
            Retry
          </Button>
        </div>
      ) : loading ? (
        <AppSpinner className="py-12" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              label="Employees"
              value={data.employees.length}
              icon={<FileText />}
            />
            <KpiCard
              label="Missing requirements"
              value={data.employees.filter((e) => missing(e).length).length}
              icon={<AlertCircle />}
            />
            <KpiCard
              label="Expired files"
              value={
                data.employees.flatMap((e) => e.documents).filter(expired)
                  .length
              }
              icon={<AlertCircle />}
            />
            <KpiCard
              label="Expiring in 30 days"
              value={
                data.employees.flatMap((e) => e.documents).filter(soon).length
              }
              icon={<CheckCircle />}
            />
          </div>
          {!data.requirements.length && !data.rules?.length && (
            <p className="rounded-xl bg-blue-50 p-4 text-sm text-primary">
              No company checklist configured. Add required document types to
              track completeness.
            </p>
          )}
          <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4">
            <Input
              aria-label="Search employees"
              className="min-w-48 flex-1"
              placeholder="Search employee or number"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              aria-label="Document status"
              className="rounded-xl border px-3"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="all">All employees</option>
              <option value="missing">Missing requirements</option>
              <option value="expired">Expired files</option>
              <option value="soon">Expiring soon</option>
            </select>
          </div>
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {[
                    "Employee",
                    "Files",
                    "Checklist",
                    "Missing / expired requirements",
                    "",
                  ].map((v, i) => (
                    <th className="p-4" key={i}>
                      {v}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.id} className="border-t hover:bg-orange-50/30">
                    <td className="p-4">
                      <p className="font-medium text-primary">
                        {e.lastName}, {e.firstName}
                      </p>
                      <p className="text-xs text-slate-500">{e.employeeNo}</p>
                    </td>
                    <td className="p-4">{e.documents.length}</td>
                    <td className="p-4">
                      {(e.requirements ?? data.requirements).length
                        ? `${(e.requirements ?? data.requirements).length - missing(e).length} / ${(e.requirements ?? data.requirements).length}`
                        : "Not configured"}
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {missing(e).join(", ") || "None"}
                    </td>
                    <td className="p-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelected(e);
                          setFile(null);
                          setType("");
                          setExpiry("");
                        }}
                      >
                        View files
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && (
              <p className="p-8 text-center text-slate-500">
                No matching employees.
              </p>
            )}
          </div>
        </>
      )}
      <Dialog open={config} onOpenChange={setConfig}>
        <DialogContent className="mx-4 max-w-xl">
          <DialogHeader className="border-b border-slate-100 pb-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#ff5900]">
              Document checklist
            </p>
            <DialogTitle>Required employee documents</DialogTitle>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Choose the documents employees need to keep on file.
            </p>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-primary">Document types</p>
              <span className="text-xs text-slate-500">
                {requirements.length} / 50
              </span>
            </div>
            <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-1">
              {requirements.map((name, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xs font-semibold text-[#ff5900]">
                    {index + 1}
                  </span>
                  <Input
                    aria-label={`Document ${index + 1}`}
                    placeholder="e.g. Government ID"
                    maxLength={100}
                    disabled={busy}
                    value={name}
                    className="min-w-0 flex-1 bg-white"
                    onChange={(e) =>
                      setRequirements((items) =>
                        items.map((item, i) =>
                          i === index ? e.target.value : item,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Remove document ${index + 1}`}
                    disabled={busy}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    onClick={() =>
                      setRequirements((items) =>
                        items.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {!requirements.length && (
                <p className="rounded-xl border border-dashed p-5 text-center text-sm text-slate-500">
                  No required documents yet. Add a document to start your
                  checklist.
                </p>
              )}
            </div>
            <Button
              variant="outline"
              className="w-full border-dashed"
              disabled={busy || requirements.length >= 50}
              onClick={() => setRequirements((items) => [...items, ""])}
            >
              <Plus size={16} className="mr-2" />
              Add document
            </Button>
            <p className="text-xs leading-5 text-slate-500">
              Match each name to the document type used when uploading files.
              Expired documents are counted as missing requirements.
            </p>
          </div>
          <div className="mt-5 space-y-3 border-t pt-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={reminders}
                onChange={(e) => setReminders(e.target.checked)}
              />
              Daily reminders for missing or expired requirements
            </label>
            <h3 className="text-sm font-semibold">
              Additional requirements by employee group
            </h3>
            <p className="text-xs text-slate-500">
              Matching groups add to the company checklist. Leave a filter blank
              to include everyone.
            </p>
            {rules.map((rule, i) => (
              <div
                key={i}
                className="space-y-2 rounded-xl border bg-slate-50 p-3"
              >
                <Input
                  aria-label={`Group ${i + 1} name`}
                  placeholder="Group name"
                  value={rule.name}
                  onChange={(e) =>
                    setRules((items) =>
                      items.map((r, n) =>
                        n === i ? { ...r, name: e.target.value } : r,
                      ),
                    )
                  }
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    aria-label="Department"
                    className="w-full rounded-lg border p-2 text-sm"
                    value={rule.departmentId}
                    onChange={(e) =>
                      setRules((items) =>
                        items.map((r, n) =>
                          n === i ? { ...r, departmentId: e.target.value } : r,
                        ),
                      )
                    }
                  >
                    <option value="">All departments</option>
                    {data.departments?.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Position"
                    className="w-full rounded-lg border p-2 text-sm"
                    value={rule.positionId}
                    onChange={(e) =>
                      setRules((items) =>
                        items.map((r, n) =>
                          n === i ? { ...r, positionId: e.target.value } : r,
                        ),
                      )
                    }
                  >
                    <option value="">All positions</option>
                    {data.positions?.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                  <select aria-label="Employment type" className="w-full rounded-lg border p-2 text-sm" value={rule.employmentType} onChange={e=>setRules(items=>items.map((r,n)=>n===i?{...r,employmentType:e.target.value as Checklist["rules"][number]["employmentType"]}:r))}><option value="">All employment types</option>{['FULL_TIME','PART_TIME','CONTRACTUAL'].map(t=><option key={t}>{t}</option>)}</select>
                  <select
                    aria-label="Employment status"
                    className="w-full rounded-lg border p-2 text-sm"
                    value={rule.employmentStatus}
                    onChange={(e) =>
                      setRules((items) =>
                        items.map((r, n) =>
                          n === i
                            ? {
                                ...r,
                                employmentStatus: e.target
                                  .value as Checklist["rules"][number]["employmentStatus"],
                              }
                            : r,
                        ),
                      )
                    }
                  >
                    <option value="">All employment statuses</option>
                    {[
                      "PROBATIONARY",
                      "REGULAR",
                      "CONTRACTUAL",
                      "PART_TIME",
                      "PROJECT_BASED",
                      "RESIGNED",
                      "TERMINATED",
                      "RETIRED",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                {rule.types.map((t, j) => (
                  <div key={j} className="flex gap-2">
                    <Input
                      aria-label={`Group document ${j + 1}`}
                      value={t}
                      placeholder="Document type"
                      onChange={(e) =>
                        setRules((items) =>
                          items.map((r, n) =>
                            n === i
                              ? {
                                  ...r,
                                  types: r.types.map((v, k) =>
                                    k === j ? e.target.value : v,
                                  ),
                                }
                              : r,
                          ),
                        )
                      }
                    />
                    <Button
                      variant="outline"
                      onClick={() =>
                        setRules((items) =>
                          items.map((r, n) =>
                            n === i
                              ? {
                                  ...r,
                                  types: r.types.filter((_, k) => k !== j),
                                }
                              : r,
                          ),
                        )
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <div className="flex justify-between gap-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setRules((items) =>
                        items.map((r, n) =>
                          n === i ? { ...r, types: [...r.types, ""] } : r,
                        ),
                      )
                    }
                  >
                    Add document
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setRules((items) => items.filter((_, n) => n !== i))
                    }
                  >
                    Remove group
                  </Button>
                </div>
              </div>
            ))}
            <Button
              variant="outline"
              disabled={rules.length >= 50}
              onClick={() =>
                setRules((items) => [
                  ...items,
                  {
                    name: "",
                    departmentId: "",
                    positionId: "",
                    employmentStatus: "", employmentType:"",
                    types: [""],
                  },
                ])
              }
            >
              Add employee group
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setConfig(false)}
            >
              Cancel
            </Button>
            <Button disabled={busy} onClick={saveRequirements}>
              {busy ? "Saving..." : "Save requirements"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="mx-4 sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selected?.firstName} {selected?.lastName} - Files
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <DocumentWorkflow
              key={selected.id}
              employeeId={selected.id}
              onChange={() => void load()}
            />
          )}
          <Link
            href={"/employees/" + selected?.id}
            className="text-sm text-[#0054d7]"
          >
            Open employee profile
          </Link>
        </DialogContent>
      </Dialog>
      <Dialog open={!!preview} onOpenChange={(v) => !v && setPreview(null)}>
        <DialogContent className="sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>{preview?.fileName}</DialogTitle>
          </DialogHeader>
          {preview && /^(https?:\/\/|\/uploads\/)/.test(preview.fileUrl) && (
            <>
              {/\.(png|jpe?g|webp)$/i.test(preview.fileName) ? (
                <img
                  alt={preview.documentType}
                  src={globalPath(preview.fileUrl)}
                  className="max-h-[65vh] w-full object-contain"
                />
              ) : /\.pdf$/i.test(preview.fileName) ? (
                <iframe
                  title="Document preview"
                  src={globalPath(preview.fileUrl)}
                  className="h-[65vh] w-full rounded-xl border"
                />
              ) : (
                <p>
                  Preview is available for PDF and image files. Download this
                  document to view it.
                </p>
              )}
              <a
                href={globalPath(preview.fileUrl)}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#0054d7]"
              >
                Open / download file
              </a>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
