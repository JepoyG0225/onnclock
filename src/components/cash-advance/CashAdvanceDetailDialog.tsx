'use client'
import { globalFetch as fetch } from '@/lib/global/paths'

import { LoanPaymentAction } from '@/components/loans/LoanPaymentAction'
import { employeePeriodDivisor } from '@/lib/payroll/cutoff-frequency'
import { PermissionGate } from '@/components/auth/PermissionGate'

import { useState } from 'react'
import { Wallet, Calendar, FileText, User, TrendingDown } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { RequestDetailDialog, DetailRow } from '@/components/ui/request-detail-dialog'

export interface CashAdvanceDetailDialogProps {
  open: boolean
  onClose: () => void
  request: {
    id: string
    amountRequested: number
    reason: string
    repaymentMonths: number
    repaymentCutoffs?: number | null
    status: string
    rejectionReason: string | null
    approvedAt: string | null
    createdAt: string
    employee: {
      firstName: string
      lastName: string
      employeeNo: string
      payFrequency?: string
      rateType?: string
      basicSalary: number
      dailyRate?: number | null
      hourlyRate?: number | null
      department?: { name: string } | null
    }
    loan?: { id: string; balance: number; status: string; monthlyAmortization: number; manualPaidBalance?: number | null; cutoffInstallment?: number | null } | null
  }
  isHR: boolean
  /** Triggered when an approval/rejection succeeds — caller refetches. */
  onActionDone?: () => void
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return iso
  }
}

function peso(n: number): string {
  if (!Number.isFinite(n)) return '—'
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(n)
}

export function CashAdvanceDetailDialog({ open, onClose, request, isHR, onActionDone }: CashAdvanceDetailDialogProps) {
  const [acting, setActing] = useState<'approve' | 'reject' | 'terms' | null>(null)
  const [term, setTerm] = useState('')
  const [rejectMode, setRejectMode] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const employeeName = `${request.employee.firstName} ${request.employee.lastName}`
  const department = request.employee.department?.name || 'Employee'
  const amount = Number(request.amountRequested)
  const rateType = (request.employee.rateType ?? 'MONTHLY') as 'MONTHLY' | 'DAILY' | 'HOURLY'
  const monthlySalary = rateType === 'DAILY'
    ? Number(request.employee.dailyRate ?? request.employee.basicSalary) * 22
    : rateType === 'HOURLY'
      ? Number(request.employee.hourlyRate ?? request.employee.basicSalary) * 8 * 22
      : Number(request.employee.basicSalary)
  const monthlyAmort = amount / Math.max(1, request.repaymentMonths)
  const divisor = employeePeriodDivisor(request.employee.payFrequency)
  const installment = request.loan?.cutoffInstallment ?? (request.loan ? Number(request.loan.monthlyAmortization) / divisor : request.repaymentCutoffs ? amount / request.repaymentCutoffs : monthlyAmort / divisor)

  async function updateTerms() {
    setActing('terms')
    try {
      const res = await fetch(`/api/cash-advance/${request.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'UPDATE_TERMS', repaymentMonths: Number(term) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unable to update repayment')
      toast.success('Repayment term updated')
      onActionDone?.()
      onClose()
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Unable to update repayment') }
    finally { setActing(null) }
  }

  async function doApprove() {
    setActing('approve')
    try {
      const res = await fetch(`/api/cash-advance/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'APPROVE' }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Failed to approve')
      }
      toast.success('Cash advance approved — loan created')
      onActionDone?.()
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to approve')
    } finally {
      setActing(null)
    }
  }

  async function doReject() {
    setActing('reject')
    try {
      const res = await fetch(`/api/cash-advance/${request.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REJECT', rejectionReason: rejectReason || undefined }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Failed to reject')
      }
      toast.success('Cash advance rejected')
      onActionDone?.()
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reject')
    } finally {
      setActing(null)
    }
  }

  return (
    <RequestDetailDialog
      open={open}
      onClose={onClose}
      type="CASH_ADVANCE"
      id={request.id}
      title={`${employeeName} — ${peso(amount)}`}
      subtitle={`${department} · #${request.employee.employeeNo}`}
      status={request.status}
      detailsSlot={
        <>
          <DetailRow
            icon={<Wallet className="h-4 w-4" />}
            label="Amount Requested"
            value={<span className="text-base font-bold">{peso(amount)}</span>}
            hint={request.repaymentCutoffs ? `Repayable over ${request.repaymentCutoffs} cutoff(s)` : `Repayable over ${request.repaymentMonths} month${request.repaymentMonths === 1 ? '' : 's'}`}
          />
          <DetailRow
            icon={<TrendingDown className="h-4 w-4" />}
            label="Deduction per pay period"
            value={peso(Math.min(Number(request.loan?.balance ?? amount), installment))}
            hint={`${request.employee.payFrequency?.replaceAll('_', ' ') ?? 'Employee pay frequency'} ? Final deduction capped at remaining balance`}
          />
          {isHR && request.loan && <LoanPaymentAction loan={request.loan} onDone={() => { onActionDone?.(); onClose() }} />}
          {isHR && ['PENDING', 'APPROVED'].includes(request.status) && request.loan?.status !== 'FULLY_PAID' && (
            <div className="sm:col-span-2 border rounded-lg p-3 space-y-2">
              <label className="text-sm font-medium" htmlFor="repayment-term">Change repayment duration</label>
              <div className="flex gap-2">
                <select id="repayment-term" value={term} onChange={e => setTerm(e.target.value)} className="border rounded p-2 text-sm">
                  <option value="">Select months</option>
                  {[1, 2, 3, 4, 5, 6].map(m => <option key={m} value={m}>{m} month{m === 1 ? '' : 's'}</option>)}
                </select>
                <PermissionGate permission="cashadvance:approve"><Button type="button" disabled={!!acting || !term} onClick={() => void updateTerms()}>Update term</Button></PermissionGate>
              </div>
              <p className="text-xs text-gray-500">For approved advances, the new term spreads the remaining balance.</p>
            </div>
          )}
          <DetailRow
            icon={<User className="h-4 w-4" />}
            label="Filed By"
            value={employeeName}
            hint={`${department} · Submitted ${formatDate(request.createdAt)}`}
            className="sm:col-span-2"
          />
          <DetailRow
            icon={<FileText className="h-4 w-4" />}
            label="Reason"
            value={
              <p className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                {request.reason}
              </p>
            }
            className="sm:col-span-2"
          />
          {request.status === 'APPROVED' && request.loan && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Linked Loan
              </p>
              <div className="mt-1 grid grid-cols-1 gap-1 text-sm text-emerald-900 sm:grid-cols-3">
                <p>Balance: <strong>{peso(Number(request.loan.balance))}</strong></p>
                <p>Monthly: <strong>{peso(Number(request.loan.monthlyAmortization))}</strong></p>
                <p>Status: <strong>{request.loan.status}</strong></p>
              </div>
            </div>
          )}
          {request.status === 'REJECTED' && request.rejectionReason && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                Rejection Reason
              </p>
              <p className="mt-1 text-sm italic text-rose-900">{request.rejectionReason}</p>
            </div>
          )}
          {rejectMode && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-rose-700">
                Rejection reason (optional)
              </label>
              <input
                type="text"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Explain why this is being rejected…"
                className="mt-2 w-full rounded-md border border-rose-200 bg-white px-2.5 py-1.5 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
            </div>
          )}
        </>
      }
      actionsSlot={
        isHR && request.status === 'PENDING'
          ? (
              <>
                {!rejectMode ? (
                  <>
                    <PermissionGate permission="cashadvance:approve"><Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRejectMode(true)}
                      disabled={!!acting}
                      className="border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      Reject
                    </Button></PermissionGate>
                    <PermissionGate permission="cashadvance:approve"><Button
                      size="sm"
                      onClick={doApprove}
                      disabled={!!acting}
                      variant="success" className=""
                    >
                      {acting === 'approve' ? 'Approving…' : 'Approve'}
                    </Button></PermissionGate>
                  </>
                ) : (
                  <>
                    <Button size="sm" variant="outline" onClick={() => { setRejectMode(false); setRejectReason('') }} disabled={!!acting}>
                      Cancel reject
                    </Button>
                    <PermissionGate permission="cashadvance:approve"><Button size="sm" variant="destructive" onClick={doReject} disabled={!!acting}>
                      {acting === 'reject' ? 'Rejecting…' : 'Confirm reject'}
                    </Button></PermissionGate>
                  </>
                )}
              </>
            )
          : undefined
      }
    />
  )
}
