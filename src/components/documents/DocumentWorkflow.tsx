"use client";
import { globalFetch as fetch, globalPath } from '@/lib/global/paths'

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AppSpinner } from "@/components/ui/AppSpinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Upload, LoaderCircle } from "lucide-react";
type Doc = {
  id: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  expiresAt: string | null;
  uploadedAt: string;
};
type RecordItem = {
  id: string;
  kind: string;
  title: string;
  status: string;
  createdAt: string;
  data: { replacesId?: string };
  files: { id: string; fileName: string; url: string }[];
  events: {
    id: string;
    action: string;
    createdAt: string;
    detail: { reason?: string };
  }[];
};
type Data = {
  documents: Doc[];
  currentIds: string[];
  requirements: string[];
  records: RecordItem[];
  canReview: boolean;
  canUpload: boolean;
};
export default function DocumentWorkflow({
  employeeId,
  portal = false,
  onChange,
}: {
  employeeId?: string;
  portal?: boolean;
  onChange?: () => void;
}) {
  const [data, setData] = useState<Data | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [type, setType] = useState(""),
    [custom, setCustom] = useState(false),
    [replacement, setReplacement] = useState(""),
    [expiry, setExpiry] = useState(""),
    [file, setFile] = useState<File | null>(null),
    [reason, setReason] = useState(""),
    [review, setReview] = useState<RecordItem | null>(null),
    [preview, setPreview] = useState<{ url: string; name: string } | null>(
      null,
    ),
    [history, setHistory] = useState(false),
    [uploadKey, setUploadKey] = useState(0),
    [uploadOpen, setUploadOpen] = useState(false);
  const endpoint =
    "/api/document-workflow?" +
    (portal
      ? "portal=true"
      : "employeeId=" + encodeURIComponent(employeeId || ""));
  async function load() {
    try {
      const r = await fetch(endpoint),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      setData(d);
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }
  useEffect(() => {
    setData(null);
    void load();
  }, [employeeId, portal]);
  async function upload() {
    if (!file || !type.trim()) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("documentType", type);
      body.set("employeeId", employeeId || "");
      body.set("expiresAt", expiry);
      body.set("replacesId", replacement);
      const r = await fetch(endpoint, { method: "POST", body }),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      setFile(null);
      setType("");
      setReplacement("");
      setExpiry("");
      setUploadKey((v) => v + 1);
      setUploadOpen(false);
      await load();
      onChange?.();
      toast.success("Submitted for HR review");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function decide(action: "APPROVE" | "REJECT") {
    if (!review) return;
    setBusy(true);
    try {
      const r = await fetch("/api/document-workflow", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: review.id, action, reason }),
        }),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      setReview(null);
      setReason("");
      await load();
      onChange?.();
      toast.success("Review saved");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  async function remind() {
    setBusy(true);
    try {
      const r = await fetch("/api/document-workflow/remind", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ employeeId }),
        }),
        d = await r.json();
      if (!r.ok) throw Error(d.error);
      toast.success(d.sent + " reminders sent (once per document per day)");
      await load();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setBusy(false);
    }
  }
  if (error)
    return (
      <div role="alert" className="p-4 text-red-700">
        {error}
        <Button onClick={load}>Retry</Button>
      </div>
    );
  if (!data)
    return (
      <AppSpinner className="py-8" message="Loading employee documents..." />
    );
  const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Manila",
    }),
    current = data.documents.filter((d) => data.currentIds.includes(d.id));
  const missing = data.requirements.filter(
    (t) =>
      !current.some(
        (d) =>
          d.documentType.toLowerCase() === t.toLowerCase() &&
          (!d.expiresAt || d.expiresAt.slice(0, 10) >= today),
      ),
  );
  const uploadForm = (
<div className="space-y-3 rounded-xl bg-slate-50 p-4">
          {!portal && <h3 className="font-medium">{replacement ? "Upload replacement" : "Submit a document"}</h3>}
          <label className="block text-xs">Document type</label>
          <Select
            disabled={!!replacement}
            value={
              replacement
                ? "replacement"
                : custom
                  ? "custom"
                  : type
                    ? "type-" + data.requirements.indexOf(type)
                    : ""
            }
            onValueChange={(v) => {
              setCustom(v === "custom");
              setType(
                v === "custom" ? "" : data.requirements[Number(v.slice(5))],
              );
            }}
          >
            <SelectTrigger
              aria-label="Document type"
              className="h-11 rounded-xl bg-white"
            >
              <SelectValue placeholder="Select a document type" />
            </SelectTrigger>
            <SelectContent className="z-[70] rounded-xl bg-white">
              {replacement && (
                <SelectItem value="replacement">{type}</SelectItem>
              )}
              {data.requirements.map((t, i) => (
                <SelectItem
                  className="rounded-lg py-3 focus:bg-orange-50 focus:text-[#162d54]"
                  key={t}
                  value={"type-" + i}
                >
                  {t}
                </SelectItem>
              ))}
              <SelectItem value="custom">Other document type...</SelectItem>
            </SelectContent>
          </Select>
          {custom && !replacement && (
            <Input
              aria-label="Custom document type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              placeholder="Document name"
              maxLength={100}
            />
          )}
          <label className="block text-xs">
            Expiry date (optional)
            <Input
              type="date"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
            />
          </label>
          <label className="block text-xs">
            PDF or image, up to 4 MB
            <Input
              key={uploadKey}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex justify-end gap-2">
            {replacement && (
              <Button
                variant="outline"
                onClick={() => {
                  setReplacement("");
                  setType("");
                }}
              >
                Cancel replacement
              </Button>
            )}
            <Button
              disabled={busy || !file || !type.trim()}
              onClick={upload}
              size={portal ? "icon" : "default"}
              className={portal ? "h-11 w-11 shrink-0" : undefined}
              title={busy ? "Submitting document..." : "Submit document for review"}
              aria-label={busy ? "Submitting document..." : "Submit document for review"}
              aria-busy={busy}
            >
              {portal ? (busy ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Upload className="h-5 w-5" aria-hidden="true" />) : (busy ? "Saving..." : "Submit for review")}
            </Button>
          </div>
        </div>
  );
  return (
    <section className="space-y-4 rounded-2xl border bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-primary">
            {portal ? "My files" : "Employee documents"}
          </h2>
          <p className="text-xs text-slate-500">
            Submit, review and renew files while preserving previous versions.
          </p>
        </div>
        {portal && data.canUpload && <Button size="icon" className="ml-auto h-11 w-11 shrink-0" title="Submit a document" aria-label="Submit a document" onClick={() => { setReplacement(''); setType(''); setUploadOpen(true); }}><Upload className="h-5 w-5" aria-hidden="true" /></Button>}
        {data.canReview && (
          <Button variant="outline" disabled={busy} onClick={remind}>
            Remind missing documents
          </Button>
        )}
      </div>
      <div className="rounded-xl bg-orange-50 p-3 text-sm text-primary">
        {missing.length ? (
          <details><summary className="cursor-pointer font-medium">{missing.length} {missing.length === 1 ? 'requirement needs' : 'requirements need'} attention</summary><ul className="mt-2 space-y-1 text-xs">{missing.map(name => <li key={name} className="break-words">{name}</li>)}</ul></details>
        ) : data.requirements.length ? (
          "All requirements are complete."
        ) : (
          "No checklist configured."
        )}
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Files</h3>
        <button
          className="text-xs text-blue-700"
          onClick={() => setHistory((v) => !v)}
        >
          {history ? "Show current files" : "Show version history"}
        </button>
      </div>
      {(history ? data.documents : current).map((d) => (
        <div
          key={d.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
        >
          <div className="min-w-0">
            <p className="font-medium text-primary">
              {d.documentType}{" "}
              {!data.currentIds.includes(d.id) && (
                <span className="text-xs text-slate-500">Previous version</span>
              )}
            </p>
            <p className="break-all text-xs text-slate-500">{d.fileName}</p>
            <p className="mt-1 text-xs text-slate-500">
              Uploaded {new Date(d.uploadedAt).toLocaleDateString()}{" "}
              {d.expiresAt
                ? " | Expires " + d.expiresAt.slice(0, 10)
                : " | No expiry"}
            </p>
            {d.expiresAt && d.expiresAt.slice(0, 10) < today && (
              <span className="text-xs text-red-700">Expired</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPreview({ url: d.fileUrl, name: d.fileName })}
            >
              View
            </Button>
            {data.canUpload && data.currentIds.includes(d.id) && (
              <Button
                variant="outline"
                onClick={() => {
                  setUploadOpen(true);
                  setReplacement(d.id);
                  setType(d.documentType);
                }}
              >
                Replace
              </Button>
            )}
          </div>
        </div>
      ))}
      {!data.documents.length && (
        <p className="text-sm text-slate-500">No approved files yet.</p>
      )}
      {data.canUpload && (portal ? <Dialog open={uploadOpen} onOpenChange={value => { if (!busy) setUploadOpen(value) }}><DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle>{replacement ? 'Replace document' : 'Submit a document'}</DialogTitle></DialogHeader>{uploadForm}</DialogContent></Dialog> : uploadForm)}
      <h3 className="text-sm font-medium">Submission and request timeline</h3>
      {data.records.map((r) => (
        <div key={r.id} className="rounded-xl border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">{r.title}</p>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">
              {r.status}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {new Date(r.createdAt).toLocaleString()} |{" "}
            {r.kind === "DOCUMENT_REQUEST"
              ? "Document requested"
              : "File submitted"}
          </p>
          {r.files.map((f) => (
            <button
              key={f.id}
              className="mt-2 block text-xs text-blue-700"
              onClick={() => setPreview({ url: f.url, name: f.fileName })}
            >
              {f.fileName}
            </button>
          ))}
          {r.events.map((e) => (
            <p key={e.id} className="mt-1 text-xs text-slate-500">
              {e.action} {e.detail.reason ? "- " + e.detail.reason : ""}
            </p>
          ))}
          {data.canReview && r.status === "PENDING" && (
            <Button
              className="mt-2"
              onClick={() => {
                setReview(r);
                setReason("");
              }}
            >
              Review submission
            </Button>
          )}
        </div>
      ))}
      <Dialog open={!!review} onOpenChange={(v) => !v && setReview(null)}>
        <DialogContent className="mx-4 max-w-lg">
          <DialogHeader>
            <DialogTitle>Review {review?.title}</DialogTitle>
          </DialogHeader>
          <label className="block text-sm">
            Review note (required when rejecting)
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
            />
          </label>
          <div className="mt-5 flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={busy || !reason.trim()}
              onClick={() => decide("REJECT")}
            >
              Reject
            </Button>
            <Button disabled={busy} onClick={() => decide("APPROVE")}>
              Approve
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!preview} onOpenChange={(v) => !v && setPreview(null)}>
        <DialogContent className="mx-4 max-w-4xl">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
          </DialogHeader>
          {preview &&
            /^(https?:\/\/|\/api\/document-workflow\/file\/|\/uploads\/)/.test(
              preview.url,
            ) && (
              <>
                <a
                  href={globalPath(preview.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-700"
                >
                  Open / download
                </a>
                {/\.pdf$/i.test(preview.name) ? (
                  <iframe
                    title="Document preview"
                    src={globalPath(preview.url)}
                    className="mt-3 h-[60vh] w-full rounded-xl border"
                  />
                ) : /\.(png|jpe?g|webp)$/i.test(preview.name) ? (
                  <img
                    alt={preview.name}
                    src={globalPath(preview.url)}
                    className="mt-3 max-h-[60vh] w-full object-contain"
                  />
                ) : (
                  <p className="mt-3 text-sm">Download this file to view it.</p>
                )}
              </>
            )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
