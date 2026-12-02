import { computeSSS, periodsPerMonth } from './sss'
import { computePhilHealth } from './philhealth'
import { computePagIBIG } from './pagibig'

export type ContributionSchedule = 'SPLIT' | 'FIRST_CUTOFF' | 'SECOND_CUTOFF'
export type ContributionSchedules = {
  sssSchedule?: ContributionSchedule | null
  philhealthSchedule?: ContributionSchedule | null
  pagibigSchedule?: ContributionSchedule | null
}
export type MandatoryMonthToDate = {
  compensation: number
  sssEmployee: number; sssEmployer: number; sssEc: number
  philhealthEmployee: number; philhealthEmployer: number
  pagibigEmployee: number; pagibigEmployer: number
  periods: number
}
const round = (n: number) => Math.round(n * 100) / 100
const remaining = (target: number, paid = 0) => Math.max(0, round(target - paid))

/** Reconcile the current pay month's liability against earlier saved cutoffs. */
export function mandatoryContributions(args: {
  earned: number; monthlyBasic: number
  monthlyRated?: boolean
  frequency: 'MONTHLY' | 'SEMI_MONTHLY' | 'WEEKLY' | 'DAILY'
  monthlyOnly: boolean; firstCutoff: boolean
  schedules?: ContributionSchedules
  prior?: MandatoryMonthToDate
}) {
  const { prior, frequency } = args
  const earned = Math.max(0, args.earned)
  const monthlyEarned = round(earned + (prior?.compensation ?? 0))
  const provisional = frequency === 'SEMI_MONTHLY' && args.firstCutoff && !(prior?.periods)
  const basis = provisional ? earned * 2 : monthlyEarned
  // A second cutoff without its earlier payroll is incomplete month data.
  // For monthly-rated staff only, use the salary floor as a provisional SSS
  // basis; do not silently treat half a month as the entire month.
  const estimatedSss = !!args.monthlyRated && frequency === 'SEMI_MONTHLY' && !args.firstCutoff && !(prior?.periods)
  const sssBasis = estimatedSss ? Math.max(basis, args.monthlyBasic) : basis
  const ss = sssBasis > 0 ? computeSSS(sssBasis) : { employeeShare: 0, employerShare: 0, ec: 0 }
  const pi = computePagIBIG(basis)
  const ph = computePhilHealth(Math.max(0, args.monthlyBasic))
  const fallback: ContributionSchedule = args.monthlyOnly ? 'SECOND_CUTOFF' : 'SPLIT'
  function factors(schedule = fallback) {
    const semi = frequency === 'SEMI_MONTHLY'
    const zero = monthlyEarned <= 0 || (semi && args.firstCutoff && schedule === 'SECOND_CUTOFF')
    const divisor = provisional && schedule !== 'FIRST_CUTOFF' ? 2 : 1
    const phFraction = frequency === 'MONTHLY' ? 1
      : semi ? (provisional && schedule === 'SPLIT' ? 0.5 : 1)
      : args.monthlyOnly ? 1 : Math.min(1, ((prior?.periods ?? 0) + 1) / periodsPerMonth(frequency))
    return { zero, divisor, phFraction }
  }
  const s = factors(args.schedules?.sssSchedule ?? fallback)
  const h = factors(args.schedules?.philhealthSchedule ?? fallback)
  const p = factors(args.schedules?.pagibigSchedule ?? fallback)
  // Full first-cutoff collection is provisional; reconcile actual earnings later.
  return {
    sssEmployee: s.zero ? 0 : remaining(ss.employeeShare / s.divisor, prior?.sssEmployee),
    sssEmployer: s.zero ? 0 : remaining(ss.employerShare / s.divisor, prior?.sssEmployer),
    sssEc: s.zero ? 0 : remaining(ss.ec / s.divisor, prior?.sssEc),
    philhealthEmployee: h.zero ? 0 : remaining(ph.employeeShare * h.phFraction, prior?.philhealthEmployee),
    philhealthEmployer: h.zero ? 0 : remaining(ph.employerShare * h.phFraction, prior?.philhealthEmployer),
    pagibigEmployee: p.zero ? 0 : remaining(pi.employeeShare / p.divisor, prior?.pagibigEmployee),
    pagibigEmployer: p.zero ? 0 : remaining(pi.employerShare / p.divisor, prior?.pagibigEmployer),
  }
}
