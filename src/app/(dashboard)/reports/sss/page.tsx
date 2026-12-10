'use client'
import { globalFetch as fetch } from '@/lib/global/paths'

import { useReportPeriod } from '@/components/reports/ReportPeriod'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AppSpinner } from '@/components/ui/AppSpinner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { peso } from '@/lib/utils'
import { KpiCard } from '@/components/ui/kpi-card'

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]

interface SSSRow {
  employeeNo: string; sssNo: string; lastName: string; firstName: string
  msc: number; employeeShare: number; employerShare: number; ec: number; total: number
}

export default function SSSReportPage() {
  const period = useReportPeriod()
  const now = new Date()
  const [month, setMonth] = useState(period?.month ?? now.getMonth() + 1)
  const [year,  setYear]  = useState(period?.year ?? now.getFullYear())
  useEffect(()=>{period?.onChange?.(month,year)},[month,year])
  const [rows,  setRows]  = useState<SSSRow[]>([])
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)

  async function loadPreview() {
    setLoading(true)
    try {
      const res = await fetch(`/api/reports/sss-r3?month=${month}&year=${year}&format=json`)
      const data = await res.json().catch(() => ({}))
      setRows(data.rows ?? [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadPreview() }, [month, year])

  async function downloadXLSX() {
    setDownloading(true)
    try {
      const res = await fetch(`/api/reports/sss-r3?month=${month}&year=${year}`)
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url
      a.download = `SSS-R3-${year}-${String(month).padStart(2,'0')}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  function downloadCSV() {
    const cell=(v:unknown)=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
    const data=[['Employee number','SSS number','Last name','First name','MSC','Employee share','Employer share','EC','Total'],...rows.map(r=>[r.employeeNo,r.sssNo,r.lastName,r.firstName,r.msc,r.employeeShare,r.employerShare,r.ec,r.total])]
    const url=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download=`SSS-R3-${year}-${month}.csv`;a.click();URL.revokeObjectURL(url)
  }
  const totalEmployee = rows.reduce((s, r) => s + r.employeeShare, 0)
  const totalEmployer = rows.reduce((s, r) => s + r.employerShare, 0)
  const totalEC       = rows.reduce((s, r) => s + r.ec, 0)
  const grandTotal    = rows.reduce((s, r) => s + r.total, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">SSS R3 — Contribution Collection List</h1>
          <p className="text-gray-500 text-sm mt-0.5">Monthly SSS contributions in SSS-prescribed format</p>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Month</label>
            <select
              value={month}
              onChange={e => setMonth(Number(e.target.value))}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Year</label>
            <select
              value={year}
              onChange={e => setYear(Number(e.target.value))}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
            >
              {Array.from({length: 7}, (_, i) => new Date().getFullYear() + 1 - i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <Button onClick={downloadXLSX} disabled={downloading || rows.length === 0} className="bg-[var(--brand-primary)] hover:bg-[var(--brand-primary)]">
            <Download className="w-4 h-4 mr-2" />
            {downloading ? 'Generating...' : 'Download XLSX'}
          </Button>
          <Button onClick={downloadCSV} disabled={downloading || rows.length === 0} variant="outline">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Download CSV
          </Button>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Employee Shares',  value: totalEmployee, color: 'text-primary' },
          { label: 'Employer Shares',  value: totalEmployer, color: 'text-green-700' },
          { label: 'EC Total',         value: totalEC,       color: 'text-yellow-700' },
          { label: 'Grand Total',      value: grandTotal,    color: 'text-red-700' },
        ].map(s => (
          <KpiCard key={s.label} label={s.label} value={peso(s.value)} icon={<FileSpreadsheet className="h-5 w-5" />} />
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            SSS R3 — {MONTHS[month - 1]} {year}
            <Badge variant="outline">{rows.length} employees</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-16"><AppSpinner size="md" /></div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No payroll data for this period</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left p-3 font-medium text-gray-600">Employee No.</th>
                    <th className="text-left p-3 font-medium text-gray-600">SSS Number</th>
                    <th className="text-left p-3 font-medium text-gray-600">Name</th>
                    <th className="text-right p-3 font-medium text-gray-600">MSC</th>
                    <th className="text-right p-3 font-medium text-gray-600">EE Share</th>
                    <th className="text-right p-3 font-medium text-gray-600">ER Share</th>
                    <th className="text-right p-3 font-medium text-gray-600">EC</th>
                    <th className="text-right p-3 font-medium text-gray-600">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-gray-600">{r.employeeNo}</td>
                      <td className="p-3 font-mono text-sm">{r.sssNo || '—'}</td>
                      <td className="p-3">{r.lastName}, {r.firstName}</td>
                      <td className="p-3 text-right">{peso(r.msc)}</td>
                      <td className="p-3 text-right text-primary">{peso(r.employeeShare)}</td>
                      <td className="p-3 text-right text-green-700">{peso(r.employerShare)}</td>
                      <td className="p-3 text-right">{peso(r.ec)}</td>
                      <td className="p-3 text-right font-medium">{peso(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t font-semibold">
                  <tr>
                    <td colSpan={4} className="p-3">TOTAL</td>
                    <td className="p-3 text-right text-primary">{peso(totalEmployee)}</td>
                    <td className="p-3 text-right text-green-700">{peso(totalEmployer)}</td>
                    <td className="p-3 text-right">{peso(totalEC)}</td>
                    <td className="p-3 text-right">{peso(grandTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Remittance Note */}
      <Card className="border-[#AAB7B7] bg-[#dce5f7]">
        <CardContent className="p-4 text-sm text-primary">
          <strong>Remittance Deadline:</strong> Last working day of the following month.
          File via My.SSS portal or SSS branch. Keep the Official Receipt for 3 years.
        </CardContent>
      </Card>
    </div>
  )
}

