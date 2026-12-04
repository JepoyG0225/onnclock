"use client"
import { useState } from 'react'
import Link from 'next/link'
import { FolderOpen, FileCheck2, ShieldCheck, LifeBuoy } from 'lucide-react'
import DocumentWorkflow from '@/components/documents/DocumentWorkflow'
import HrCenter from '@/components/hr-center/HrCenter'
const tabs = [
  { id: 'files', label: 'My files', icon: FolderOpen },
  { id: 'issued', label: 'Issued by HR', icon: FileCheck2 },
  { id: 'data', label: 'My data', icon: ShieldCheck },
] as const
export default function PortalDocumentsCenter() {
  const [tab, setTab] = useState<'files'|'issued'|'data'>('files')
  return <div className="mx-auto w-full max-w-6xl space-y-5 px-3 py-4 sm:p-6">
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-[#c2410c]">Employee services</p><h1 className="text-xl font-semibold tracking-tight text-[#162d54] sm:text-2xl">Documents &amp; personal data</h1><p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">Keep your files up to date, read documents from HR and track your information.</p></div>
      <Link href="/portal/hr-requests" title="Request a document or ask HR" aria-label="Request a document or ask HR" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-white text-[#162d54] shadow-sm"><LifeBuoy className="h-5 w-5"/></Link>
    </header>
    <div role="tablist" aria-label="Documents and personal data" className="grid grid-cols-3 gap-1 rounded-2xl border bg-white p-1.5 shadow-sm">
      {tabs.map(({id,label,icon:Icon})=><button key={id} id={'documents-tab-'+id} role="tab" aria-selected={tab===id} aria-controls={'documents-panel-'+id} onClick={()=>setTab(id)} className={'flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[11px] font-medium transition-colors sm:text-sm '+(tab===id?'bg-[#ff5900] text-white shadow-sm':'text-[#162d54] hover:bg-orange-50')}><Icon className="h-4 w-4 shrink-0" aria-hidden="true"/><span>{label}</span></button>)}
    </div>
    <div role="tabpanel" id={'documents-panel-'+tab} aria-labelledby={'documents-tab-'+tab} className="min-w-0">
      {tab==='files'?<DocumentWorkflow portal/>:<div className="rounded-2xl border bg-white p-4 sm:p-6"><HrCenter key={tab} portal embedded portalKind={tab==='issued'?'DOCUMENT':'PROFILE_CHANGE'}/></div>}
    </div>
  </div>
}
