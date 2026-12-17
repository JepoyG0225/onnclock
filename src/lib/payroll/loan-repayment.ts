import { Prisma } from '@prisma/client'

/** Round installments up to cents; cap the final installment to the exact balance. */
export function monthlyRepayment(amount: number, months: number, cutoffs?: number, divisor = 1): number {
  const monthly = cutoffs && divisor === 52 / 12 ? new Prisma.Decimal(amount).mul(52).div(12) : new Prisma.Decimal(amount).mul(cutoffs ? divisor : 1)
  return monthly.div(cutoffs || months).toDecimalPlaces(2, Prisma.Decimal.ROUND_CEIL).toNumber()
}

export function loanInstallment(monthly: number, divisor: number, balance: number): number {
  const installment = divisor === 52 / 12 ? new Prisma.Decimal(monthly).mul(12).div(52) : new Prisma.Decimal(monthly).div(divisor)
  return Math.min(installment.toDecimalPlaces(2, Prisma.Decimal.ROUND_CEIL).toNumber(), balance)
}

import type { ContributionSchedules } from './mandatory-contributions'

export function scheduledInstallment(
  type: string, monthly: number, divisor: number, balance: number,
  schedules: ContributionSchedules | null, monthlyOnly: boolean, first: boolean, priorDue: number,
) {
  const agency = type.startsWith('SSS_') ? 'sssSchedule' : type.startsWith('PAGIBIG_') ? 'pagibigSchedule' : null
  if (!agency || divisor !== 2) return loanInstallment(monthly, divisor, balance)
  const schedule = schedules?.[agency] ?? (monthlyOnly ? 'SECOND_CUTOFF' : 'SPLIT')
  if (first && schedule === 'SECOND_CUTOFF') return 0
  // Complete a previously split installment after a mid-month schedule change.
  if (!first && schedule === 'FIRST_CUTOFF' && !priorDue) return 0
  const target = first && schedule === 'SPLIT' ? loanInstallment(monthly, 2, balance) : monthly
  const remaining = Math.max(0, Math.round(target * 100) - Math.round(priorDue * 100)) / 100
  return Math.min(balance, remaining, schedule === 'SPLIT' ? loanInstallment(monthly, 2, balance) : monthly)
}
