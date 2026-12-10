'use client'
import { globalPath } from '@/lib/global/paths'

import { globalFetch as fetch } from '@/lib/global/paths'


import { useEffect, useState } from 'react'
import { Plus, Trash2, Save, ExternalLink, Calculator } from 'lucide-react'
import { toast } from 'sonner'
import { SettingsTabs } from '@/components/settings/SettingsTabs'
import { AppSpinner } from '@/components/ui/AppSpinner'
import { usePermissions } from '@/components/auth/PermissionsProvider'
import { US_STATES } from '@/lib/international/region'
import { deductionConfigSchema, deductionTips, previewDeductions, type DeductionConfig, type DeductionRule } from '@/lib/global/deductions'

const field = 'mt-1 min-w-0 max-w-full w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#162d54]'
export default function GlobalDeductionsPage() {
  const canEdit = usePermissions().includes('settings:write')
  const [config, setConfig] = useState<DeductionConfig>({ version: 0, rules: [] })
  const [country, setCountry] = useState('US'), [state, setState] = useState(''), [currency, setCurrency] = useState('USD')
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(''), [dirty, setDirty] = useState(false)
  const [gross, setGross] = useState('3000'), [basic, setBasic] = useState('3000')
  const [amounts, setAmounts] = useState<Record<string, number>>({}), [bases, setBases] = useState<Record<string, number>>({})
  useEffect(() => { fetch('/api/settings/global-deductions').then(async r => { const d = await r.json(); if (!r.ok) throw Error(d.error); setConfig(d.config); setCountry(d.profile?.country ?? 'US'); setState(d.profile?.country === 'US' ? d.profile?.subdivision ?? '' : ''); setCurrency(d.currency || 'USD') }).catch(e => setError(e.message)).finally(() => setLoading(false)) }, [])
  const update = (id: string, value: Partial<DeductionRule>) => { setConfig(c => ({ ...c, rules: c.rules.map(r => r.id === id ? { ...r, ...value } : r) })); setDirty(true) }
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n)
  async function save() {
    const valid = deductionConfigSchema.safeParse(config)
    if (!valid.success) { toast.error(valid.error.issues[0].message); return }
    setSaving(true)
    try { const r = await fetch('/api/settings/global-deductions', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valid.data) }); const d = await r.json(); if (!r.ok) throw Error(d.error); setConfig(d.config); setDirty(false); toast.success('Deduction rules saved') } catch (e) { toast.error(e instanceof Error ? e.message : 'Unable to save') } finally { setSaving(false) }
  }
  let preview: ReturnType<typeof previewDeductions> | null = null
  try { if (gross !== '' && basic !== '') preview = previewDeductions({ rules: config.rules, gross: Number(gross), basic: Number(basic), state, reviewedAmounts: amounts, reviewedBases: bases }) } catch {}
  if (loading) return <AppSpinner />
  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-white p-6 text-red-700">{error}</div>
  return <div className="space-y-6">
    <SettingsTabs />
    <header className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-l-4 border-l-[#ff5900] bg-white p-6">
      <div><p className="text-xs uppercase tracking-wider text-orange-700">OnClock Global / Payroll configuration</p><h1 className="mt-2 text-2xl font-semibold text-[#162d54]">Company deductions</h1><p className="mt-2 max-w-2xl text-sm text-slate-600">Define your own per-pay-period rules. Keep employee deductions and employer costs separate. Values are in {currency}.</p></div>
      {canEdit && <button onClick={save} disabled={saving || !dirty} className="inline-flex items-center gap-2 rounded-xl bg-[#ff5900] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"><Save size={16}/>{saving ? 'Saving...' : 'Save rules'}</button>}
    </header>
    <p className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-[#162d54]">These rules are saved as payroll configuration. The preview below does not create a payroll run. Global payroll posting is still being prepared; no Philippine mandatory deductions are applied here.</p>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
      <section className="min-w-0 space-y-4"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Deduction rules <span className="text-slate-400">({config.rules.length})</span></h2>{canEdit && <button disabled={saving || config.rules.length >= 100} className="inline-flex items-center gap-2 rounded-lg bg-[#162d54] px-4 py-2 text-sm text-white disabled:opacity-40" onClick={() => { setConfig(c => ({ ...c, rules: [...c.rules, { id: crypto.randomUUID(), name: '', method: 'REVIEWED', value: 0, basis: 'REVIEWED_BASE', payer: 'EMPLOYEE', state: '', active: true, notes: '' }] })); setDirty(true) }}><Plus size={16}/>Add rule</button>}</div>
      {!config.rules.length && <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-slate-500">No deductions configured. Add only the items your company needs.</div>}
      {config.rules.map((rule, index) => <fieldset disabled={!canEdit || saving} className="min-w-0 rounded-2xl border bg-white p-5 disabled:opacity-80" key={rule.id}>
        <div className="mb-4 flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-orange-700">Rule {index + 1}</span><div className="flex items-center gap-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={rule.active} onChange={e => update(rule.id, { active: e.target.checked })}/>Enabled</label>{canEdit && <button type="button" aria-label={`Remove ${rule.name || 'rule ' + (index + 1)}`} onClick={() => { setConfig(c => ({ ...c, rules: c.rules.filter(r => r.id !== rule.id) })); setDirty(true) }} className="rounded-lg p-2 text-red-700"><Trash2 size={16}/></button>}</div></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="min-w-0 text-sm">Name<input className={field} maxLength={100} value={rule.name} placeholder="e.g. Employee pension" onChange={e => update(rule.id, { name: e.target.value })}/></label>
          <label className="min-w-0 text-sm">Paid by<select className={field} value={rule.payer} onChange={e => update(rule.id, { payer: e.target.value as DeductionRule['payer'] })}><option value="EMPLOYEE">Employee — reduces net pay</option><option value="EMPLOYER">Employer — company cost only</option></select></label>
          <label className="min-w-0 text-sm">Calculation<select className={field} value={rule.method} onChange={e => update(rule.id, { method: e.target.value as DeductionRule['method'], value: 0 })}><option value="REVIEWED">Reviewed amount for each payroll</option><option value="FIXED">Fixed amount each payroll</option><option value="PERCENT">Percentage each payroll</option></select></label>
          {rule.method !== 'REVIEWED' && <label className="min-w-0 text-sm">{rule.method === 'PERCENT' ? 'Rate (%)' : `Amount (${currency})`}<input type="number" min={0} max={rule.method === 'PERCENT' ? 100 : 1000000} step={rule.method === 'PERCENT' ? '.0001' : '.01'} className={field} value={rule.value} onChange={e => update(rule.id, { value: Number(e.target.value) })}/></label>}
          {rule.method === 'PERCENT' && <label className="min-w-0 text-sm">Apply percentage to<select className={field} value={rule.basis} onChange={e => update(rule.id, { basis: e.target.value as DeductionRule['basis'] })}><option value="REVIEWED_BASE">Reviewed contribution / taxable base</option><option value="GROSS">Gross earnings</option><option value="BASIC">Basic earnings</option></select></label>}
          {country === 'US' && <label className="min-w-0 text-sm">Employee work state<select className={field} value={rule.state} onChange={e => update(rule.id, { state: e.target.value })}><option value="">All states</option>{US_STATES.map(s => <option key={s}>{s}</option>)}</select></label>}
          <label className="text-sm sm:col-span-2">Internal instructions<textarea className={field} rows={2} maxLength={1000} value={rule.notes} placeholder="Document the source, employee election, caps or review required." onChange={e => update(rule.id, { notes: e.target.value })}/></label>
        </div><p className="mt-3 text-xs text-slate-500">Fixed and percentage rules do not automatically handle annual wage caps, tax brackets, employee elections, or pretax interactions. Use a reviewed amount for those calculations.</p>
      </fieldset>)}
      </section>
      <aside className="space-y-5">
        <section className="rounded-2xl border bg-white p-5"><h2 className="font-semibold">Location tips</h2>{country === 'US' && <label className="mt-3 block text-sm">State to review<select className={field} value={state} onChange={e => setState(e.target.value)}><option value="">Choose state</option>{US_STATES.map(s => <option key={s}>{s}</option>)}</select></label>}<p className="mt-3 text-xs text-slate-500">Suggestions only. Check each employee's work and residence locations and applicable local rules. Sources reviewed December 9, 2026.</p>{deductionTips(country, state).map(t => <article key={t.title} className="mt-4 border-t pt-4"><h3 className="text-sm font-semibold">{t.title}</h3><p className="mt-2 text-xs leading-6 text-slate-600">{t.text}</p><a className="mt-2 inline-flex items-center gap-2 text-xs text-[#0054d7] underline" href={globalPath(t.url)} target="_blank" rel="noopener noreferrer">Official guidance<ExternalLink size={12}/></a></article>)}</section>
        <section className="rounded-2xl border bg-white p-5"><h2 className="flex items-center gap-2 font-semibold"><Calculator size={18} className="text-orange-600"/>Test the calculation</h2><p className="mt-2 text-xs text-slate-500">One employee, one pay period. Uses the selected state and your current unsaved rules. Nothing is posted.</p><div className="mt-4 grid grid-cols-2 gap-3"><label className="min-w-0 text-sm">Gross pay<input className={field} type="number" min="0" step=".01" value={gross} onChange={e => setGross(e.target.value)}/></label><label className="min-w-0 text-sm">Basic pay<input className={field} type="number" min="0" step=".01" value={basic} onChange={e => setBasic(e.target.value)}/></label></div>
          {config.rules.filter(r => r.active && (!r.state || r.state === state) && (r.method === 'REVIEWED' || r.method === 'PERCENT' && r.basis === 'REVIEWED_BASE')).map(r => <label key={r.id} className="mt-3 block text-sm">{r.name || 'Unnamed rule'} — {r.method === 'REVIEWED' ? 'reviewed amount' : 'reviewed base'}<input className={field} type="number" min="0" step=".01" placeholder="Required; enter 0 if none" value={(r.method === 'REVIEWED' ? amounts : bases)[r.id] ?? ''} onChange={e => { const setter = r.method === 'REVIEWED' ? setAmounts : setBases; setter(old => { const next = { ...old }; if (e.target.value === '') delete next[r.id]; else next[r.id] = Number(e.target.value); return next }) }}/></label>)}
          {!preview ? <p className="mt-4 text-sm text-amber-800">Complete valid rule names and amounts. Basic pay must not exceed gross pay.</p> : <div className="mt-4 space-y-3 text-sm">{preview.lines.map(l => <div key={l.id} className="flex justify-between gap-3 border-b pb-2"><span>{l.name}<small className="block text-slate-400">{l.payer === 'EMPLOYER' ? 'Employer cost' : 'Employee deduction'}</small></span><strong>{l.amount === null ? 'Needs review' : money(l.amount)}</strong></div>)}<p>Employee deductions: <strong>{money(preview.employeeTotal)}</strong></p><p>Employer costs: <strong>{money(preview.employerTotal)}</strong></p><p className="rounded-lg bg-orange-50 p-3">Estimated net pay: <strong>{preview.netPay === null ? 'Complete review first' : money(preview.netPay)}</strong></p>{preview.exceedsPay && <p role="alert" className="text-red-700">Deductions exceed available pay. Review the rules before using them.</p>}</div>}
        </section>
      </aside>
    </div>
  </div>
}
