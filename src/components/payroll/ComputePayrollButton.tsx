'use client'
import { globalFetch as fetch } from '@/lib/global/paths'

import { usePermissions } from '@/components/auth/PermissionsProvider'

import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { toast } from 'sonner'
import { Calculator, Loader2, RefreshCw } from 'lucide-react'

type VariableIncomeRequirement = {
  employeeId: string
  employeeNo: string
  employeeName: string
  incomes: {
    incomeTypeId: string
    name: string
    isTaxable: boolean
    amount: number
  }[]
}

export function ComputePayrollButton({
  runId,
  status = 'DRAFT',
  autoStart = false,
}: {
  runId: string
  /** Start the first computation when arriving from payroll creation. */
  autoStart?: boolean
  /**
   * Current run status — determines whether the button reads "Compute" or
   * "Recompute" and whether a confirmation prompt fires before re-running
   * an already-computed payslip set.
   */
  status?: 'DRAFT' | 'COMPUTED' | 'FOR_APPROVAL' | 'APPROVED' | 'LOCKED' | 'DISBURSED' | 'CANCELLED'
}) {
  const [readinessCount,setReadinessCount]=useState<number|null>(null)
  const [computing, setComputing] = useState(false)
  const [loadingRequirements, setLoadingRequirements] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [showRecomputeConfirm, setShowRecomputeConfirm] = useState(false)
  const [requirements, setRequirements] = useState<VariableIncomeRequirement[]>([])
  const [entryValues, setEntryValues] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const autoStarted = useRef(false)
  const permissions = usePermissions()
  const router = useRouter()

  // "Recompute" framing whenever payslips already exist (i.e. the run has
  // gone past DRAFT). The action itself is the same — POST to /compute —
  // but the wording + confirmation prompt nudge HR to think before
  // overwriting an already-reviewed run.
  const isRecompute = status === 'COMPUTED' || status === 'FOR_APPROVAL'

  const hasVariableIncome = requirements.some(r => r.incomes.length > 0)

  const requiredKeys = useMemo(() => {
    return requirements.flatMap(row => row.incomes.map(income => `${row.employeeId}:${income.incomeTypeId}`))
  }, [requirements])

  const flatEntries = useMemo(() => {
    return requirements.flatMap(row =>
      row.incomes.map(income => {
        const key = `${row.employeeId}:${income.incomeTypeId}`
        const rawValue = (entryValues[key] ?? '').trim()
        return {
          employeeId: row.employeeId,
          incomeTypeId: income.incomeTypeId,
          amount: rawValue === '' ? NaN : Number(rawValue),
        }
      })
    )
  }, [entryValues, requirements])

  async function runCompute(variableIncomeEntries: Array<{ employeeId: string; incomeTypeId: string; amount: number }>) {
    setComputing(true)
    try {
      const res = await fetch(`/api/payroll/${runId}/compute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variableIncomeEntries }),
      })

      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error || 'Computation failed')
        return
      }

      const result = await res.json()
      toast.success(
        isRecompute
          ? `Payroll recomputed: ${result.changedEmployees ?? 0} employees changed. Net pay change: ${Number(result.netPayChange ?? 0).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })}. Manual adjustments preserved.`
          : `Payroll computed for ${result.employeeCount} employees!`
      )
      setShowDialog(false)
      // Dispatch event so payslips section shows loading overlay immediately
      window.dispatchEvent(new CustomEvent('payroll-computed', { detail: { runId } }))
      // useTransition keeps isPending=true until the server re-render is done
      startTransition(() => { router.refresh() })
    } catch {
      toast.error('An error occurred during computation')
    } finally {
      setComputing(false)
    }
  }

  async function proceedCompute(reviewed=false) {
    setShowRecomputeConfirm(false)
    setLoadingRequirements(true)
    try {
      if(!reviewed){const response=await fetch(`/api/payroll/${runId}/readiness`);const checklist=await response.json();if(!response.ok)throw Error(checklist.error);if(checklist.issues.length){setReadinessCount(checklist.issues.length);return}}
      setReadinessCount(null)
      const res = await fetch(`/api/payroll/${runId}/compute`)
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        toast.error(err.error || 'Failed to prepare payroll compute')
        return
      }

      const data = await res.json()
      const list = (data.variableIncomeRequirements ?? []) as VariableIncomeRequirement[]
      setRequirements(list)

      const initialEntries: Record<string, string> = {}
      for (const row of list) {
        for (const income of row.incomes) {
          initialEntries[`${row.employeeId}:${income.incomeTypeId}`] = String(Number(income.amount ?? 0))
        }
      }
      setEntryValues(initialEntries)

      if (list.length === 0) {
        await runCompute([])
        return
      }

      setShowDialog(true)
    } catch {
      toast.error('Failed to prepare payroll compute')
    } finally {
      setLoadingRequirements(false)
    }
  }

  function handleCompute() {
    if (isRecompute) {
      setShowRecomputeConfirm(true)
      return
    }
    void proceedCompute()
  }

  useEffect(() => {
    if (!permissions.includes('payroll:write') || !autoStart || autoStarted.current) return
    autoStarted.current = true
    void proceedCompute()
    // This is intentionally keyed to the navigation flag only. The ref keeps
    // React Strict Mode and refreshes from starting a duplicate computation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart])

  if (!permissions.includes('payroll:write')) return null
  return (
    <>
      <Button
        onClick={handleCompute}
        disabled={computing || loadingRequirements || isPending}
        variant={isRecompute ? 'outline' : 'default'}
        title={isRecompute ? 'Regenerate payslips from current DTR/loan/income data' : undefined}
      >
        {computing || loadingRequirements || isPending ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {loadingRequirements ? 'Preparing...' : isPending ? 'Updating...' : (isRecompute ? 'Recomputing...' : 'Computing...')}</>
        ) : isRecompute ? (
          <><RefreshCw className="mr-2 h-4 w-4" /> Recompute Payroll</>
        ) : (
          <><Calculator className="mr-2 h-4 w-4" /> Compute Payroll</>
        )}
      </Button>

      <ConfirmDialog open={readinessCount!==null} title="Review payroll readiness" description={`${readinessCount??0} item(s) need review. Expand the Payroll readiness checklist to resolve missing attendance, approvals or employee details. You can continue computing a preview, but review these issues before approving payment.`} confirmLabel="Compute preview anyway" variant="warning" onConfirm={()=>void proceedCompute(true)} onCancel={()=>setReadinessCount(null)} />
      <ConfirmDialog
        open={showRecomputeConfirm}
        title="Recompute Payroll?"
        description={`Payslips will be recalculated using current attendance, loans and income. Saved manual overrides and labeled adjustments are preserved. The run status will reset to COMPUTED, so it must be resubmitted for approval afterward.`}
        confirmLabel="Recompute"
        variant="warning"
        onConfirm={() => { void proceedCompute() }}
        onCancel={() => setShowRecomputeConfirm(false)}
      />

      {showDialog && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !computing && setShowDialog(false)} />
          <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-xl p-5 space-y-4 max-h-[85vh] overflow-auto">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Enter Variable Other Income</h2>
              <p className="text-sm text-gray-500">Input commissions, allowances, bonuses, or other variable income for this payroll run.</p>
            </div>

            {!hasVariableIncome ? (
              <p className="text-sm text-gray-500">No variable income assignments found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border rounded-lg overflow-hidden">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-3 py-2">Employee</th>
                      <th className="text-left px-3 py-2">Income Type</th>
                      <th className="text-left px-3 py-2">Tax Status</th>
                      <th className="text-right px-3 py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requirements.flatMap(row =>
                      row.incomes.map(income => {
                        const key = `${row.employeeId}:${income.incomeTypeId}`
                        return (
                          <tr key={key} className="border-t">
                            <td className="px-3 py-2">
                              {row.employeeName}
                              <p className="text-xs text-gray-400">{row.employeeNo}</p>
                            </td>
                            <td className="px-3 py-2">{income.name}</td>
                            <td className="px-3 py-2 text-xs">{income.isTaxable ? 'Taxable' : 'Non-taxable'}</td>
                            <td className="px-3 py-2 text-right">
                              <Input
                                className="text-right"
                                type="number"
                                min={0}
                                step="0.01"
                                value={entryValues[key] ?? ''}
                                onChange={e => setEntryValues(prev => ({ ...prev, [key]: e.target.value }))}
                              />
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)} disabled={computing}>
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const missing = requiredKeys.filter(key => (entryValues[key] ?? '').trim() === '')
                  if (missing.length > 0) {
                    toast.error('Please enter all required variable income amounts before computing')
                    return
                  }

                  const invalid = flatEntries.some(
                    entry => Number.isNaN(entry.amount) || !Number.isFinite(entry.amount) || entry.amount < 0
                  )
                  if (invalid) {
                    toast.error('Variable income amounts must be valid numbers greater than or equal to 0')
                    return
                  }

                  void runCompute(flatEntries)
                }}
                disabled={computing}
              >
                {computing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Computing...</> : 'Compute Payroll'}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
