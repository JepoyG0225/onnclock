"use client"
import { globalFetch as fetch } from '@/lib/global/paths'

import {useEffect,useState} from 'react'
import {RequestStatusTabs} from './RequestStatusTabs'
import {AppSpinner} from '@/components/ui/AppSpinner'
type Request={id:string;date:string;startTime:string;endTime:string;hours:string|number;status:string;reason:string}
export function PortalOvertimeRequests(){
 const [status,setStatus]=useState(''),[page,setPage]=useState(1),[rows,setRows]=useState<Request[]>([]),[total,setTotal]=useState(0),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let active=true;setLoading(true);setError('');fetch('/api/overtime-requests?own=true&limit=20&page='+page+'&status='+status).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to load overtime requests');return d}).then(d=>{if(active){setRows(d.requests);setTotal(d.total)}}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[page,status]);
 return <div className="space-y-4"><RequestStatusTabs value={status} onChange={v=>{setStatus(v);setPage(1)}}/><p className="text-xs text-slate-500">Track overtime requests generated from your attendance and their approval status.</p>{loading?<AppSpinner/>:error?<p role="alert" className="text-sm text-red-700">{error}</p>:!rows.length?<p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">No overtime requests match this status.</p>:rows.map(r=><article key={r.id} className="space-y-2 rounded-xl border bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><strong className="text-sm">{r.date.slice(0,10)}</strong><span data-status={r.status} className="rounded-full px-2 py-1 text-xs">{r.status}</span></div><p className="text-sm">{r.startTime} to {r.endTime} / {Number(r.hours).toFixed(2)} hours</p><p className="break-words text-xs text-slate-500">{r.reason.replace('[AUTO_OT] ','')}</p></article>)}<div className="flex items-center justify-between text-xs"><span>{total} requests</span><div className="flex gap-3"><button disabled={loading||page===1} onClick={()=>setPage(p=>p-1)} className="min-h-10 disabled:opacity-40">Previous</button><button disabled={loading||page*20>=total} onClick={()=>setPage(p=>p+1)} className="min-h-10 disabled:opacity-40">Next</button></div></div></div>
}
