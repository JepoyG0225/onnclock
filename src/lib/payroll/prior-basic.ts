export const months = ['janBasic','febBasic','marBasic','aprBasic','mayBasic','junBasic','julBasic','augBasic','sepBasic','octBasic','novBasic','decBasic'] as const
export type Month = typeof months[number]
export type PriorBasic = Partial<Record<Month, number>>

export function summarizeBasic(values: Record<Month, number>) {
  const cents = months.reduce((sum, key) => sum + Math.round(values[key] * 100), 0)
  return { totalBasicPaid: cents / 100, thirteenthAmount: Math.round(cents / 12) / 100,
    proRatedMonths: months.filter(key => values[key] > 0).length }
}

export function replacePrior(entry: Record<Month, unknown>, old: PriorBasic, next: PriorBasic) {
  const values = {} as Record<Month, number>
  for (const key of months) {
    values[key] = (Math.round(Number(entry[key])*100) - Math.round((old[key] ?? 0)*100) + Math.round((next[key] ?? 0)*100))/100
  }
  return { ...values, ...summarizeBasic(values) }
}

export function coveredMonth(index: number, start: number, end: number) {
  return start <= end ? index >= start && index <= end : index >= start || index <= end
}
