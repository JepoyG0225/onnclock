'use client'
import { useReportPeriod } from '@/components/reports/ReportPeriod'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { FileText, RefreshCw, Download, Printer, SlidersHorizontal, Eye } from 'lucide-react'
import { AppSpinner } from '@/components/ui/AppSpinner'
import { ActivityLocation } from './ActivityLocation'
import { Button } from '@/components/ui/button'
import { type AttendanceReport, type ReportEmployee, type ReportType, reportTypes, summarize, csvCell, isEvidenceReport, evidenceItems } from '@/lib/attendance/report-data'

const phTime = (value: string | null) => value ? new Date(value).toLocaleTimeString('en-PH', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit' }) : '—'
export default function AttendanceReports({ standalone = false }: { standalone?: boolean }) {
  const savedPeriod=useReportPeriod()
  const [month, setMonth] = useState(() => savedPeriod ? `${savedPeriod.year}-${String(savedPeriod.month).padStart(2,'0')}` : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).format(new Date()))
  useEffect(()=>{const [y,m]=month.split('-').map(Number);if(y&&m)savedPeriod?.onChange?.(m,y)},[month])
  const [period, setPeriod] = useState<'month' | 'date' | 'range'>('month')
  const [reportDate, setReportDate] = useState(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()))
  const [rangeStart, setRangeStart] = useState(reportDate), [rangeEnd, setRangeEnd] = useState(reportDate)
  const [employeeId, setEmployeeId] = useState(''), [departmentId, setDepartmentId] = useState('')
  const [type, setType] = useState<ReportType>('summary'), [employees, setEmployees] = useState<ReportEmployee[]>([]), [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [data, setData] = useState<AttendanceReport | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [printAll, setPrintAll] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [generatedQuery, setGeneratedQuery] = useState('')
  const [generatedType, setGeneratedType] = useState<ReportType>('summary')
  useEffect(() => {
    let cancelled = false
    if (standalone) {
      const query = new URLSearchParams(window.location.search), selected = query.get('type') ?? 'summary'
      const reportType = selected in reportTypes ? selected as ReportType : 'summary'
      setBusy(true); setGeneratedType(reportType)
      fetch(`/api/attendance/reports?${query}`, { cache: 'no-store' }).then(async r => { const body = await r.json(); if (!r.ok) throw new Error(body.error); if (!cancelled) setData(body) }).catch(e => { if (!cancelled) setError(e.message) }).finally(() => { if (!cancelled) setBusy(false) })
    } else {
      const current = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit' }).format(new Date())
      fetch(`/api/attendance/reports?options=1&month=${current}`, { cache: 'no-store' }).then(async r => { const body = await r.json(); if (!r.ok) throw new Error(body.error); if (!cancelled) { setEmployees(body.employees); setDepartments(body.departments) } }).catch(e => { if (!cancelled) setError(e.message) })
    }
    return () => { cancelled = true }
  }, [standalone])
  const query = () => new URLSearchParams({ ...(period === 'range' ? { from: rangeStart, to: rangeEnd } : period === 'date' ? { date: reportDate } : { month }), type, ...(employeeId ? { employeeId } : {}), ...(departmentId ? { departmentId } : {}) })
  const queryKey = query().toString()
  const valid = Boolean(period === 'range' ? rangeStart && rangeEnd && rangeEnd >= rangeStart : period === 'date' ? reportDate : month) && !(type === 'activities' && period !== 'date' && !employeeId)
  const reportReady = Boolean(data && (standalone || (valid && generatedQuery === queryKey)))
  useEffect(() => {
    if (standalone) return
    const controller = new AbortController()
    let active = true
    setData(null)
    setError('')
    if (!valid) { setBusy(false); return }
    setBusy(true)
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/attendance/reports?${queryKey}`, { cache: 'no-store', signal: controller.signal })
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || 'Unable to load report preview.')
        if (active) { setData(body); setGeneratedType(type); setGeneratedQuery(queryKey) }
      } catch (err) {
        if (active && !controller.signal.aborted) setError(err instanceof Error ? err.message : 'Unable to load report preview.')
      } finally { if (active) setBusy(false) }
    }, 300)
    return () => { active = false; controller.abort(); window.clearTimeout(timer) }
  }, [standalone, queryKey, valid, type, refresh])
  async function print() {
    setPrinting(true); setError('')
    flushSync(() => setPrintAll(true))
    try {
      await Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('#attendance-report img')).map(image => image.decode()))
      window.print()
    } catch { setError('A photo could not be loaded. Refresh the report before printing.') } finally { setPrinting(false); setPrintAll(false) }
  }
  function csv() {
    if (!data || !reportReady || busy) return
    const rows: unknown[][] = isEvidenceReport(generatedType)
      ? [['Employee number', 'Employee', 'Shift date', 'Evidence', 'Recorded at (Philippine time)', 'Activity', 'Notes', 'Photo count', 'Image links'], ...data.employees.flatMap(e => data.records.filter(r => r.employeeId === e.id).flatMap(r => evidenceItems(r, generatedType).map(item => [e.employeeNo, `${e.lastName}, ${e.firstName}`, r.date.slice(0,10), item.label, item.at ? new Date(item.at).toLocaleString('en-PH', { timeZone: 'Asia/Manila' }) : '', item.description, item.notes ?? '', item.photos.length, item.photos.map(url => new URL(url, window.location.origin).href).join(' | ')])))]
      : generatedType === 'summary'
      ? [['Employee number', 'Employee', 'Present days', 'Absent days', 'Leave days', 'Regular hours', 'Recorded OT hours', 'Late minutes', 'Undertime minutes', 'Activity logs'], ...data.employees.map(e => { const s = summarize(data.records.filter(r => r.employeeId === e.id)); return [e.employeeNo, `${e.lastName}, ${e.firstName}`, s.present, s.absent, s.leave, s.regular.toFixed(2), s.overtime.toFixed(2), s.late, s.undertime, s.activities] })]
      : generatedType === 'activities'
        ? [['Employee number', 'Employee', 'Shift date', 'Logged at (Philippine time)', 'Activity number', 'Activity', 'Notes', 'Photo attached', 'Latitude', 'Longitude', 'GPS accuracy (m)', 'Location captured at'], ...data.employees.flatMap(e => data.records.filter(r => r.employeeId === e.id).flatMap(r => r.activities.map(a => [e.employeeNo, `${e.lastName}, ${e.firstName}`, r.date.slice(0, 10), new Date(a.loggedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' }), a.dailyNumber, a.description, a.notes ?? '', (a.photoUrls?.length || a.photoUrl) ? 'Yes' : 'No', a.latitude, a.longitude, a.locationAccuracy, a.locationCapturedAt ? new Date(a.locationCapturedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' }) : ''])))]
        : [['Employee number', 'Employee', 'Shift date', 'Time in (PH)', 'Time out (PH)', 'Regular hours', 'Recorded OT hours', 'Late minutes', 'Undertime minutes', 'Absent', 'Leave', 'Activity logs'], ...data.employees.flatMap(e => filtered(data.records.filter(r => r.employeeId === e.id), generatedType).map(r => [e.employeeNo, `${e.lastName}, ${e.firstName}`, r.date.slice(0, 10), phTime(r.timeIn), phTime(r.timeOut), r.regularHours, r.overtimeHours, r.lateMinutes, r.undertimeMinutes, r.isAbsent ? 'Yes' : 'No', r.isLeave ? 'Yes' : 'No', r.activities.length]))]
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = `attendance-${generatedType}-${periodLabel(data)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className={standalone ? 'max-w-5xl mx-auto p-6' : 'space-y-5'}>
    <div className="no-print space-y-5"><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#ff5900]"><FileText className="h-5 w-5" /></div><div><h1 className="text-2xl font-semibold tracking-tight text-[#162d54]">Attendance reports</h1><p className="mt-1 text-sm text-slate-500">Explore attendance, review daily activity, and export a ready-to-share report.</p></div></div>
      {!standalone && <><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#162d54]"><SlidersHorizontal className="h-4 w-4 text-[#ff5900]" />Report filters<span className="ml-auto text-xs font-normal text-slate-400">Preview updates automatically</span></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2"><label className="min-w-0 text-xs font-medium text-slate-600">Period<select value={period} onChange={e => setPeriod(e.target.value as 'month' | 'date' | 'range')} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100"><option value="month">Monthly</option><option value="date">Specific date</option><option value="range">Date range</option></select></label>{period === 'range' ? <div className="grid grid-cols-2 gap-2"><label className="min-w-0 text-xs font-medium text-slate-600">From<input type="date" value={rangeStart} max={rangeEnd} onChange={e=>setRangeStart(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm font-normal" /></label><label className="min-w-0 text-xs font-medium text-slate-600">To<input type="date" value={rangeEnd} min={rangeStart} onChange={e=>setRangeEnd(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-2 text-sm font-normal" /></label></div> : period === 'month' ? <label className="block min-w-0 text-xs font-medium text-slate-600">Month<input type="month" value={month} onChange={e => setMonth(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100" /></label> : <label className="block min-w-0 text-xs font-medium text-slate-600">Date (Philippine time)<input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100" /></label>}</div>
          <label className="min-w-0 text-xs font-medium text-slate-600">Report<select value={type} onChange={e => setType(e.target.value as ReportType)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100">{Object.entries(reportTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
          <label className="min-w-0 text-xs font-medium text-slate-600">Employee<select value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100"><option value="">All employees</option>{employees.map(e => <option key={e.id} value={e.id}>{e.employeeNo} · {e.lastName}, {e.firstName}</option>)}</select></label>
          <label className="min-w-0 text-xs font-medium text-slate-600">Department<select value={departmentId} onChange={e => setDepartmentId(e.target.value)} className="mt-1.5 block h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal text-[#162d54] outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100"><option value="">All departments</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        </div>{type === 'activities' && period !== 'date' && !employeeId && <p className="text-sm text-amber-700">Select an employee to generate their daily activity report for this period.</p>}<div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4"><Button variant="outline" disabled={busy || !valid} onClick={() => setRefresh(v => v + 1)}><RefreshCw className="mr-2 h-4 w-4" />Refresh preview</Button><Button className="bg-[#ff5900] text-white hover:bg-[#e65000]" disabled={busy || !reportReady} onClick={() => window.open(`/attendance-report?${query()}`, '_blank', 'noopener,noreferrer')}><Printer className="mr-2 h-4 w-4" />Print / Save PDF</Button><Button variant="outline" disabled={busy || !reportReady} onClick={csv}><Download className="mr-2 h-4 w-4" />Download CSV</Button></div></div></>}
      {standalone && data && <div className="flex gap-3 mb-5">{standalone && <Button disabled={busy || printing} onClick={() => void print()}>Print / Save as PDF</Button>}<Button variant="outline" disabled={busy} onClick={csv}>Download CSV</Button></div>}
      {error && <p role="alert" className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    </div>
    <div className="min-w-0 max-w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-5 print:border-0 print:bg-white print:p-0">
      {!standalone && <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold text-[#162d54]"><Eye className="h-4 w-4 text-[#ff5900]" />Report preview <span className="ml-1 text-[10px] font-normal text-slate-400">Letter / 8.5 x 11 in</span></h2><span className="text-xs text-slate-500">{reportTypes[type]}{reportReady && data ? ` / ${periodLabel(data)}` : ''}</span></div>}
      {busy ? <div className="no-print flex min-h-64 items-center justify-center"><AppSpinner size="md" message="Preparing report preview..." /></div> : reportReady && data ? <ReportPages key={data.generatedAt} data={data} type={generatedType} printAll={printAll} /> : <div className="no-print flex min-h-56 flex-col items-center justify-center gap-3 p-4 text-center"><FileText className="h-8 w-8 text-slate-300" /><p className="text-sm text-slate-500">{error ? 'Unable to load the preview. Refresh to try again.' : !valid ? 'Complete the report filters above to see your preview.' : 'Preparing your report preview...'}</p></div>}
    </div>
    <style>{`.letter-report { width:8.5in; min-height:11in; padding:0.5in; margin:0 auto; background:white; color:#162d54; box-sizing:border-box; box-shadow:0 2px 12px #162d5412; } .report-scroll { overflow-x:auto; } @media print { .report-scroll { overflow:visible !important; } } @media print { @page { size: Letter; margin: 0.5in; } .no-print { display:none !important; } .report-page { width:100% !important; min-height:0 !important; margin:0 !important; break-before:page; border:0 !important; padding:0 !important; box-shadow:none !important; } .report-page:first-child { break-before:auto; } .employee-report + .employee-report > .report-page:first-child { break-before:page; } .activity-entry { break-inside:avoid; } thead { display:table-header-group; } tr { break-inside:avoid; } }`}</style>
  </div>
}
function filtered(records: AttendanceReport['records'], type: ReportType) {
  return records.filter(r => type === 'exceptions' ? r.lateMinutes > 0 || r.undertimeMinutes > 0 : type === 'absence' ? r.isAbsent || r.isLeave : type === 'overtime' ? r.overtimeHours > 0 : true)
}
export function ReportPages({ data, type, printAll = false }: { data: AttendanceReport; type: ReportType; printAll?: boolean }) {
  if (isEvidenceReport(type)) return <EvidenceReport data={data} type={type} printAll={printAll} />
  if (type === 'daily' && data.employees.length > 0) return <div id="attendance-report" className="report-scroll space-y-5">{data.employees.map(employee => <ConsolidatedReport key={employee.id} data={{...data, employees:[employee], records:data.records.filter(record => record.employeeId === employee.id)}} type={type} employeePage />)}</div>
  if (type !== 'activities') return <ConsolidatedReport data={data} type={type} />
  return <div id="attendance-report" className="report-scroll space-y-5">{data.employees.length === 0 && <p>No employees match these filters.</p>}{data.employees.map(employee => {
    const records = data.records.filter(r => r.employeeId === employee.id), summary = summarize(records)
    const header = <header className="border-b border-slate-100 pb-4 mb-4"><h2 className="font-semibold text-base text-[#162d54]">{data.companyName} · {reportTypes[type]}</h2><p>{employee.lastName}, {employee.firstName} · {employee.employeeNo} · {employee.department?.name ?? 'No department'}</p><p className="text-xs text-gray-500">{data.rangeStart ? 'Date range' : data.reportDate ? 'Date' : 'Month'}: {periodLabel(data)} · Philippine time · Generated {new Date(data.generatedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' })}</p></header>
    const activityRecords = records.filter(record => record.activities.length > 0)
    const activityDay = (loggedAt: string) => new Date(new Date(loggedAt).getTime()+480*60000).toISOString().slice(0,10)
    const activityDays = [...new Set(activityRecords.flatMap(record => data.rangeStart ? record.activities.map(a=>activityDay(a.loggedAt)) : [data.reportDate ?? record.date.slice(0,10)]))].sort()
    if (type === 'activities' && !activityDays.length) return <p key={employee.id} role="status" className="no-print text-sm text-gray-500">No activity logs for {employee.firstName} {employee.lastName} in {periodLabel(data)}.</p>
    if (type === 'activities') return activityDays.map((day, index) => {
      const shifts = data.rangeStart ? activityRecords.map(r=>({...r,activities:r.activities.filter(a=>activityDay(a.loggedAt)===day)})).filter(r=>r.activities.length) : activityRecords.filter(r => data.reportDate || r.date.slice(0, 10) === day)
      return <section key={`${employee.id}-${day}`} className="report-page letter-report">{header}<h3 className="font-semibold mb-3">Daily activities — {day}</h3><p className="mb-4 rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm font-semibold">Total activity logs for this day: {shifts.reduce((total,shift)=>total+shift.activities.length,0)} ? Total in report period: {summary.activities}</p>
        {shifts.map(shift => <div key={shift.id} className="mb-4">
          <p className="text-sm mb-3">Shift: {phTime(shift.timeIn)} – {phTime(shift.timeOut)} · Regular hours: {shift.regularHours.toFixed(2)} ? Activity logs: {shift.activities.length}</p>
          {shift.activities.map(activity => <article key={activity.id} className="activity-entry border rounded-lg p-3 mb-3"><p className="font-semibold mb-1">Activity #{activity.dailyNumber}</p><p className="text-xs text-gray-500">{new Date(activity.loggedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' })}</p><p className="whitespace-pre-wrap break-words mt-1">{activity.description}</p>{activity.notes && <p className="whitespace-pre-wrap break-words mt-2 text-sm"><strong>Notes: </strong>{activity.notes}</p>}
            <ActivityLocation activity={activity} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {(activity.photoUrls ?? (activity.photoUrl ? [activity.photoUrl] : [])).map((url,index) => <img key={url} src={url} alt={`Employee activity photo ${index+1}`} className="mt-3 max-h-64 max-w-full object-contain" />)}
          </article>)}
        </div>)}<footer className="text-xs text-gray-500 mt-4">Activity day {index + 1} of {activityDays.length} · {data.reportDate ? 'Activities logged on the selected Philippine calendar date, including overnight shifts.' : 'Activities belong to the shift date, including overnight shifts.'}</footer></section>
    })
    return <section key={employee.id} className="report-page letter-report">{header}
      {type === 'summary' ? <dl className="grid grid-cols-2 gap-3 text-sm">{Object.entries({ 'Days with clock-in': summary.present, 'Absent days': summary.absent, 'Leave days': summary.leave, 'Regular hours': summary.regular.toFixed(2), 'Recorded OT hours': summary.overtime.toFixed(2), 'Late minutes': summary.late, 'Undertime minutes': summary.undertime, 'Activity logs': summary.activities }).map(([label, value]) => <div key={label}><dt className="text-gray-500">{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
        : <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="border-b text-left">{['Date', 'In', 'Out', 'Regular h', 'Recorded OT h', 'Late min', 'UT min', 'Activity logs', 'Status'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{filtered(records, type).map(r => <tr key={r.id} className="border-b"><td className="p-2">{r.date.slice(0, 10)}</td><td>{phTime(r.timeIn)}</td><td>{phTime(r.timeOut)}</td><td>{r.regularHours.toFixed(2)}</td><td>{r.overtimeHours.toFixed(2)}</td><td>{r.lateMinutes}</td><td>{r.undertimeMinutes}</td><td>{r.activities.length}</td><td>{r.isAbsent && r.isLeave ? 'Half-day leave / absent' : r.isAbsent ? (r.derived ? 'Absent (no clock-in)' : 'Absent') : r.isLeave ? 'Leave' : r.timeIn ? (r.timeOut ? 'Present' : 'Open shift') : r.isRestDay ? 'Rest day' : r.isHoliday ? 'Holiday' : 'No punch'}</td></tr>)}</tbody></table>{!filtered(records, type).length && <p className="text-sm py-4">No matching attendance records.</p>}</div>}
      <p className="text-xs text-gray-500 mt-5">Includes saved timesheets and missed scheduled workdays before today after the shift has ended. Approved leave is counted separately; pending leave does not excuse an absence. Rest days, holidays, and days outside employment are excluded from inferred absences. Employees without DTR tracking or a known schedule are not assigned inferred absences. Fixed schedules reflect current settings. Recorded overtime is not a payroll approval.</p>
    </section>
  })}</div>
}

function ConsolidatedReport({ data, type, employeePage = false }: { data: AttendanceReport; type: ReportType; employeePage?: boolean }) {
  const summary = type === 'summary'
  const totals = { present: 0, absent: 0, leave: 0, regular: 0, overtime: 0, late: 0, undertime: 0, activities: 0 }
  const rows: React.ReactNode[][] = []
  for (const employee of data.employees) {
    const records = data.records.filter(r => r.employeeId === employee.id)
    const employeeCell = <div><p className="font-medium">{employee.lastName}, {employee.firstName}</p><p className="text-[9px] text-slate-500">{employee.employeeNo} / {employee.department?.name ?? 'No department'}</p></div>
    if (summary) {
      const values = summarize(records)
      for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key] += values[key]
      rows.push([employeeCell, values.present, values.absent, values.leave, values.regular.toFixed(2), values.overtime.toFixed(2), values.late, values.undertime, values.activities])
    } else {
      for (const record of filtered(records, type)) {
        const status = record.isAbsent && record.isLeave ? 'Half-day leave / absent' : record.isAbsent ? 'Absent' : record.isLeave ? 'Leave' : record.timeIn ? (record.timeOut ? 'Present' : 'Open shift') : record.isRestDay ? 'Rest day' : record.isHoliday ? 'Holiday' : 'No punch'
        rows.push([employeeCell, record.date.slice(0, 10), <div>{phTime(record.timeIn)}<br />{phTime(record.timeOut)}</div>, record.regularHours.toFixed(2), record.overtimeHours.toFixed(2), record.lateMinutes, record.undertimeMinutes, record.activities.length, status])
      }
    }
  }
  const headings = summary ? ['Employee', 'Present days', 'Absent days', 'Leave days', 'Regular hrs', 'Recorded OT hrs', 'Late min', 'UT min', 'Logs'] : ['Employee', 'Shift date', 'In / Out', 'Regular hrs', 'Recorded OT hrs', 'Late min', 'UT min', 'Logs', 'Status']
  const perPage = summary ? 20 : 18
  const pages = Array.from({ length: Math.max(1, Math.ceil(rows.length / perPage)) }, (_, index) => rows.slice(index * perPage, (index + 1) * perPage))
  return <div id={employeePage ? undefined : "attendance-report"} className={employeePage ? "employee-report space-y-5" : "report-scroll space-y-5"}>
    {pages.map((page, pageIndex) => <section key={pageIndex} className="report-page letter-report flex flex-col">
      <div className="mb-5 border-b-2 border-[#162d54] pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{data.companyName}</p>
        <h2 className="mt-1 text-xl font-semibold">{reportTypes[type]}</h2>
        {employeePage && <p className="mt-2 text-sm font-semibold">{data.employees[0].lastName}, {data.employees[0].firstName} / {data.employees[0].employeeNo}</p>}
        <div className="mt-2 flex justify-between gap-4 text-[10px] text-slate-500"><p>Period: {periodLabel(data)} / Philippine time</p><p>{data.employees.length} employees</p></div>
        <p className="mt-1 text-[9px] text-slate-400">Generated {new Date(data.generatedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' })}</p>
      </div>
      <table className="w-full table-fixed border-collapse text-[10px] leading-snug">
        <colgroup><col style={{ width: summary ? '28%' : '24%' }} />{headings.slice(1).map((_, i) => <col key={i} />)}</colgroup>
        <thead><tr className="border-y border-slate-300 bg-slate-100">{headings.map((heading, index) => <th key={heading} className={`px-1.5 py-2 font-semibold ${index === 0 ? 'text-left' : 'text-right'}`}>{heading}</th>)}</tr></thead>
        <tbody>{page.map((row, rowIndex) => <tr key={rowIndex} className="border-b border-slate-100 align-top">{row.map((cell, column) => <td key={column} className={`break-words px-1.5 py-2 tabular-nums ${column === 0 ? 'text-left' : 'text-right'}`}>{cell}</td>)}</tr>)}</tbody>
        {summary && pageIndex === pages.length - 1 && rows.length > 0 && <tfoot><tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold">{['Total', totals.present, totals.absent, totals.leave, totals.regular.toFixed(2), totals.overtime.toFixed(2), totals.late, totals.undertime, totals.activities].map((value, index) => <td key={index} className={`px-1.5 py-2 ${index === 0 ? 'text-left' : 'text-right'}`}>{value}</td>)}</tr></tfoot>}
      </table>
      {!rows.length && <p className="py-8 text-center text-sm text-slate-500">No attendance records match these filters.</p>}
      {pageIndex === pages.length - 1 && <p className="mt-5 text-[9px] leading-relaxed text-slate-500">Includes saved timesheets and inferred absences for eligible scheduled workdays after the shift has ended. Approved leave is counted separately. Rest days, holidays, days outside employment, and employees without DTR tracking or a known schedule are excluded from inferred absences. Fixed schedules reflect current settings. Recorded overtime is not a payroll approval.</p>}
      <div className="mt-auto flex justify-between border-t border-slate-200 pt-3 text-[9px] text-slate-400"><span>Attendance report / {periodLabel(data)}</span><span>Page {pageIndex + 1} of {pages.length}</span></div>
    </section>)}
  </div>
}

function periodLabel(data:AttendanceReport) { return data.rangeStart && data.rangeEnd ? `${data.rangeStart} to ${data.rangeEnd}` : data.reportDate ?? data.month }

export function EvidenceReport({ data, type, printAll = false }: { data: AttendanceReport; type: ReportType; printAll?: boolean }) {
  const [page, setPage] = useState(0)
  const pageSize = 20
  const entries = data.employees.flatMap(employee => data.records.filter(r => r.employeeId === employee.id).flatMap(record => evidenceItems(record, type).map(item => ({ employee, record, item }))))
  const parts = entries.flatMap(entry => Array.from({ length: Math.max(1, Math.ceil(entry.item.photos.length / 2)) }, (_, part) => ({ ...entry, part, photos: entry.item.photos.slice(part * 2, part * 2 + 2) })))
  const pages: (typeof parts)[] = []
  const dailySelfies = new Map<string, typeof parts>()
  for (const part of parts) {
    if (type === 'selfies') {
      const key = part.employee.id + ':' + part.record.date.slice(0,10)
      let day = dailySelfies.get(key)
      if (!day) {
        day = []
        dailySelfies.set(key, day)
        pages.push(day)
      }
      day.push(part)
      continue
    }
    const previous = pages[pages.length - 1]
    // Keep two chronological screen captures together, without mixing employees.
    if (part.item.label === 'Screen capture' && previous?.length === 1 && previous[0].item.label === 'Screen capture' && previous[0].employee.id === part.employee.id) previous.push(part)
    else pages.push([part])
  }
  for (const day of dailySelfies.values()) {
    day.sort((a,b) => (a.item.at ?? '9999').localeCompare(b.item.at ?? '9999'))
  }
  const pageCount = Math.max(1, Math.ceil(pages.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const offset = printAll ? 0 : currentPage * pageSize
  const visiblePages = printAll ? pages : pages.slice(offset, offset + pageSize)
  return <div id="attendance-report" className="report-scroll space-y-5">
    {!printAll && pages.length > 0 && <div className="no-print sticky left-0 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3 text-sm">
      <span>Report pages {offset + 1}-{Math.min(offset + pageSize, pages.length)} of {pages.length} / {entries.length} entries</span>
      <div className="flex items-center gap-2"><Button variant="outline" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</Button>
        <label className="flex items-center gap-2">Page<input aria-label="Evidence preview page" type="number" min={1} max={pageCount} className="h-9 w-20 rounded-lg border px-2" value={currentPage + 1} onChange={e => setPage(Math.max(0, Math.min(pageCount - 1, Number(e.target.value || 1) - 1)))} />of {pageCount}</label>
        <Button variant="outline" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>Next</Button></div>
      <p className="w-full text-xs text-slate-500">Preview loads 20 report pages at a time. Print / Save PDF and Download CSV include the full selected period.</p>
    </div>}
    {!pages.length && <section className="report-page letter-report"><h2 className="text-xl font-semibold">{reportTypes[type]}</h2><p className="mt-4 text-sm">No matching activity logs or images for this period.</p></section>}
    {visiblePages.map((group, index) => <section key={group[0].item.id + ':' + group[0].part} className="report-page letter-report flex flex-col">
      <header className="border-b-2 border-[#162d54] pb-3 mb-4">
        <p className="text-xs text-slate-500">{data.companyName}</p><h2 className="text-xl font-semibold mt-1">{reportTypes[type]}</h2>
        <p className="text-sm mt-2">{group[0].employee.lastName}, {group[0].employee.firstName} / {group[0].employee.employeeNo}</p>
        <p className="text-xs text-slate-500 mt-1">Period: {periodLabel(data)} / {entries.length} entries</p>
      </header>
      <div className={type === 'selfies' ? 'grid grid-cols-2 gap-x-4' : 'contents'}>
      {group.map(({record, item, photos, part}) => <div key={item.id + ':' + part} className="mb-3"><div className="border-l-4 border-[#ff5900] pl-3 mb-2"><h3 className="font-semibold">{item.label}{part > 0 ? ' (continued)' : ''}</h3>
        <p className="text-xs mt-1">Shift date: {record.date.slice(0,10)} / {phTime(record.timeIn)} - {phTime(record.timeOut)}</p>
        <p className="text-xs text-slate-500 mt-1">{item.at ? new Date(item.at).toLocaleString('en-PH', {timeZone:'Asia/Manila'}) + ' / Philippine time' : 'Capture time unavailable'}</p>
      </div>
      {part === 0 && <>{item.description && <p className="whitespace-pre-wrap break-words text-sm mb-3">{item.description}</p>}{item.notes && <p className="whitespace-pre-wrap break-words text-sm mb-3"><strong>Notes: </strong>{item.notes}</p>}{item.activity && <ActivityLocation activity={item.activity} />}</>}
      <div className="space-y-3 my-3">{photos.map((url, i) => <figure key={url} className="activity-entry rounded-lg border border-slate-200 p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={item.label + ' photo ' + (part * 2 + i + 1)} className="w-full object-contain" style={{height:type === 'selfies' ? Math.max(0.65, 8 / Math.ceil(group.length / 2) - 1.45) + 'in' : group.length === 2 ? '2.6in' : '2.7in'}} />
        <figcaption className="text-[10px] text-slate-500 mt-1">{item.label} / Image {part * 2 + i + 1} of {item.photos.length}</figcaption>
      </figure>)}</div>
      </div>)}
      </div>
      <footer className="mt-auto border-t pt-3 text-[10px] text-slate-500 flex justify-between"><span>{entries.length} entries in report / {periodLabel(data)}</span><span>Page {offset + index + 1} of {pages.length}</span></footer>
    </section>)}
  </div>
}
