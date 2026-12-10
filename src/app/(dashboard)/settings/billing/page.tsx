'use client'
import { globalFetch as fetch, globalPath } from '@/lib/global/paths'


import { useEffect, useState, useCallback, useRef } from 'react'
import { format } from 'date-fns'
import {
  CreditCard, Users, Calendar, AlertCircle,
  Download, Loader2, TrendingUp, Star, Clock, RefreshCw,
  FileText, QrCode, CheckCircle2, XCircle, TimerReset,
} from 'lucide-react'
import { AppSpinner } from '@/components/ui/AppSpinner'
import { toast } from 'sonner'
import Link from 'next/link'
import { SettingsTabs } from '@/components/settings/SettingsTabs'
import { volumeDiscountPct, effectiveDiscountPct } from '@/lib/billing/pricing'

interface SubscriptionData {
  subscription: {
    id: string
    plan: string
    status: 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'EXPIRED'
    trialEndsAt: string | null
    currentPeriodStart: string | null
    currentPeriodEnd: string | null
    billingCycle: string | null
    pricePerSeat: number
    seatCount: number
    creditBalance?: number
  }
  employeeCount: number
  daysLeft: number | null
  estimatedMonthly: number
  pausedEmployees?: Array<{ id: string; employeeNo: string; fullName: string }>
}

interface Invoice {
  id: string
  invoiceNo: string
  status: 'DRAFT' | 'UNPAID' | 'PAID' | 'VOID'
  periodStart: string
  periodEnd: string
  seatCount: number
  total: number
  paymentMethodLabel: string | null
  createdAt: string
}

// ── QR Modal state ────────────────────────────────────────────────────────────
type QrState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | {
      phase: 'qr'
      qrImage: string
      paymentIntentId: string
      amountDue: number
      invoiceNo: string
      expiresAt: string
    }
  | { phase: 'success'; invoiceNo: string }
  | { phase: 'expired' }
  | { phase: 'failed' }

const STANDARD_PRICE = 50
const PRO_PRICE = 100
const POLL_INTERVAL_MS = 5_000
const QR_LIFETIME_MS = 29 * 60 * 1000 // 29 min

// ── Subscription duration options ────────────────────────────────────────────
// Only the 1-year (ANNUAL) plan carries the 20% prepay discount. 3M and 6M
// are convenience plans for companies that want a shorter commitment — they
// pay the standard per-seat-per-month rate × number of months, no discount.
type Duration = '3_MONTH' | '6_MONTH' | 'ANNUAL'
const DURATION_MONTHS: Record<Duration, number> = {
  '3_MONTH': 3,
  '6_MONTH': 6,
  ANNUAL: 12,
}
const DURATION_LABEL: Record<Duration, string> = {
  '3_MONTH': '3 Months',
  '6_MONTH': '6 Months',
  ANNUAL: '1 Year (20% off)',
}
const DURATION_SHORT: Record<Duration, string> = {
  '3_MONTH': '3-Month',
  '6_MONTH': '6-Month',
  ANNUAL: 'Annual',
}

// Mirrors the server-side window (api/billing/qrph). After this many days
// from the current cycle's start, an upgrade no longer credits unused value
// from the existing plan — the new plan is charged at full price. Keep both
// constants in sync if you ever change one.
const PRORATION_WINDOW_DAYS = 10
const PRORATION_WINDOW_MS = PRORATION_WINDOW_DAYS * 24 * 60 * 60 * 1000

function fmt(n: number) {
  return '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function fmtCountdown(ms: number) {
  if (ms <= 0) return '0:00'
  const totalSec = Math.floor(ms / 1000)
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${min}:${String(sec).padStart(2, '0')}`
}

export default function BillingPage() {
  const [data, setData] = useState<SubscriptionData | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPricePerSeat, setSelectedPricePerSeat] = useState<50 | 100>(STANDARD_PRICE)
  const [selectedDuration, setSelectedDuration] = useState<Duration>('ANNUAL')
  const [seatCount, setSeatCount] = useState(1)
  // Add-seats flow (current-cycle, pro-rated). Default to whatever the
  // company is over by; if not over, prefill 1.
  const [seatsToAdd, setSeatsToAdd] = useState(1)
  const [addingSeats, setAddingSeats] = useState(false)
  const [qr, setQr] = useState<QrState>({ phase: 'idle' })
  const [countdown, setCountdown] = useState(0)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const expiresRef = useRef<number>(0)

  const [loadError, setLoadError] = useState<{ message: string; code?: string } | null>(null)
  const loadData = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const [subRes, invRes] = await Promise.all([
        fetch('/api/billing/subscription'),
        fetch('/api/billing/invoices'),
      ])
      if (subRes.ok) {
        const next = await subRes.json()
        setData(next)
        setSeatCount(Math.max(next.employeeCount, next.subscription?.seatCount ?? 1))
        const rate = Number(next.subscription?.pricePerSeat ?? STANDARD_PRICE)
        setSelectedPricePerSeat(rate >= PRO_PRICE ? PRO_PRICE : STANDARD_PRICE)
      } else {
        // Surface API failures so the page never silently renders blank.
        const body = await subRes.json().catch(() => ({}))
        setLoadError({
          message: body?.error ?? `Failed to load billing (HTTP ${subRes.status})`,
          code: body?.code,
        })
      }
      if (invRes.ok) setInvoices((await invRes.json()).invoices ?? [])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load billing information'
      setLoadError({ message: msg })
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Polling ───────────────────────────────────────────────────────────────
  function stopPolling() {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null }
  }

  function startPolling(paymentIntentId: string, expiresAt: string) {
    stopPolling()
    expiresRef.current = new Date(expiresAt).getTime()
    setCountdown(Math.max(0, expiresRef.current - Date.now()))

    // Countdown tick every second
    tickRef.current = setInterval(() => {
      const remaining = expiresRef.current - Date.now()
      setCountdown(Math.max(0, remaining))
      if (remaining <= 0) {
        stopPolling()
        setQr({ phase: 'expired' })
      }
    }, 1000)

    // Status poll every 5 s
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/billing/qrph/status?intentId=${encodeURIComponent(paymentIntentId)}`)
        if (!res.ok) return
        const json = await res.json()
        if (json.status === 'succeeded') {
          stopPolling()
          setQr({ phase: 'success', invoiceNo: json.invoiceNo ?? '' })
          await loadData()
        } else if (json.status === 'failed') {
          stopPolling()
          setQr({ phase: 'failed' })
        }
      } catch { /* ignore transient network errors */ }
    }, POLL_INTERVAL_MS)
  }

  useEffect(() => () => stopPolling(), [])

  // Default the add-seats input to whatever the company is over by, so a
  // single click pays for the unbilled headcount. Re-runs whenever the
  // unbilled count changes (after data load or seat-count refresh).
  useEffect(() => {
    if (data) {
      const ac = data.employeeCount
      const sc = Number(data.subscription?.seatCount ?? 0)
      const unbilled = Math.max(0, ac - sc)
      setSeatsToAdd(Math.max(1, unbilled))
    }
  }, [data])

  // ── Computed values ───────────────────────────────────────────────────────
  const employeeCount = data?.employeeCount ?? 0
  const sub = data?.subscription
  const isOnTrial = sub?.status === 'TRIAL'
  const isExpired = sub?.status === 'EXPIRED'
  const isActive = sub?.status === 'ACTIVE'
  // Active employees beyond the paid seatCount. Only flagged for ACTIVE
  // subscriptions — TRIAL/EXPIRED have their own handling above. This
  // matches src/lib/billing/seat-limit.ts so the banner shows exactly
  // when SubscriptionGate routes here.
  const unbilledSeats = isActive ? Math.max(0, employeeCount - Number(sub?.seatCount ?? 0)) : 0
  // Available billing credit earned from deactivations / refunds. Applied
  // automatically against any paid invoice (renewal or add-seats).
  const creditBalance = Number(sub?.creditBalance ?? 0)

  // Add-seats cost preview (mirrors api/billing/qrph/add-seats math so the
  // user can verify before paying). Only meaningful for ACTIVE subs.
  const addSeatsCost = (() => {
    if (!isActive || !sub?.currentPeriodStart || !sub?.currentPeriodEnd) return null
    const cycleKey = (sub.billingCycle as Duration | null) ?? 'ANNUAL'
    const cycleMonths = DURATION_MONTHS[cycleKey] ?? 12
    const discountPct = effectiveDiscountPct(cycleKey, Number(sub.seatCount ?? 0) + seatsToAdd)
    const subPricePerSeat = Number(sub.pricePerSeat ?? 0)
    const totalCycleMs = Math.max(1, new Date(sub.currentPeriodEnd).getTime() - new Date(sub.currentPeriodStart).getTime())
    const remainingMs = Math.max(0, new Date(sub.currentPeriodEnd).getTime() - Date.now())
    const remainingRatio = Math.min(1, remainingMs / totalCycleMs)
    const daysRemaining = Math.max(0, Math.round(remainingMs / 86_400_000))
    const subtotalBase = Math.round(seatsToAdd * cycleMonths * subPricePerSeat * remainingRatio * 100) / 100
    const discountAmount = Math.round(subtotalBase * (discountPct / 100) * 100) / 100
    const total = Math.max(0, Math.round((subtotalBase - discountAmount) * 100) / 100)
    return { subtotalBase, discountAmount, total, daysRemaining, cycleMonths, discountPct, subPricePerSeat }
  })()

  const effectiveSeatCount = Math.max(employeeCount, seatCount)
  // ── Plan total math, generalized over the selected duration ─────────────
  // Standard pricing: only annual gets 20% off. Volume pricing (100+ seats):
  // 3-month & 6-month get 20% off, annual gets 30% off. Both come from the
  // single source of truth in lib/billing/pricing so the charge matches.
  const selectedMonths = DURATION_MONTHS[selectedDuration]
  const isVolumeTier = volumeDiscountPct(effectiveSeatCount) > 0
  const planDiscountPct = effectiveDiscountPct(selectedDuration, effectiveSeatCount)
  const combinedPlanFactor = 1 - planDiscountPct / 100
  const planFullPrice = selectedPricePerSeat * selectedMonths * effectiveSeatCount
  const planTotal = Math.round(planFullPrice * combinedPlanFactor)
  const pricePerMonthAfterDiscount = effectiveSeatCount > 0 && selectedMonths > 0
    ? Math.round(planTotal / selectedMonths / effectiveSeatCount)
    : Math.round(selectedPricePerSeat * combinedPlanFactor)
  const planSavings = planFullPrice - planTotal

  // Proration is offered only inside a 10-day window from the current
  // cycle's start. Outside that window the API charges full price even if
  // the cycle hasn't ended yet, so the UI must not promise a credit.
  const withinProrationWindow = Boolean(
    sub?.currentPeriodStart &&
    Date.now() - new Date(sub.currentPeriodStart).getTime() <= PRORATION_WINDOW_MS,
  )
  const hasRemainingPeriod = Boolean(
    isActive
    && sub?.currentPeriodEnd
    && new Date(sub.currentPeriodEnd).getTime() > Date.now()
    && withinProrationWindow,
  )
  const remainingRatio = hasRemainingPeriod && sub?.currentPeriodStart && sub?.currentPeriodEnd
    ? Math.min(1, Math.max(0,
        (new Date(sub.currentPeriodEnd).getTime() - Date.now()) /
        Math.max(1, new Date(sub.currentPeriodEnd).getTime() - new Date(sub.currentPeriodStart).getTime())
      ))
    : 0
  // Compute the existing cycle's total (matches whatever billingCycle the
  // current subscription was created under). Discount only applied when
  // current cycle is ANNUAL.
  const currentCycleKey: Duration = (sub?.billingCycle as Duration | undefined) ?? 'ANNUAL'
  const currentMonths = DURATION_MONTHS[currentCycleKey] ?? 12
  const currentCycleFactor = 1 - effectiveDiscountPct(currentCycleKey, Number(sub?.seatCount ?? 0)) / 100
  const currentCycleTotal = Number(sub?.pricePerSeat ?? 0)
    * currentMonths
    * Number(sub?.seatCount ?? 0)
    * currentCycleFactor
  const remainingCredit = Math.round(currentCycleTotal * remainingRatio * 100) / 100
  const isSameCycle = sub?.billingCycle === selectedDuration
  const selectedTotal = (() => {
    if (!hasRemainingPeriod) return planTotal
    if (isSameCycle) {
      const delta = Math.max(0, planTotal - currentCycleTotal)
      return Math.round(delta * remainingRatio * 100) / 100
    }
    return Math.max(0, Math.round((planTotal - remainingCredit) * 100) / 100)
  })()

  // ── Proceed to payment ────────────────────────────────────────────────────
  async function proceedToPayment() {
    setQr({ phase: 'loading' })
    try {
      const res = await fetch('/api/billing/qrph', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          billingCycle: selectedDuration,
          seatCount: effectiveSeatCount,
          pricePerSeat: selectedPricePerSeat,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to create payment')
        setQr({ phase: 'idle' })
        return
      }
      setQr({
        phase: 'qr',
        qrImage: json.qrImage,
        paymentIntentId: json.paymentIntentId,
        amountDue: json.amountDue,
        invoiceNo: json.invoiceNo,
        expiresAt: json.expiresAt,
      })
      startPolling(json.paymentIntentId, json.expiresAt)
    } catch {
      toast.error('Connection error — please try again')
      setQr({ phase: 'idle' })
    }
  }

  function closeModal() {
    stopPolling()
    setQr({ phase: 'idle' })
  }

  // ── Add seats to current cycle ────────────────────────────────────────────
  // Pro-rated by remaining cycle days; opens the same QR modal as the main
  // checkout, just with a different API + activation type. seatCount on
  // the subscription is incremented (not replaced) on payment success.
  async function addSeats() {
    if (seatsToAdd <= 0) {
      toast.error('Enter at least 1 seat to add')
      return
    }
    setAddingSeats(true)
    setQr({ phase: 'loading' })
    try {
      const res = await fetch('/api/billing/qrph/add-seats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ additionalSeats: seatsToAdd }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to start add-seats payment')
        setQr({ phase: 'idle' })
        return
      }
      setQr({
        phase: 'qr',
        qrImage: json.qrImage,
        paymentIntentId: json.paymentIntentId,
        amountDue: json.amountDue,
        invoiceNo: json.invoiceNo,
        expiresAt: json.expiresAt,
      })
      startPolling(json.paymentIntentId, json.expiresAt)
    } catch {
      toast.error('Connection error — please try again')
      setQr({ phase: 'idle' })
    } finally {
      setAddingSeats(false)
    }
  }

  if (loading) {
    return (
      <div className="min-w-0 space-y-6">
        <SettingsTabs />
        <div className="flex items-center justify-center h-64">
          <AppSpinner size="md" />
        </div>
      </div>
    )
  }
  // Failure state — visible so the page never silently renders blank.
  // Most common case: SUPER_ADMIN viewing without active impersonation,
  // which the API rejects with code='NO_COMPANY_CONTEXT'.
  if (!data || !sub) {
    const isNoCompany = loadError?.code === 'NO_COMPANY_CONTEXT'
    return (
      <div className="min-w-0 space-y-6">
        <SettingsTabs />
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-8 max-w-2xl">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-700 flex-shrink-0" />
            <div className="space-y-3 flex-1">
              <div>
                <h2 className="font-medium text-amber-900 text-base">
                  {isNoCompany ? 'No company selected' : 'Couldn’t load billing'}
                </h2>
                <p className="text-sm text-amber-800 mt-1">
                  {isNoCompany
                    ? "You're signed in as a system admin without an active impersonation session. The billing page is company-scoped — impersonate a company first to view their subscription."
                    : (loadError?.message ?? 'Something went wrong loading your billing data.')}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {isNoCompany && (
                  <Link
                    href="/admin/companies"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                    style={{ background: '#ff5900' }}
                  >
                    Pick a company
                  </Link>
                )}
                <button
                  type="button"
                  onClick={loadData}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-300 text-amber-900 hover:bg-amber-100"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Retry
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-w-0 space-y-6">
      <SettingsTabs />
      <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#162d54]">Billing & Subscription</h1>
          <p className="text-sm text-slate-500 mt-1">Pay via GCash or Maya QR code — instant confirmation.</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* ── Trial / Expired banner ── */}
      {(isOnTrial || isExpired) && (
        <div className={`rounded-2xl px-5 py-4 flex items-start gap-4 border ${isExpired ? 'bg-red-50 border-red-200' : 'bg-[#dce5f7] border-[#AAB7B7]'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isExpired ? 'bg-red-100' : 'bg-[#c4d9ff]'}`}>
            {isExpired ? <AlertCircle className="w-5 h-5 text-red-600" /> : <Clock className="w-5 h-5 text-[var(--brand-primary)]" />}
          </div>
          <div className="flex-1">
            <p className={`font-medium text-sm ${isExpired ? 'text-red-700' : 'text-primary'}`}>
              {isExpired ? (sub.plan === 'TRIAL' ? 'Your free trial has ended' : 'Your subscription has expired - not renewed') : `${data.daysLeft} day${data.daysLeft === 1 ? '' : 's'} left in your free trial`}
            </p>
            <p className={`text-xs mt-0.5 ${isExpired ? 'text-red-600' : 'text-slate-600'}`}>
              Subscribe now to keep payroll and attendance features running.
            </p>
          </div>
        </div>
      )}

      {/* ── Billing credit balance ── */}
      {creditBalance > 0 && (
        <div className="rounded-2xl px-5 py-4 flex items-start gap-4 border bg-emerald-50 border-emerald-200">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-emerald-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm text-emerald-900">
              You have {fmt(creditBalance)} in billing credit
            </p>
            <p className="text-xs mt-0.5 text-emerald-800">
              Earned from mid-cycle employee deactivations. Applied automatically
              to your next paid invoice (renewal or added seats).
            </p>
          </div>
        </div>
      )}

      {/* ── Over-seat banner ── */}
      {unbilledSeats > 0 && (
        <div className="rounded-2xl px-5 py-4 border bg-amber-50 border-amber-200 space-y-3">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-amber-100">
              <AlertCircle className="w-5 h-5 text-amber-700" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm text-amber-900">
                Access of the following {unbilledSeats === 1 ? 'employee has' : `${unbilledSeats} employees have`} been paused
              </p>
              <p className="text-xs mt-0.5 text-amber-800">
                You have <strong>{employeeCount}</strong> active {employeeCount === 1 ? 'employee' : 'employees'} but
                only <strong>{Number(sub?.seatCount ?? 0)}</strong> paid {Number(sub?.seatCount ?? 0) === 1 ? 'seat' : 'seats'}.
                Please purchase additional seats below to reactivate their portal access.
                The seat quantity is pre-filled to match your current headcount.
              </p>
            </div>
          </div>
          {data.pausedEmployees && data.pausedEmployees.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-white overflow-hidden sm:ml-14">
              <div className="px-3 py-1.5 bg-amber-50 border-b border-amber-200">
                <p className="text-[11px] font-medium tracking-wide text-amber-800">
                  Paused employees ({data.pausedEmployees.length})
                </p>
              </div>
              <ul className="divide-y divide-amber-100">
                {data.pausedEmployees.map(e => (
                  <li key={e.id} className="px-3 py-2 flex items-center gap-3 text-xs">
                    <span className="inline-flex w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                    <span className="font-semibold text-[#162d54]">{e.fullName}</span>
                    <span className="text-slate-400 font-mono ml-auto">{e.employeeNo}</span>
                  </li>
                ))}
              </ul>
              <p className="px-3 py-1.5 bg-amber-50 border-t border-amber-200 text-[10px] text-amber-700">
                Portal access automatically restores once the company is within paid seat capacity.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── Add seats to current cycle ── */}
      {/* ── Current plan card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-100 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(46,65,86,0.12)' }}>
              <CreditCard className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
            </div>
            <div>
              <p className="font-medium text-[#162d54]">Current Plan</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {isOnTrial && `Free Trial — expires ${sub.trialEndsAt ? format(new Date(sub.trialEndsAt), 'MMM dd, yyyy') : ''}`}
                {isActive && sub.currentPeriodEnd && `${DURATION_SHORT[(sub.billingCycle as Duration) ?? 'ANNUAL'] ?? 'Annual'} — renews ${format(new Date(sub.currentPeriodEnd), 'MMM dd, yyyy')}`}
                {isExpired && 'Expired — please subscribe'}
              </p>
            </div>
          </div>
          <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${isOnTrial ? 'bg-[#c4d9ff] text-primary' : isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
            {isOnTrial ? 'Free Trial' : isActive ? 'Active' : sub.status === 'CANCELLED' ? 'Cancelled' : sub.status === 'PAST_DUE' ? 'Past due' : 'Expired'}
          </span>
        </div>
        <div className="p-5 sm:p-6 grid grid-cols-2 xl:grid-cols-4 gap-5 bg-slate-50/40">
          <div>
            <p className="text-xs text-slate-400 font-medium mb-1">Active Employees</p>
            <div className="flex items-baseline gap-1">
              <Users className="w-4 h-4 text-slate-400 mt-0.5" />
              <p className="text-xl font-semibold text-[#162d54]">{employeeCount}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium mb-1">Subscribed Seats</p>
            <p className="text-xl font-semibold text-[#162d54]">{sub.seatCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium mb-1">Rate / Employee</p>
            <p className="text-xl font-semibold text-[#162d54]">{fmt(sub.pricePerSeat)}<span className="text-xs font-medium text-slate-400">/mo</span></p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium mb-1">Est. Monthly Cost</p>
            <p className="text-xl font-semibold" style={{ color: 'var(--brand-primary)' }}>{fmt(data.estimatedMonthly)}</p>
          </div>
        </div>
      </div>


      {/* Only shown on ACTIVE subscriptions. Lets HR top up seats mid-cycle
          without restarting the whole subscription period. Cost is the
          per-seat-per-month rate × number of cycle months × the fraction
          of the cycle that's still remaining, with the same discount the
          parent cycle was bought under (0% for 3M/6M, 20% for annual). */}
      {isActive && addSeatsCost && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <h3 className="text-base font-medium text-[#162d54]">Add seats to current plan</h3>
            <span className="ml-auto text-xs text-slate-500">
              {addSeatsCost.daysRemaining} day{addSeatsCost.daysRemaining === 1 ? '' : 's'} remaining
            </span>
          </div>
          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 tracking-wide">Seats to add</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-2 w-full min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                {unbilledSeats > 0 && (
                  <p className="text-xs text-amber-700 mt-1">
                    Pre-filled to {unbilledSeats} to cover your unbilled employee{unbilledSeats === 1 ? '' : 's'}.
                  </p>
                )}
                {unbilledSeats === 0 && (
                  <p className="text-xs text-slate-400 mt-1">
                    No unbilled employees right now — add seats ahead of time so new hires aren&apos;t blocked.
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 space-y-1.5">
                <p className="font-medium text-slate-700 mb-2">Cost preview</p>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span>Per-seat rate</span>
                  <span className="font-medium text-primary">{fmt(addSeatsCost.subPricePerSeat)} / month</span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span>Cycle length</span>
                  <span className="font-medium text-primary">
                    {addSeatsCost.cycleMonths} month{addSeatsCost.cycleMonths === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <span>Pro-rated to cycle remaining</span>
                  <span className="font-medium text-primary">{addSeatsCost.daysRemaining} days</span>
                </div>
                {addSeatsCost.discountPct > 0 && (
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-700 text-xs">
                    <span>Prepay discount</span>
                    <span className="font-medium">−{addSeatsCost.discountPct.toFixed(0)}% (−{fmt(addSeatsCost.discountAmount)})</span>
                  </div>
                )}
                {creditBalance > 0 && (
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-700 text-xs">
                    <span>Billing credit applied</span>
                    <span className="font-medium">−{fmt(Math.min(creditBalance, addSeatsCost.total))}</span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-2 mt-1 flex flex-wrap justify-between gap-x-4 gap-y-1 text-base">
                  <span className="font-medium text-[#162d54]">Amount Due Now</span>
                  <span className="font-semibold text-primary text-lg">
                    {fmt(Math.max(0, addSeatsCost.total - Math.min(creditBalance, addSeatsCost.total)))}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Seats are added to your current cycle and expire alongside it.
                  Cycle period is unchanged.
                </p>
              </div>
            </div>
            <div className="flex flex-col justify-between gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center flex flex-col items-center gap-3">
                <img src={globalPath("/qrph-logo.svg")} alt="QR Ph" className="h-10 w-auto" />
                <div>
                  <p className="font-medium text-slate-700 text-sm">Pay via QR Ph</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Same payment flow as your subscription. Scan to confirm.
                  </p>
                </div>
              </div>
              <button
                onClick={addSeats}
                disabled={addingSeats || seatsToAdd <= 0 || addSeatsCost.total <= 0}
                className="w-full py-3.5 rounded-xl font-medium text-sm text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-50"
                style={{ background: '#ff5900' }}
              >
                {addingSeats
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <QrCode className="w-4 h-4" />}
                Pay to add {seatsToAdd} seat{seatsToAdd === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Plan tier selection ── */}
      <div>
        <h2 className="text-base font-medium text-[#162d54] mb-4">Choose Plan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { price: STANDARD_PRICE as 50, label: 'Basic', desc: 'Core HR, payroll, and attendance' },
            { price: PRO_PRICE as 100, label: 'Pro', desc: 'Includes screen capture, recruitment, onboarding, performance, disciplinary, overtime, and offboarding' },
          ].map(({ price, label, desc }) => (
            <button
              key={price}
              type="button"
              aria-pressed={selectedPricePerSeat === price}
              onClick={() => setSelectedPricePerSeat(price)}
              className={`rounded-2xl border-2 p-5 text-left transition-all ${selectedPricePerSeat === price ? 'border-[#ff5900] bg-orange-50/60 shadow-sm' : 'border-slate-200 bg-white hover:border-orange-200'}`}
            >
              <p className="font-semibold text-[#162d54] text-lg">{label}</p>
              <p className="text-xs text-slate-500 mt-1">{desc}</p>
              <p className="mt-3 text-sm font-semibold text-slate-700">₱{price} / employee / month</p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Checkout card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-medium text-[#162d54]">Checkout</h3>
          {planDiscountPct > 0 && (
            <span className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full text-white" style={{ background: '#ff5900' }}>
              <Star className="w-2.5 h-2.5 fill-white" /> {planDiscountPct}% {DURATION_SHORT[selectedDuration].toUpperCase()} DISCOUNT
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left — seats + summary */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 tracking-wide">Subscription Duration</label>
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value as Duration)}
                className="mt-2 w-full min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                {(['3_MONTH', '6_MONTH', 'ANNUAL'] as Duration[]).map((d) => {
                  const pct = effectiveDiscountPct(d, effectiveSeatCount)
                  const base = d === '3_MONTH' ? '3 Months' : d === '6_MONTH' ? '6 Months' : '1 Year'
                  return (
                    <option key={d} value={d}>{base}{pct > 0 ? ` — ${pct}% off` : ''}</option>
                  )
                })}
              </select>
              <p className="text-xs text-slate-400 mt-1">
                {planDiscountPct > 0
                  ? `Prepay ${selectedMonths} months, save ${planDiscountPct}% per seat.`
                  : `Prepay ${selectedMonths} months at the regular monthly rate.`}
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 tracking-wide">Quantity (Seats)</label>
              <input
                type="number"
                min={Math.max(1, employeeCount)}
                value={seatCount}
                onChange={(e) => setSeatCount(Math.max(employeeCount, Number(e.target.value) || employeeCount))}
                className="mt-2 w-full min-h-11 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <p className="text-xs text-slate-400 mt-1">Minimum: {employeeCount} active employee{employeeCount !== 1 ? 's' : ''}</p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 space-y-1.5">
              <p className="font-medium text-slate-700 mb-2">{DURATION_SHORT[selectedDuration]} Plan Summary</p>
              {isVolumeTier && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-emerald-800">
                    Volume pricing — {effectiveSeatCount} seats (100+): {planDiscountPct}% off this plan
                  </span>
                </div>
              )}
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                <span>Rate</span>
                <span className="font-medium text-primary">{fmt(pricePerMonthAfterDiscount)} / seat / month</span>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                <span>Plan total ({effectiveSeatCount} seats × {selectedMonths} {selectedMonths === 1 ? 'month' : 'months'})</span>
                <span className="font-medium text-primary">{fmt(planTotal)}</span>
              </div>
              {planDiscountPct > 0 && (
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-600 text-xs">
                  <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{isVolumeTier ? 'Volume discount (100+ seats)' : 'Prepay discount'}</span>
                  <span className="font-medium">−{planDiscountPct}%</span>
                </div>
              )}
              {planSavings > 0 && (
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-600 text-xs">
                  <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />You save (vs. full price)</span>
                  <span className="font-medium">{fmt(planSavings)}</span>
                </div>
              )}
              {hasRemainingPeriod && remainingCredit > 0 && (
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-700">
                  <span>Current plan credit</span>
                  <span className="font-medium">−{fmt(remainingCredit)}</span>
                </div>
              )}
              {creditBalance > 0 && (
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-emerald-700">
                  <span>Billing credit applied</span>
                  <span className="font-medium">−{fmt(Math.min(creditBalance, selectedTotal))}</span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2 mt-1 flex flex-wrap justify-between gap-x-4 gap-y-1 text-base">
                <span className="font-medium text-[#162d54]">Amount Due Now</span>
                <span className="font-semibold text-primary text-lg">
                  {fmt(Math.max(0, selectedTotal - Math.min(creditBalance, selectedTotal)))}
                </span>
              </div>
            </div>
          </div>

          {/* Right — payment info + CTA */}
          <div className="flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center flex flex-col items-center gap-3">
              <img src={globalPath("/qrph-logo.svg")} alt="QR Ph" className="h-10 w-auto" />
              <div>
                <p className="font-medium text-slate-700 text-sm">Pay via QR Ph</p>
                <p className="text-xs text-slate-500 mt-1">Supports GCash, Maya, and any QR Ph-enabled bank app. Scan and confirm payment instantly.</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                {['GCash', 'Maya', 'BPI', 'BDO', 'UnionBank'].map((b) => (
                  <span key={b} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">{b}</span>
                ))}
              </div>
            </div>

            <button
              onClick={proceedToPayment}
              disabled={selectedTotal <= 0}
              className="w-full py-3.5 rounded-xl font-medium text-sm text-white flex items-center justify-center gap-2 transition-opacity disabled:opacity-50"
              style={{ background: '#ff5900' }}
            >
              <QrCode className="w-4 h-4" />
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>

      {/* ── Invoice History ── */}
      <div>
        <h2 className="text-base font-medium text-[#162d54] mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" /> Invoice History
        </h2>
        {invoices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 py-12 text-center">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-400 font-medium">No invoices yet</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3.5 text-xs font-medium text-slate-500 tracking-wide">Invoice</th>
                  <th className="text-left px-4 py-3.5 text-xs font-medium text-slate-500 tracking-wide hidden sm:table-cell">Period</th>
                  <th className="text-left px-4 py-3.5 text-xs font-medium text-slate-500 tracking-wide hidden md:table-cell">Payment</th>
                  <th className="text-right px-4 py-3.5 text-xs font-medium text-slate-500 tracking-wide">Amount</th>
                  <th className="text-center px-4 py-3.5 text-xs font-medium text-slate-500 tracking-wide">Status</th>
                  <th className="text-right px-5 py-3.5 text-xs font-medium text-slate-500 tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#162d54] text-sm">{invoice.invoiceNo}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{format(new Date(invoice.createdAt), 'MMM dd, yyyy')}</p>
                    </td>
                    <td className="px-4 py-4 hidden sm:table-cell text-xs text-slate-600">
                      {format(new Date(invoice.periodStart), 'MMM dd')} – {format(new Date(invoice.periodEnd), 'MMM dd, yyyy')}
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell text-xs text-slate-600">{invoice.paymentMethodLabel ?? '—'}</td>
                    <td className="px-4 py-4 text-right font-medium text-[#162d54]">{fmt(invoice.total)}</td>
                    <td className="px-4 py-4 text-center">
                      <span className={`inline-block text-[10px] font-medium px-2.5 py-1 rounded-full ${
                        invoice.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' :
                        invoice.status === 'VOID' ? 'bg-slate-100 text-slate-500' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/billing/invoices/${invoice.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── QR Payment Modal ── */}
      {qr.phase !== 'idle' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,.65)', backdropFilter: 'blur(6px)' }}
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">

            {/* Loading */}
            {qr.phase === 'loading' && (
              <div className="flex flex-col items-center justify-center gap-4 py-16 px-8">
                <AppSpinner size="md" />
                <p className="font-medium text-slate-700">Generating QR code…</p>
                <p className="text-xs text-slate-400 text-center">Generating your QR code…</p>
              </div>
            )}

            {/* QR Code */}
            {qr.phase === 'qr' && (
              <>
                <div className="px-6 pt-6 pb-4 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3" style={{ background: 'rgba(46,65,86,.1)' }}>
                    <QrCode className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
                  </div>
                  <h2 className="text-lg font-semibold text-[#162d54]">Scan to Pay</h2>
                  <p className="text-xs text-slate-500 mt-1">Use GCash, Maya, or any QR Ph-enabled bank app</p>
                </div>

                {/* QR image */}
                <div className="flex justify-center px-6">
                  {qr.qrImage ? (
                    <img
                      src={globalPath(qr.qrImage)}
                      alt="QR Ph payment code"
                      className="w-56 h-56 rounded-2xl border-2 border-slate-200 bg-white p-1"
                    />
                  ) : (
                    <div className="w-56 h-56 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center bg-slate-50">
                      <p className="text-xs text-slate-400 text-center px-4">QR image unavailable.<br/>Please try again.</p>
                    </div>
                  )}
                </div>

                {/* Amount + invoice */}
                <div className="mx-6 mt-4 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-center">
                  <p className="text-xs text-slate-500">Amount Due</p>
                  <p className="text-2xl font-semibold text-[#162d54] mt-0.5">{fmt(qr.amountDue)}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Invoice {qr.invoiceNo}</p>
                </div>

                {/* Status + countdown */}
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Waiting for payment…
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-medium ${countdown < 5 * 60 * 1000 ? 'text-red-500' : 'text-slate-500'}`}>
                    <TimerReset className="w-3.5 h-3.5" />
                    {fmtCountdown(countdown)}
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    onClick={closeModal}
                    className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {/* Success */}
            {qr.phase === 'success' && (
              <div className="flex flex-col items-center gap-4 py-12 px-8 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#162d54]">Payment Confirmed!</h2>
                  <p className="text-sm text-slate-500 mt-1">Your subscription is now active.</p>
                  {qr.invoiceNo && <p className="text-xs text-slate-400 mt-1">Invoice {qr.invoiceNo}</p>}
                </div>
                <button
                  onClick={closeModal}
                  className="w-full py-3 rounded-xl font-medium text-sm text-white mt-2"
                  style={{ background: '#ff5900' }}
                >
                  Done
                </button>
              </div>
            )}

            {/* Expired */}
            {qr.phase === 'expired' && (
              <div className="flex flex-col items-center gap-4 py-12 px-8 text-center">
                <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
                  <TimerReset className="w-9 h-9 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#162d54]">QR Expired</h2>
                  <p className="text-sm text-slate-500 mt-1">The QR code has expired. Please generate a new one.</p>
                </div>
                <div className="flex gap-3 w-full mt-2">
                  <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button
                    onClick={proceedToPayment}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white"
                    style={{ background: '#ff5900' }}
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* Failed */}
            {qr.phase === 'failed' && (
              <div className="flex flex-col items-center gap-4 py-12 px-8 text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-9 h-9 text-red-500" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#162d54]">Payment Failed</h2>
                  <p className="text-sm text-slate-500 mt-1">The payment was declined or cancelled.</p>
                </div>
                <div className="flex gap-3 w-full mt-2">
                  <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50">
                    Cancel
                  </button>
                  <button
                    onClick={proceedToPayment}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white"
                    style={{ background: '#ff5900' }}
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
      </div>
    </div>
  )
}
