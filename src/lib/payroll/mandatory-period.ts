/** Contribution cutoffs follow the earned payroll period, not a delayed payday. */
export function mandatoryPeriodContext(periodEnd: Date) {
  return {
    firstCutoff: periodEnd.getUTCDate() <= 15,
    monthStart: new Date(Date.UTC(periodEnd.getUTCFullYear(), periodEnd.getUTCMonth(), 1)),
    nextMonthStart: new Date(Date.UTC(periodEnd.getUTCFullYear(), periodEnd.getUTCMonth() + 1, 1)),
  }
}
