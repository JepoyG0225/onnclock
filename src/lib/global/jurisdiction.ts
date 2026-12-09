import { z } from 'zod'
import { US_STATES } from '@/lib/international/region'

export const jurisdictionSchema = z.object({
  country: z.enum(['US', 'NL', 'NI']),
  workState: z.string().trim().max(2).default(''),
  residenceCountry: z.enum(['US', 'NL', 'NI']),
  residenceState: z.string().trim().max(2).default(''),
  workLocality: z.string().trim().max(120).default(''),
  residenceLocality: z.string().trim().max(120).default(''),
  timezone: z.string().max(100).refine(value => {
    try { new Intl.DateTimeFormat('en', { timeZone: value }); return true } catch { return false }
  }, 'Choose a valid IANA time zone.'),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
    const date = new Date(value + 'T00:00:00Z')
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  }, 'Choose a valid effective date.'),
  reason: z.string().trim().min(3).max(500),
}).strict().superRefine((value, ctx) => {
  for (const [country, field] of [[value.country, 'workState'], [value.residenceCountry, 'residenceState']] as const) {
    if (country === 'US' && !US_STATES.includes(value[field])) ctx.addIssue({ code: 'custom', path: [field], message: 'Select a US state or District of Columbia.' })
    if (country !== 'US' && value[field]) ctx.addIssue({ code: 'custom', path: [field], message: 'State applies only to US locations.' })
  }
})
export type JurisdictionInput = z.infer<typeof jurisdictionSchema>
export type JurisdictionRecord = JurisdictionInput & { id: string; createdAt: string }

/** Effective dates are local calendar dates supplied by the payroll period, not browser UTC dates. */
export function jurisdictionOnDate(records: JurisdictionRecord[], date: string) {
  return records.filter(row => row.effectiveFrom <= date)
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0] ?? null
}
