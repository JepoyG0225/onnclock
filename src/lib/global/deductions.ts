import { z } from 'zod'
import { US_STATES } from '@/lib/international/region'

const money = z.number().finite().min(0).max(1000000).refine(n => Math.abs(n * 100 - Math.round(n * 100)) < 0.000001, 'Use at most two decimal places.')
export const deductionRuleSchema = z.object({
  id: z.string().uuid(), name: z.string().trim().min(1).max(100),
  method: z.enum(['FIXED', 'PERCENT', 'REVIEWED']),
  value: z.number().finite().min(0).max(1000000),
  basis: z.enum(['GROSS', 'BASIC', 'REVIEWED_BASE']),
  payer: z.enum(['EMPLOYEE', 'EMPLOYER']),
  state: z.string().max(2).refine(s => s === '' || US_STATES.includes(s), 'Choose a US state.'),
  active: z.boolean(), notes: z.string().trim().max(1000),
}).strict().superRefine((r, ctx) => {
  if (r.method === 'PERCENT' && (r.value > 100 || Math.abs(r.value * 10000 - Math.round(r.value * 10000)) > .000001)) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Use a percentage from 0 to 100 with up to four decimal places.' })
  if (r.method === 'FIXED' && !money.safeParse(r.value).success) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Use an amount with up to two decimal places.' })
  if (r.method === 'REVIEWED' && r.value !== 0) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Reviewed amounts are entered per employee and pay period.' })
})
export const deductionConfigSchema = z.object({
  version: z.number().int().min(0), rules: z.array(deductionRuleSchema).max(100),
}).strict().superRefine((c, ctx) => {
  if (new Set(c.rules.map(r => r.id)).size !== c.rules.length) ctx.addIssue({ code: 'custom', path: ['rules'], message: 'Duplicate rule identifiers.' })
  if (new Set(c.rules.map(r => `${r.name.toLowerCase()}|${r.state}|${r.payer}`)).size !== c.rules.length) ctx.addIssue({ code: 'custom', path: ['rules'], message: 'Use distinct names for rules in the same state and payer category.' })
})
export type DeductionRule = z.infer<typeof deductionRuleSchema>
export type DeductionConfig = z.infer<typeof deductionConfigSchema>
export const deductionPreviewSchema = z.object({
  rules: z.array(deductionRuleSchema).max(100), gross: money, basic: money,
  state: z.string().refine(s => s === '' || US_STATES.includes(s)),
  reviewedAmounts: z.record(z.string(), money), reviewedBases: z.record(z.string(), money),
}).strict().refine(p => p.basic <= p.gross, 'Basic pay cannot exceed gross pay.')

/** Per-pay-period arithmetic only. Does not infer tax bases, brackets, caps, or elections. */
export function previewDeductions(input: z.infer<typeof deductionPreviewSchema>) {
  const p = deductionPreviewSchema.parse(input)
  const cents = (n: number) => Math.round(n * 100)
  const lines = p.rules.filter(r => r.active && (!r.state || r.state === p.state)).map(rule => {
    let amount: number | null = null
    if (rule.method === 'REVIEWED') amount = Object.hasOwn(p.reviewedAmounts, rule.id) ? cents(p.reviewedAmounts[rule.id]) : null
    else if (rule.method === 'FIXED') amount = cents(rule.value)
    else {
      const base = rule.basis === 'GROSS' ? p.gross : rule.basis === 'BASIC' ? p.basic : p.reviewedBases[rule.id]
      if (base !== undefined) amount = Math.round(cents(base) * Math.round(rule.value * 10000) / 1000000)
    }
    return { id: rule.id, name: rule.name, payer: rule.payer, amount: amount === null ? null : amount / 100, needsReview: amount === null }
  })
  const employee = lines.filter(l => l.payer === 'EMPLOYEE').reduce((sum, l) => sum + cents(l.amount ?? 0), 0)
  const employer = lines.filter(l => l.payer === 'EMPLOYER').reduce((sum, l) => sum + cents(l.amount ?? 0), 0)
  const complete = lines.every(l => !l.needsReview)
  return { lines, complete, employeeTotal: employee / 100, employerTotal: employer / 100, netPay: complete ? (cents(p.gross) - employee) / 100 : null, exceedsPay: employee > cents(p.gross) }
}

export function deductionTips(country: string, state: string) {
  const tips: { title: string; text: string; url: string }[] = []
  if (country === 'US') {
    tips.push({ title: 'Federal payroll items', text: 'Review federal income tax, Social Security and Medicare. Federal withholding depends on employee elections and tax tables; use a reviewed amount when a simple percentage is not appropriate. Keep employer taxes separate from employee deductions.', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/understanding-employment-taxes' })
    if (state === 'AZ') tips.push({ title: 'Arizona withholding', text: 'Review the employee\'s Arizona Form A-4 election and the applicable withholding basis. Do not use one company-wide election for every employee.', url: 'https://azdor.gov/business/withholding-tax' })
    if (state === 'TX') tips.push({ title: 'Texas deduction review', text: 'Check wage deduction authorization and minimum-wage restrictions before adding voluntary deductions. Review employer unemployment obligations separately.', url: 'https://efte.twc.texas.gov/allowable_deductions.html' })
    if (state !== 'AZ' && state !== 'TX') tips.push({ title: `${state || 'State'} and local review`, text: 'Check state and local withholding, employee insurance or paid-leave contributions, exemptions and employer-only costs. No rates or mandatory items are automatically selected.', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites' })
  } else tips.push({ title: 'Local payroll checklist', text: 'Review income-tax withholding, social insurance, pensions and permitted voluntary deductions with your local payroll adviser. Enter employee deductions and employer costs as separate rules; use reviewed amounts for tax-table calculations.', url: country === 'NL' ? 'https://www.belastingdienst.nl/wps/wcm/connect/en/business/business' : 'https://www.dgi.gob.ni/' })
  return tips
}
