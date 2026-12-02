import { PayrollInput, PayrollResult } from './types'
import { mandatoryContributions } from './mandatory-contributions'
import { computeWithholdingTax } from './bir'
import {
  computeHolidayPayAdditional,
  computeNightDifferential,
} from './overtime'
import {
  normalizeRateBasis,
  deriveDailyRate,
  deriveHourlyRate,
  deriveMinuteRate,
} from './rates'

/**
 * Master payroll computation engine.
 * Orchestrates all Philippine payroll rules in the correct order.
 */
export function computePayroll(input: PayrollInput): PayrollResult {
  const { employee, period, attendance, loans, deMinimis, allowances, ytd } = input
  const regularOtRate = period.regularOtRate ?? 1.25
  const restDayOtRate = period.restDayOtRate ?? 1.69
  const regularHolidayOtRate = period.regularHolidayOtRate ?? 2.6
  const specialHolidayOtRate = period.specialHolidayOtRate ?? 1.69

  // Periods in a year drives both withholding-tax annualization and the
  // even-split divisor for mandatory deductions below.
  const payPeriodsInYear =
    period.payFrequency === 'MONTHLY' ? 12
    : period.payFrequency === 'SEMI_MONTHLY' ? 24
    : period.payFrequency === 'WEEKLY' ? 52
    : 261 // DAILY — typical working days per year

  // ── RATE BASIS ───────────────────────────────
  // Single source of truth for every rate conversion in this function.
  // Both divisors come from company setup (work schedule + payroll config)
  // rather than hardcoded constants, so MONTHLY / DAILY / HOURLY all price
  // an hour — and therefore a late or undertime minute — the same way.
  const rateBasis = normalizeRateBasis({
    workHoursPerDay: period.workHoursPerDay,
    workingDaysPerMonth: period.workingDaysPerMonth,
  })
  const effectiveDailyRate = deriveDailyRate(employee, rateBasis)

  // ── 1. BASIC PAY ─────────────────────────────
  // Basic pay is the employee's GROSS entitlement for the period: scheduled
  // hours × rate, including days they were absent. It is deliberately NOT
  // reduced by late arrivals, early-outs or absences — each of those is
  // charged once, further down, as an explicit lateDeduction /
  // undertimeDeduction / absenceDeduction line, so the payslip shows every
  // deduction in its own column coming off the full Basic Pay figure rather
  // than hiding some of them inside it.
  //
  // `scheduledHours` (workHoursPerDay × paid days) is supplied by the
  // compute route. When it's missing we fall back to the DTR-derived
  // `regularHours` so legacy runs keep their previous behavior.
  const fixedMonthly = employee.rateType === 'MONTHLY' && ['MONTHLY', 'SEMI_MONTHLY', 'WEEKLY'].includes(period.payFrequency)
  const basicPay = fixedMonthly ? (input.monthlyPay?.basicPay ?? Number((employee.basicSalary * (period.payFrequency === 'WEEKLY' ? 12 / 52 : period.payFrequency === 'SEMI_MONTHLY' ? 0.5 : 1)).toFixed(2))) : computeBasicPay(
    employee.basicSalary,
    effectiveDailyRate,
    employee.rateType,
    attendance.daysWorked,
    attendance.regularHours,
    attendance.scheduledHours,
    rateBasis.workHoursPerDay,
  )

  // If basic pay is zero, zero out all earnings/deductions for the period.
  if (!input.retroBasic && !input.rateAmounts?.basicPay && basicPay === 0 && !input.mandatoryMonthToDate?.compensation && !input.additionalTaxableIncome && !input.additionalNonTaxableIncome) {
    return {
      basicPay: 0,
      regularOtAmount: 0,
      restDayOtAmount: 0,
      holidayOtAmount: 0,
      nightDiffAmount: 0,
      holidayPayAmount: 0,
      allowancesTotal: 0,
      deMinimisTotal: 0,
      otherEarnings: 0,
      grossPay: 0,
      sssEmployee: 0,
      sssEc: 0,
      philhealthEmployee: 0,
      pagibigEmployee: 0,
      sssEmployer: 0,
      philhealthEmployer: 0,
      pagibigEmployer: 0,
      taxableIncome: 0,
      nonTaxableIncome: 0,
      withholdingTax: 0,
      lateDeduction: 0,
      undertimeDeduction: 0,
      absenceDeduction: 0,
      loanDeductions: 0,
      otherDeductions: 0,
      totalDeductions: 0,
      netPay: 0,
      thirteenthMonthContribution: 0,
      ytdGrossPay: ytd.grossPay,
      ytdTaxableIncome: ytd.taxableIncome,
      ytdWithholdingTax: ytd.withholdingTax,
    }
  }

  // ── 2. OVERTIME & PREMIUM PAY ─────────────────
  const hourlyRate = deriveHourlyRate(employee, rateBasis)

  let regularOtAmount = parseFloat((hourlyRate * attendance.regularOtHours * regularOtRate).toFixed(2))
  let restDayOtAmount = parseFloat((hourlyRate * attendance.restDayOtHours * restDayOtRate).toFixed(2))

  // Holiday OT: total of regular holiday OT + special holiday OT
  const regularHolidayOt = attendance.regularHolidayOtHours > 0
    ? parseFloat((hourlyRate * attendance.regularHolidayOtHours * regularHolidayOtRate).toFixed(2))
    : 0
  const specialHolidayOt = attendance.specialHolidayOtHours > 0
    ? parseFloat((hourlyRate * attendance.specialHolidayOtHours * specialHolidayOtRate).toFixed(2))
    : 0
  let holidayOtAmount = regularHolidayOt + specialHolidayOt

  let nightDiffAmount = computeNightDifferential(hourlyRate, attendance.nightDiffHours, period.nightDifferentialRate)

  // Holiday pay premium — ONLY for holidays the employee actually clocked in
  // on. This is the visible holidayPayAmount on the payslip.
  //
  //   Worked REGULAR holiday → +100% of daily rate (premium on top of the
  //                            basic 100% they earn for working that day)
  //   Worked SPECIAL holiday → +30% of daily rate
  //
  // Unworked holidays don't appear here — they're rolled into basic pay
  // below (treating the employee as "present" for the holiday).
  //
  // Per-employee override: if disableHolidayPay is set on the Employee
  // record, zero out BOTH premiums AND the Art. 94 non-work credit
  // regardless of company calendar / rate type. Used for project-based /
  // contractor roles where holidays aren't paid.
  const disableHoliday = employee.disableHolidayPay === true

  // HOURLY employees: pro-rate the holiday premium by the actual regular
  // hours they clocked into on the holiday(s) — not the full daily rate.
  // A 4-hour shift on a regular holiday gets +100% on those 4 hours
  // (hourlyRate × 1.0 × 4), not a full day's premium.
  //
  // DAILY / MONTHLY employees keep the daily-rate-based premium: their
  // wage isn't pegged to hours, so the day-count formula matches PH
  // practice (DOLE Handbook Ch. 6 §3: regular holiday worked = 200%
  // of daily rate; special non-working worked = 130% of daily rate).
  let regularHolidayPremium = 0
  let specialHolidayPremium = 0
  if (!disableHoliday) {
    if (employee.rateType === 'HOURLY') {
      const regHrs = attendance.regularHolidayHoursWorked ?? 0
      const spcHrs = attendance.specialHolidayHoursWorked ?? 0
      // +100% premium for REGULAR holiday hours
      regularHolidayPremium = regHrs > 0
        ? parseFloat((hourlyRate * regHrs).toFixed(2))
        : 0
      // +30% premium for SPECIAL non-working holiday hours
      specialHolidayPremium = spcHrs > 0
        ? parseFloat((hourlyRate * spcHrs * 0.3).toFixed(2))
        : 0
    } else {
      regularHolidayPremium = computeHolidayPayAdditional(
        effectiveDailyRate, attendance.regularHolidaysWorked, 'REGULAR'
      )
      specialHolidayPremium = computeHolidayPayAdditional(
        effectiveDailyRate, attendance.specialHolidaysWorked, 'SPECIAL_NON_WORKING'
      )
    }
  }
  let holidayPayAmount = regularHolidayPremium + specialHolidayPremium

  // Unworked-holiday handling — fold into basic pay (no separate line):
  //
  //   MONTHLY: monthly salary already covers all calendar days including
  //            holidays, so basic pay needs no adjustment.
  //   DAILY:   Art. 94 says regular holidays are paid even if not worked.
  //            Add dailyRate × nonWorkDays to basic so the day shows up
  //            as if the employee was present.
  //   HOURLY:  paid strictly by actual time entry — no clock-in, no pay
  //            (matches PH practice for hourly/casual hires whose wage
  //            is pegged to hours rather than a fixed daily rate).
  const regularHolidayNonWorkPay = 0  // Always 0 — never shown as its own line
  let basicPayWithHolidayCredit = basicPay
  if (!disableHoliday
      && employee.rateType === 'DAILY'
      && attendance.regularHolidayNonWorkDays && attendance.regularHolidayNonWorkDays > 0) {
    const credit = parseFloat((effectiveDailyRate * attendance.regularHolidayNonWorkDays).toFixed(2))
    basicPayWithHolidayCredit = parseFloat((basicPay + credit).toFixed(2))
  }

  // ── 3. DEDUCTIONS (attendance) ────────────────
  // One per-minute rate for every rate type. For a MONTHLY employee this
  // is monthlySalary ÷ workingDaysPerMonth ÷ workHoursPerDay ÷ 60; for
  // DAILY it is dailyRate ÷ workHoursPerDay ÷ 60; for HOURLY it is simply
  // hourlyRate ÷ 60. Late and undertime are then charged identically
  // regardless of how the employee happens to be paid.
  const minuteRate = deriveMinuteRate(employee, rateBasis)
  // Late deductions can be suppressed by company-wide config or per-
  // employee toggle. The DTR still records lateMinutes for audit even
  // when the deduction is skipped.
  //
  // Note: `lateMinutes` on the DTR ALREADY includes any overbreak
  // (minutes spent on break beyond the allowed limit) — that math
  // happens in attendance/clock-out:
  //   lateMinutes = baseLateMinutes + overBreakMinutes
  // So suppressing late deductions also suppresses overbreak penalties.
  // If you want overbreaks deducted but not arrival-late, that's a
  // future split — track them separately on the DTR.
  //
  // Late minutes are an explicit attendance deduction for every rate type.
  // Basic pay above is computed on SCHEDULED hours, so tardiness is not
  // reflected there — this line is the single place it is charged, which is
  // what the payslip's separate Late / Undertime column reports.
  const skipLate = period.disableLateDeductions
    || employee.disableLateDeduction === true
  let lateDeduction = skipLate
    ? 0
    : parseFloat((minuteRate * attendance.lateMinutes).toFixed(2))
  // Undertime is an explicit deduction for every rate type, mirroring late.
  // This is the other half of paying basic pay on SCHEDULED hours: because
  // basic pay no longer shrinks when an employee clocks out early, the
  // shortfall has to be charged here — otherwise early-outs would be paid
  // in full. There is no double-count, since basic pay is measured against
  // the schedule and undertimeMinutes measures the gap to that same
  // schedule.
  //
  // Suppressed by the company-wide setting or the per-employee override,
  // exactly like late.
  const skipUndertime = period.disableUndertimeDeductions
    || employee.disableUndertimeDeduction === true
  let undertimeDeduction = skipUndertime
    ? 0
    : parseFloat((minuteRate * attendance.undertimeMinutes).toFixed(2))
  // Fixed monthly-rate payroll starts from the cutoff entitlement. Deduct
  // scheduled absences once here; daily/hourly basic already excludes them.
  let absenceDeduction = fixedMonthly ? (input.monthlyPay?.absenceDeduction ?? Math.min(basicPay, Number((effectiveDailyRate * Math.max(0, attendance.absentDays)).toFixed(2)))) : 0

  // ── 4. ALLOWANCES & DE MINIMIS ────────────────
  if (input.rateAmounts) {
    const r=input.rateAmounts
    basicPayWithHolidayCredit=r.basicPay
    regularOtAmount=r.regularOtAmount; restDayOtAmount=r.restDayOtAmount; holidayOtAmount=r.holidayOtAmount
    nightDiffAmount=r.nightDiffAmount; holidayPayAmount=r.holidayPayAmount
    lateDeduction=r.lateDeduction; undertimeDeduction=r.undertimeDeduction; absenceDeduction=r.absenceDeduction
  }
  if (employee.disableNightDifferential) nightDiffAmount = 0
  basicPayWithHolidayCredit += input.retroBasic ?? 0
  const deMinimisTotal = deMinimis.riceSubsidy + deMinimis.clothing +
    deMinimis.medical + deMinimis.laundry + deMinimis.meal + deMinimis.other

  const allowancesTotal = allowances.rice + allowances.clothing +
    allowances.medical + allowances.transportation + allowances.other
  const otherEarnings = input.additionalTaxableIncome + input.additionalNonTaxableIncome

  // ── 5. GROSS PAY ──────────────────────────────
  // basicPayWithHolidayCredit: basic + Art. 94 credit for unworked regular
  // holidays (DAILY/HOURLY only; monthly basic already covers it).
  // holidayPayAmount: ONLY the premium for holidays actually worked.
  const grossPay = parseFloat((
    basicPayWithHolidayCredit
    + regularOtAmount
    + restDayOtAmount
    + holidayOtAmount
    + nightDiffAmount
    + holidayPayAmount
    + regularHolidayNonWorkPay   // always 0 — kept for shape compatibility
    + allowancesTotal
    + deMinimisTotal
    + otherEarnings
  ).toFixed(2))

  // ── 6. GOVERNMENT CONTRIBUTIONS ───────────────
  // SSS/Pag-IBIG use remuneration actually earned, before government/loan
  // deductions. PhilHealth uses monthly basic salary, without attendance reductions.
  const actualEarned = Math.max(0, grossPay - lateDeduction - undertimeDeduction - absenceDeduction)
  const monthlyBasic = employee.rateType === 'MONTHLY'
    ? employee.basicSalary : effectiveDailyRate * rateBasis.workingDaysPerMonth
  const mandatory = mandatoryContributions({
    earned: actualEarned, monthlyBasic,
    monthlyRated: employee.rateType === 'MONTHLY',
    frequency: period.payFrequency,
    monthlyOnly: period.mandatoryDeductionFrequency === 'MONTHLY' && (period.payFrequency === 'SEMI_MONTHLY' || period.payFrequency === 'MONTHLY'),
    firstCutoff: period.isFirstCutoff,
    prior: input.mandatoryMonthToDate,
    schedules: period.contributionSchedules,
  })
  const sssRaw = { employee: mandatory.sssEmployee, employer: mandatory.sssEmployer, ec: mandatory.sssEc }
  const phRaw = { employee: mandatory.philhealthEmployee, employer: mandatory.philhealthEmployer }
  const pagibigRaw = { employee: mandatory.pagibigEmployee, employer: mandatory.pagibigEmployer }

  // Apply per-employee deduction toggles
  const sss = employee.sssEnabled
    ? sssRaw
    : { employee: 0, ec: 0, employer: 0 }
  const ph = employee.philhealthEnabled
    ? phRaw
    : { employee: 0, employer: 0 }
  const pagibig = employee.pagibigEnabled
    ? pagibigRaw
    : { employee: 0, employer: 0 }

  // ── 7. WITHHOLDING TAX ────────────────────────
  // Same reasoning as contributions: the WHT basis includes Art. 94 credit
  // since DOLE/BIR treat unworked regular-holiday pay as basic wages.
  const taxResult = computeWithholdingTax({
    basicAndAllowances: basicPayWithHolidayCredit + allowancesTotal - lateDeduction - undertimeDeduction - absenceDeduction,
    overtimeAndPremium: regularOtAmount + restDayOtAmount + holidayOtAmount + nightDiffAmount + holidayPayAmount,
    additionalTaxable: input.additionalTaxableIncome,   // commissions & taxable variable income
    deMinimisNonTaxable: deMinimisTotal,
    additionalNonTaxable: input.additionalNonTaxableIncome,
    sssEmployee: sss.employee,
    philhealthEmployee: ph.employee,
    pagibigEmployee: pagibig.employee,
    ytdWithholdingTax: ytd.withholdingTax,
    payPeriodsInYear,
    isExempt: employee.isExemptFromTax || !employee.withholdingTaxEnabled,
    isMinimumWageEarner: employee.isMinimumWageEarner,
  })

  // ── 8. LOAN DEDUCTIONS ────────────────────────
  const availableForLoans = Math.max(0, grossPay - sss.employee - ph.employee - pagibig.employee
    - taxResult.withholdingTax - lateDeduction - undertimeDeduction - absenceDeduction)
  const loanDeductions = Number(Math.min(availableForLoans, loans.reduce((sum, l) => sum + Math.max(0, l.amount), 0)).toFixed(2))

  // ── 9. 13TH MONTH CONTRIBUTION ────────────────
  // Accrue 1/12 of basic pay earned this period. Per DOLE Labor Advisory,
  // Art. 94 holiday pay for unworked regular holidays counts as basic
  // salary for 13th-month purposes — so use basicPayWithHolidayCredit,
  // not the raw worked-day basicPay.
  const thirteenthMonthContribution = parseFloat((Math.max(0, basicPayWithHolidayCredit - (fixedMonthly ? absenceDeduction + lateDeduction + undertimeDeduction : 0)) / 12).toFixed(2))

  // ── 10. TOTALS ────────────────────────────────
  // NOTE: sss.ec is deliberately NOT here. Employees' Compensation is a
  // 100% employer-borne premium (SSS Circular / PD 626) — it is reported as
  // employer cost and must never reduce the employee's net pay.
  const totalDeductions = parseFloat((
    sss.employee
    + ph.employee
    + pagibig.employee
    + taxResult.withholdingTax
    + loanDeductions
    + lateDeduction
    + undertimeDeduction
    + absenceDeduction
  ).toFixed(2))

  const netPay = parseFloat((grossPay - totalDeductions).toFixed(2))

  // ── 11. YTD UPDATES ───────────────────────────
  const ytdGrossPay = ytd.grossPay + grossPay
  const ytdTaxableIncome = ytd.taxableIncome + taxResult.taxableIncome
  const ytdWithholdingTax = ytd.withholdingTax + taxResult.withholdingTax

  return {
    basicPay: basicPayWithHolidayCredit,
    regularOtAmount,
    restDayOtAmount,
    holidayOtAmount,
    nightDiffAmount,
    // Only premium for WORKED holidays — unworked is absorbed into basic
    holidayPayAmount,
    allowancesTotal,
    deMinimisTotal,
    otherEarnings,
    grossPay,
    sssEmployee: sss.employee,
    sssEc: sss.ec,
    philhealthEmployee: ph.employee,
    pagibigEmployee: pagibig.employee,
    sssEmployer: sss.employer,
    philhealthEmployer: ph.employer,
    pagibigEmployer: pagibig.employer,
    taxableIncome: taxResult.taxableIncome,
    nonTaxableIncome: taxResult.nonTaxableIncome,
    withholdingTax: taxResult.withholdingTax,
    lateDeduction,
    undertimeDeduction,
    absenceDeduction,
    loanDeductions,
    otherDeductions: 0,
    totalDeductions,
    netPay,
    thirteenthMonthContribution,
    ytdGrossPay,
    ytdTaxableIncome,
    ytdWithholdingTax,
  }
}

function computeBasicPay(
  basicSalary: number,
  dailyRate: number,
  rateType: string,
  daysWorked: number,
  regularHours: number,
  scheduledHours: number | undefined,
  workHoursPerDay: number,
): number {
  // Hours basic pay is measured against. Prefer SCHEDULED hours so basic
  // pay is the gross entitlement for days present — late arrivals and
  // early-outs are charged separately as late / undertime deductions
  // rather than being netted out of this line. Fall back to DTR-derived
  // actual hours for callers/runs that don't supply scheduledHours.
  const payableHours = scheduledHours != null && scheduledHours > 0
    ? scheduledHours
    : regularHours

  if (rateType === 'DAILY') {
    // Convert payable hours into fractional days so a genuinely half-day
    // shift still pays a half day (DOLE "no work, no pay"), while a full
    // shift the employee showed up late for pays a full day here and is
    // docked in the deductions column instead.
    //
    // Falls back to whole-day count when no hours exist at all (legacy
    // data, time-tracking off, manual present-flag without timestamps).
    const fractionalDays = payableHours > 0
      ? payableHours / workHoursPerDay
      : daysWorked
    return parseFloat((basicSalary * fractionalDays).toFixed(2))
  }

  if (rateType === 'HOURLY') {
    // An explicit zero schedule is zero entitlement, never an 8h fallback.
    if (scheduledHours != null) return Number((basicSalary * Math.max(0, scheduledHours)).toFixed(2))
    // basicSalary IS the hourly rate. Pay = rate × payable (scheduled)
    // hours, already capped at the schedule's workHoursPerDay upstream
    // so overtime hours don't double-count in regular pay.
    // Fallback to daysWorked × 8 only when no hours exist at all so we
    // never silently zero out pay for an HOURLY employee on a manual run.
    const hours = payableHours > 0 ? payableHours : daysWorked * workHoursPerDay
    return parseFloat((basicSalary * hours).toFixed(2))
  }

  // Keep the payslip basis explicit for monthly employees too: Basic Pay is
  // exactly worked days x the configured/derived daily rate. Attendance
  // minute penalties remain separate deductions and never reduce this line.
  return parseFloat((dailyRate * daysWorked).toFixed(2))
}
