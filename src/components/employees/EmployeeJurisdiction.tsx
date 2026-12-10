'use client'
import { globalFetch as fetch } from '@/lib/global/paths'


import { useEffect, useState } from 'react'
import { Globe2, Loader2 } from 'lucide-react'
import { usePermissions } from '@/components/auth/PermissionsProvider'
import { COUNTRIES, US_STATES } from '@/lib/international/region'
import { jurisdictionSchema, type JurisdictionInput, type JurisdictionRecord } from '@/lib/global/jurisdiction'

const initial: JurisdictionInput = { country: 'US', workState: '', residenceCountry: 'US', residenceState: '', workLocality: '', residenceLocality: '', timezone: 'America/New_York', effectiveFrom: '', reason: '' }
export function EmployeeJurisdiction({ employeeId }: { employeeId: string }) {
  const permissions = usePermissions()
  const [records, setRecords] = useState<JurisdictionRecord[]>([])
  const [form, setForm] = useState(initial)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const canRead = permissions.includes('employees:read')
  const canWrite = permissions.includes('employees:write')
  async function load() {
    const response = await fetch(`/api/employees/${employeeId}/jurisdiction`)
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Unable to load work locations.')
    setRecords(data.records)
  }
  useEffect(() => {
    if (!canRead) { setLoading(false); return }
    setLoading(true)
    load().catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [employeeId, canRead]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!canRead) return null
  const update = (key: keyof JurisdictionInput, value: string) => setForm(previous => ({ ...previous, [key]: value }))
  async function save(event: React.FormEvent) {
    event.preventDefault()
    const parsed = jurisdictionSchema.safeParse(form)
    if (!parsed.success) { setError(parsed.error.issues[0].message); return }
    setSaving(true); setError('')
    try {
      const response = await fetch(`/api/employees/${employeeId}/jurisdiction`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to save work location.')
      setOpen(false); setForm(initial); await load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save.') }
    finally { setSaving(false) }
  }
  const field = 'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm'
  return <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="flex items-center gap-2 font-semibold text-[#162d54]"><Globe2 className="h-5 w-5 text-[#ff5900]" />Work & residence locations</h2><p className="mt-1 text-sm text-slate-500">Keep dated location records for country, state and local payroll review.</p></div>
      {canWrite && <button type="button" className="rounded-xl bg-[#ff5900] px-4 py-2 text-sm font-semibold text-white" onClick={() => { setOpen(!open); setError('') }}>{open ? 'Close form' : 'Add location record'}</button>}
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    {loading ? <Loader2 aria-label="Loading locations" className="mx-auto my-6 h-6 w-6 animate-spin text-[#ff5900]" /> : <div className="mt-4 space-y-2">
      {!records.length && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No location history yet. Add the employee’s actual work and residence locations before payroll setup.</p>}
      {records.map(row => <article key={row.id} className="rounded-xl border border-slate-100 p-4 text-sm"><div className="flex flex-wrap justify-between gap-2"><strong>Work: {row.country}{row.workState && ` / ${row.workState}`}{row.workLocality && ` / ${row.workLocality}`}</strong><span>Effective {row.effectiveFrom}</span></div><p className="mt-1 text-slate-500">Residence: {row.residenceCountry}{row.residenceState && ` / ${row.residenceState}`}{row.residenceLocality && ` / ${row.residenceLocality}`} · {row.timezone}</p><p className="mt-2 text-slate-600">{row.reason}</p></article>)}
    </div>}
    {open && canWrite && <form onSubmit={save} className="mt-5 border-t border-slate-100 pt-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {(['work', 'residence'] as const).map(kind => {
          const countryKey = kind === 'work' ? 'country' : 'residenceCountry'
          const stateKey = kind === 'work' ? 'workState' : 'residenceState'
          const localityKey = kind === 'work' ? 'workLocality' : 'residenceLocality'
          return <fieldset key={kind} className="space-y-3 rounded-xl bg-slate-50 p-4"><legend className="text-sm font-semibold capitalize">{kind} location</legend>
            <label className="block text-sm">Country<select className={field} value={form[countryKey]} onChange={e => setForm(previous => ({ ...previous, [countryKey]: e.target.value as keyof typeof COUNTRIES, [stateKey]: '', ...(kind === 'work' ? { timezone: COUNTRIES[e.target.value as keyof typeof COUNTRIES].timezone } : {}) }))}>{Object.entries(COUNTRIES).map(([code, region]) => <option key={code} value={code}>{region.name}</option>)}</select></label>
            {form[countryKey] === 'US' && <label className="block text-sm">State<select required className={field} value={form[stateKey]} onChange={e => update(stateKey, e.target.value)}><option value="">Select state</option>{US_STATES.map(state => <option key={state}>{state}</option>)}</select></label>}
            <label className="block text-sm">City / local jurisdiction<input className={field} maxLength={120} value={form[localityKey]} onChange={e => update(localityKey, e.target.value)} /></label>
          </fieldset>
        })}
        <label className="text-sm">Effective date<input required type="date" className={field} value={form.effectiveFrom} onChange={e => update('effectiveFrom', e.target.value)} /></label>
        <label className="text-sm">IANA time zone<input required className={field} placeholder="America/New_York" value={form.timezone} onChange={e => update('timezone', e.target.value)} /></label>
        <label className="text-sm sm:col-span-2">Reason for this record<textarea required minLength={3} maxLength={500} className={field} value={form.reason} onChange={e => update('reason', e.target.value)} /></label>
      </div>
      <p className="mt-3 text-xs text-slate-500">This preserves history. It does not change existing schedules or activate statutory payroll calculations.</p>
      <div className="mt-4 flex justify-end"><button disabled={saving} className="rounded-xl bg-[#ff5900] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save location record'}</button></div>
    </form>}
  </section>
}
