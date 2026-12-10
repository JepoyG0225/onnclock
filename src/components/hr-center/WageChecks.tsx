'use client'
import { globalPath } from '@/lib/global/paths'

import { globalFetch as fetch } from '@/lib/global/paths'

import { useEffect,useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { phToday } from '@/lib/hr-center/policy'
import { responseJson,label,php,downloadCsv } from './common'
type Row={employee:{id:string;firstName:string;lastName:string;employeeNo:string;rateType:string};daily:number|null;gap:number|null;status:string;rule:{minimumDaily:number;region:string;sector:string;orderNumber:string;sourceUrl:string}|null}
export function WageChecks(){
 const [date,setDate]=useState(phToday()),[rows,setRows]=useState<Row[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true)
 useEffect(()=>{let active=true;fetch('/api/hr-center/wage-checks?date='+date,{cache:'no-store'}).then(responseJson).then(d=>{if(active){setRows(d.rows);setError('')}}).catch(e=>{if(active){setError(e.message);setRows([])}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[date])
 return <section className="space-y-3 rounded-xl border bg-white p-4"><h2 className="font-semibold">Wage-order checks</h2><p className="text-sm text-slate-500">Compares current employee base rates against orders effective on the selected date. This does not reconstruct historical salaries. Missing or overlapping assignments require review.</p><div className="flex flex-wrap items-end gap-3"><label className="text-sm">Order applicability date<Input type="date" value={date} onChange={e=>{setLoading(true);setDate(e.target.value)}}/></label><Button variant="outline" disabled={loading||!rows.length} onClick={()=>downloadCsv('wage-checks.csv',[['Employee','Employee number','Status','Daily equivalent','Minimum daily','Difference','Order','Region','Sector'],...rows.map(r=>[r.employee.firstName+' '+r.employee.lastName,r.employee.employeeNo,r.status,r.daily,r.rule?.minimumDaily,r.gap,r.rule?.orderNumber,r.rule?.region,r.rule?.sector])])}>Export checks</Button></div>{error&&<p role="alert" className="text-red-600">{error}</p>}{loading?<p>Checking...</p>:<div className="max-h-96 overflow-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr><th className="p-2">Employee</th><th className="p-2">Daily equivalent</th><th className="p-2">Minimum</th><th className="p-2">Result</th><th className="p-2">Order</th></tr></thead><tbody>{rows.map(r=><tr key={r.employee.id} className="border-t"><td className="p-2">{r.employee.firstName} {r.employee.lastName}<p className="text-xs text-slate-500">{r.employee.employeeNo} | {r.employee.rateType}</p></td><td className="p-2">{r.daily===null?'-':php(r.daily)}</td><td className="p-2">{r.rule?php(r.rule.minimumDaily):'-'}</td><td className={'p-2 '+(r.status==='MEETS_CONFIGURED_RATE'?'text-green-700':'text-red-600')}>{label(r.status)}{r.gap!==null&&r.gap<0&&<p>{php(-r.gap)} short per day</p>}</td><td className="p-2">{r.rule?<a className="text-blue-700 underline" href={globalPath(r.rule.sourceUrl)} target="_blank" rel="noreferrer">{r.rule.orderNumber}</a>:'-'}</td></tr>)}</tbody></table></div>}</section>
}
