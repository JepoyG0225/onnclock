"use client";
import { useId, useState } from "react";
import { Info } from "lucide-react";

export function ModuleHelp({ title, description }: { title: string; description: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="absolute right-3 top-3 z-20" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-label={`About ${title}`} aria-expanded={open} aria-describedby={open ? id : undefined}
        onClick={() => setOpen(true)} onBlur={() => setOpen(false)}
        onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}
        onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setOpen(true); }}
        className="flex h-8 w-8 items-center justify-center rounded-full text-[#162d54] transition-colors hover:bg-orange-50 hover:text-[#ff5900] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0054d7]">
        <Info size={17} />
      </button>
      {open && <div id={id} role="tooltip" className="absolute right-0 top-10 w-72 max-w-[calc(100vw-3.5rem)] rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xl">
        <p className="text-sm font-semibold text-[#162d54]">{title}</p>
        <p className="mt-1 text-xs leading-5 text-slate-600">{description}</p>
      </div>}
    </div>
  );
}

