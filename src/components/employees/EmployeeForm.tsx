'use client'
import styles from './EmployeeForm.module.css'
import { AppSpinner } from '@/components/ui/AppSpinner'


import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Loader2, Save, CalendarDays, Plus, Trash2, UserRound, BriefcaseBusiness, Wallet, ShieldCheck, HeartPulse, Settings2, ChevronRight } from 'lucide-react'
import { DatePicker } from '@/components/ui/date-picker'
import { EmployeePortalAccess } from '@/components/employees/EmployeePortalAccess'

const employeeSchema = z.object({
  employeeNo: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  firstName: z.string().min(1, 'Required'),
  middleName: z.string().optional(),
  suffix: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  birthDate: z.string().min(1, 'Required'),
  birthPlace: z.string().optional(),
  civilStatus: z.enum(['SINGLE', 'MARRIED', 'WIDOWED', 'LEGALLY_SEPARATED']).optional().default('SINGLE'),
  nationality: z.string().optional().default('Filipino'),
  religion: z.string().optional(),
  personalEmail: z.string().email().optional().or(z.literal('')),
  workEmail: z.string().email().optional().or(z.literal('')),
  mobileNo: z.string().optional(),
  phoneNo: z.string().optional(),
  presentAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  sssNo: z.string().optional(),
  tinNo: z.string().optional(),
  philhealthNo: z.string().optional(),
  pagibigNo: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactRelation: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  departmentId: z.string().optional(),
  positionId: z.string().optional(),
  directManagerId: z.string().optional(),
  employmentStatus: z.enum(['PROBATIONARY', 'REGULAR', 'CONTRACTUAL', 'PROJECT_BASED', 'PART_TIME', 'RESIGNED', 'TERMINATED', 'RETIRED']).default('PROBATIONARY'),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACTUAL']).default('FULL_TIME'),
  hireDate: z.string().min(1, 'Required'),
  regularizationDate: z.string().optional(),
  rateType: z.enum(['MONTHLY', 'DAILY', 'HOURLY']).default('MONTHLY'),
  basicSalary: z.coerce.number().positive('Must be positive'),
  payFrequency: z.enum(['SEMI_MONTHLY', 'MONTHLY', 'WEEKLY', 'DAILY']).default('SEMI_MONTHLY'),
  workScheduleId: z.string().optional(),
  dayOffDays: z.array(z.number().int().min(0).max(6)).optional(),
  bankName: z.string().optional(),
  bankAccountNo: z.string().optional(),
  bankBic: z.string().optional(),
  isExemptFromTax: z.boolean().default(false),
  isMinimumWageEarner: z.boolean().default(false),
  disableRestDayPremium: z.boolean().default(false),
  disableNightDifferential: z.boolean().default(false),
  disableHolidayPay: z.boolean().default(false),
  disableEarlyInOt: z.boolean().default(false),
  disableBeyondScheduleOt: z.boolean().default(false),
  disableLateDeduction: z.boolean().default(false),
  disableUndertimeDeduction: z.boolean().default(false),
  trackTime: z.boolean().default(false),
  fingerprintExempt: z.boolean().default(false),
  geofenceExempt: z.boolean().default(false),
  selfieExempt: z.boolean().default(false),
  sssEnabled: z.boolean().default(true),
  philhealthEnabled: z.boolean().default(true),
  pagibigEnabled: z.boolean().default(true),
  withholdingTaxEnabled: z.boolean().default(true),
  notes: z.string().optional(),
})

type EmployeeFormData = z.infer<typeof employeeSchema>
type EmployeeFormInput = z.input<typeof employeeSchema>
type ScheduleMode = 'FIXED' | 'FLEXIBLE'

interface Props {
  departments: { id: string; name: string }[]
  positions: { id: string; title: string }[]
  workSchedules: { id: string; name: string; scheduleType?: string }[]
  defaultValues?: Partial<EmployeeFormData>
  employeeId?: string
  hasPortalUser?: boolean
}

const sectionDesign: Record<string, {icon: typeof UserRound; description: string}> = {
  personal: {icon: UserRound, description: 'Identity & contact details'},
  employment: {icon: BriefcaseBusiness, description: 'Role, team & work schedule'},
  compensation: {icon: Wallet, description: 'Pay, earnings & deductions'},
  government: {icon: ShieldCheck, description: 'Statutory identification'},
  emergency: {icon: HeartPulse, description: 'Emergency contact details'},
  leaves: {icon: CalendarDays, description: 'Annual leave entitlements'},
  settings: {icon: Settings2, description: 'Employee portal access'},
}

// Defined outside EmployeeForm so its identity is stable across re-renders.
// Defining it inside would cause React to unmount/remount inputs on every
// keystroke (new function ref = new component type = focus lost).
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function EmployeeForm({ departments: initialDepartments, positions: initialPositions, workSchedules, defaultValues, employeeId, hasPortalUser = false }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [managers, setManagers] = useState<{ id: string; firstName: string; lastName: string; employeeNo: string }[]>([])
  const [showScheduleSetupModal, setShowScheduleSetupModal] = useState(false)
  const [createdEmployeeId, setCreatedEmployeeId] = useState<string | null>(null)
  const [createdEmployeeName, setCreatedEmployeeName] = useState('')
  const [scheduleSetupMode, setScheduleSetupMode] = useState<ScheduleMode>('FIXED')
  const [editScheduleMode, setEditScheduleMode] = useState<ScheduleMode>('FIXED')

  // Local copies so newly created departments/positions appear immediately
  const [departments, setDepartments] = useState(initialDepartments)
  const [positions, setPositions] = useState(initialPositions)

  // Quick-add department dialog
  const [deptDialogOpen, setDeptDialogOpen] = useState(false)
  const [newDeptName, setNewDeptName] = useState('')
  const [savingDept, setSavingDept] = useState(false)

  // Quick-add position dialog
  const [posDialogOpen, setPosDialogOpen] = useState(false)
  const [newPosTitle, setNewPosTitle] = useState('')
  const [savingPos, setSavingPos] = useState(false)

  async function handleAddDepartment() {
    if (!newDeptName.trim()) return
    setSavingDept(true)
    try {
      const res = await fetch('/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newDeptName.trim() }),
      })
      if (!res.ok) throw new Error('Failed to create department')
      const dept = await res.json()
      setDepartments(prev => [...prev, { id: dept.id, name: dept.name }])
      setValue('departmentId', dept.id)
      setDeptDialogOpen(false)
      setNewDeptName('')
      toast.success(`Department "${dept.name}" created`)
    } catch {
      toast.error('Failed to create department')
    } finally {
      setSavingDept(false)
    }
  }

  async function handleAddPosition() {
    if (!newPosTitle.trim()) return
    setSavingPos(true)
    try {
      const res = await fetch('/api/positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newPosTitle.trim() }),
      })
      if (!res.ok) throw new Error('Failed to create position')
      const pos = await res.json()
      setPositions(prev => [...prev, { id: pos.id, title: pos.title }])
      setValue('positionId', pos.id)
      setPosDialogOpen(false)
      setNewPosTitle('')
      toast.success(`Position "${pos.title}" created`)
    } catch {
      toast.error('Failed to create position')
    } finally {
      setSavingPos(false)
    }
  }
  const isCreate = !employeeId

  const tabs = useMemo(() => {
    if (isCreate) {
      return [
        { value: 'personal', label: 'Personal' },
        { value: 'employment', label: 'Employment' },
        { value: 'compensation', label: 'Compensation' },
        { value: 'government', label: "Gov't IDs" },
        { value: 'emergency', label: 'Emergency' },
        { value: 'settings', label: 'Settings' },
      ]
    }

    return [
      { value: 'personal', label: 'Personal' },
      { value: 'employment', label: 'Employment' },
      { value: 'compensation', label: 'Compensation' },
      { value: 'government', label: "Gov't IDs" },
      { value: 'emergency', label: 'Emergency' },
      { value: 'leaves', label: 'Leaves' },
      { value: 'settings', label: 'Settings' },
    ]
  }, [isCreate])

  const [activeTab, setActiveTab] = useState(tabs[0]?.value ?? 'personal')
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('tab')
    if (requested && tabs.some(tab => tab.value === requested)) setActiveTab(requested)
  }, [tabs])
  useEffect(() => {
    if (activeTab !== 'compensation') return
    const target = window.location.hash.slice(1)
    if (!['basic-pay', 'additional-earnings', 'deductions'].includes(target)) return
    const frame = requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [activeTab])

const lastTab = tabs[tabs.length - 1]?.value ?? 'settings'

  // Leave allocations state
  interface LeaveTypeItem { id: string; name: string; code: string; daysEntitled: number; isMandatory: boolean; genderRestriction?: string | null }
  interface LeaveBalanceItem { id: string; leaveTypeId: string; entitled: number; used: number; pending: number }
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeItem[]>([])
  const [leaveAllocations, setLeaveAllocations] = useState<Record<string, { enabled: boolean; entitled: number }>>({})
  const [leavesLoading, setLeavesLoading] = useState(false)
  const [leavesSaving, setLeavesSaving] = useState(false)
  const [leavesLoaded, setLeavesLoaded] = useState(false)
  type IncomeTypeItem = {
    id: string
    name: string
    code?: string | null
    mode: 'FIXED' | 'VARIABLE'
    isTaxable: boolean
    defaultAmount: number
    assigned?: boolean
    fixedAmount?: number
  }
  const [companyIncomeTypes, setCompanyIncomeTypes] = useState<IncomeTypeItem[]>([])
  const [incomeAssignments, setIncomeAssignments] = useState<Record<string, { assigned: boolean; fixedAmount: number }>>({})
  const [incomeAssignmentsLoading, setIncomeAssignmentsLoading] = useState(false)
  const [otherDeductions, setOtherDeductions] = useState<{ label: string; amount: number }[]>([])
  const [otherDeductionsLoading, setOtherDeductionsLoading] = useState(false)

  function shouldDisableLeaveByGender(lt: { code: string; name: string; genderRestriction?: string | null }, gender?: EmployeeFormData['gender']) {
    if (!gender) return false
    if (lt.genderRestriction && lt.genderRestriction !== gender) return true
    const code = (lt.code || '').toLowerCase()
    const name = (lt.name || '').toLowerCase()
    const isVawc = code.includes('vawc') || name.includes('vawc')
    const isMaternity = code.includes('maternity') || name.includes('maternity')
    const isPaternity = code.includes('paternity') || name.includes('paternity')

    if (gender === 'MALE') return isVawc || isMaternity
    if (gender === 'FEMALE') return isPaternity
    return false
  }

  async function loadLeaveAllocations(force = false) {
    if (!employeeId || (leavesLoaded && !force)) return
    setLeavesLoading(true)
    try {
      const res = await fetch(`/api/employees/${employeeId}/leave-balances`)
      const data = await res.json()
      setLeaveTypes(data.leaveTypes ?? [])
      const hasAnyBalance = (data.balances ?? []).length > 0
      const map: Record<string, { enabled: boolean; entitled: number }> = {}
      for (const lt of (data.leaveTypes ?? [])) {
        const bal = (data.balances ?? []).find((b: LeaveBalanceItem) => b.leaveTypeId === lt.id)
        map[lt.id] = bal
          ? { enabled: true, entitled: Number(bal.entitled) }
          : {
              enabled: hasAnyBalance ? false : !shouldDisableLeaveByGender(lt, watch('gender')),
              entitled: lt.daysEntitled,
            }
      }
      setLeaveAllocations(map)
      setLeavesLoaded(true)
    } finally {
      setLeavesLoading(false)
    }
  }

  // Persist the current leave allocations for a given employee. Used by both the
  // dedicated "Save Leaves" button and the main employee submit so edits aren't
  // lost when the user saves the profile without clicking the leaves button.
  async function persistLeaveAllocations(targetId: string): Promise<boolean> {
    // Nothing to persist if the leaves tab was never opened/loaded for this edit.
    if (!leavesLoaded) return true
    const allocations = Object.entries(leaveAllocations).map(([leaveTypeId, v]) => ({
      leaveTypeId,
      entitled: v.entitled,
      enabled: v.enabled,
    }))
    if (allocations.length === 0) return true
    const res = await fetch(`/api/employees/${targetId}/leave-balances`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ allocations }),
    })
    return res.ok
  }

  async function saveLeaveAllocations() {
    if (!employeeId) return
    setLeavesSaving(true)
    try {
      const ok = await persistLeaveAllocations(employeeId)
      if (ok) {
        toast.success('Leave allocations saved')
        await loadLeaveAllocations(true) // force a fresh reload so the UI matches the DB
      } else {
        toast.error('Failed to save leave allocations')
      }
    } finally {
      setLeavesSaving(false)
    }
  }

  async function loadIncomeAssignments() {
    if (!employeeId) return
    setIncomeAssignmentsLoading(true)
    try {
      const res = await fetch(`/api/employees/${employeeId}/income-assignments`)
      if (!res.ok) {
        setIncomeAssignments({})
        return
      }
      const data = await res.json()
      const types = (data.incomeTypes ?? []) as IncomeTypeItem[]
      setCompanyIncomeTypes(types)
      const map: Record<string, { assigned: boolean; fixedAmount: number }> = {}
      for (const type of types) {
        map[type.id] = {
          assigned: Boolean(type.assigned),
          fixedAmount: Number(type.fixedAmount ?? type.defaultAmount ?? 0),
        }
      }
      setIncomeAssignments(map)
    } finally {
      setIncomeAssignmentsLoading(false)
    }
  }

  async function loadOtherDeductions() {
    if (!employeeId) return
    setOtherDeductionsLoading(true)
    try {
      const res = await fetch(`/api/employees/${employeeId}/deductions`)
      if (!res.ok) { setOtherDeductions([]); return }
      const data = await res.json()
      setOtherDeductions(((data.deductions ?? []) as { label: string; amount: number }[]).map(d => ({ label: d.label, amount: Number(d.amount) })))
    } finally {
      setOtherDeductionsLoading(false)
    }
  }

  async function persistOtherDeductions(targetEmployeeId: string) {
    const rows = otherDeductions.filter(d => d.label.trim().length > 0)
    const res = await fetch(`/api/employees/${targetEmployeeId}/deductions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deductions: rows.map(d => ({ label: d.label.trim(), amount: Number(d.amount) || 0, isActive: true })) }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Failed to save employee other deductions')
    }
  }

  async function persistIncomeAssignments(targetEmployeeId: string) {
    if (companyIncomeTypes.length === 0) return
    const assignments = companyIncomeTypes.map(type => ({
      incomeTypeId: type.id,
      isActive: Boolean(incomeAssignments[type.id]?.assigned),
      fixedAmount: type.mode === 'FIXED' ? Number(incomeAssignments[type.id]?.fixedAmount ?? type.defaultAmount ?? 0) : null,
    }))
    const res = await fetch(`/api/employees/${targetEmployeeId}/income-assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignments }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Failed to save employee income setup')
    }
  }

  const form = useForm<EmployeeFormData, unknown, EmployeeFormInput>({
    resolver: zodResolver(employeeSchema) as never,
    defaultValues: {
      nationality: 'Filipino',
      civilStatus: 'SINGLE',
      gender: 'MALE',
      employmentStatus: 'PROBATIONARY',
      employmentType: 'FULL_TIME',
      rateType: 'MONTHLY',
      payFrequency: 'SEMI_MONTHLY',
      isExemptFromTax: false,
      isMinimumWageEarner: false,
      disableRestDayPremium: false,
      disableNightDifferential: false,
      disableHolidayPay: false,
      disableEarlyInOt: false,
      disableBeyondScheduleOt: false,
      disableLateDeduction: false,
      disableUndertimeDeduction: false,
      trackTime: false,
      fingerprintExempt: false,
      geofenceExempt: false,
      selfieExempt: false,
      sssEnabled: true,
      philhealthEnabled: true,
      pagibigEnabled: true,
      withholdingTaxEnabled: true,
      ...defaultValues,
    },
  })

  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty } } = form

  useEffect(() => {
    let active = true
    async function loadManagers() {
      try {
        const res = await fetch('/api/employees?limit=200')
        const data = await res.json()
        const list = (data.employees ?? []) as { id: string; firstName: string; lastName: string; employeeNo: string }[]
        const filtered = employeeId ? list.filter(e => e.id !== employeeId) : list
        if (active) setManagers(filtered)
      } catch {
        // ignore
      }
    }
    loadManagers()
    return () => { active = false }
  }, [employeeId])

  useEffect(() => {
    if (employeeId) void loadIncomeAssignments()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId])

  useEffect(() => {
    if (employeeId) void loadOtherDeductions()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId])

  useEffect(() => {
    if (isCreate) return
    // No workScheduleId → employee is on flexible scheduling (no fixed template)
    if (!defaultValues?.workScheduleId) {
      setEditScheduleMode('FLEXIBLE')
      return
    }
    const selectedSchedule = workSchedules.find(s => s.id === defaultValues.workScheduleId)
    setEditScheduleMode(selectedSchedule?.scheduleType === 'FLEXITIME' ? 'FLEXIBLE' : 'FIXED')
  }, [defaultValues?.workScheduleId, isCreate, workSchedules])

  async function onSubmit(data: EmployeeFormData) {
    setSaving(true)
    try {
      const url = employeeId ? `/api/employees/${employeeId}` : '/api/employees'
      const method = employeeId ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        // Hard seat-limit hit (POST /api/employees returns 402 with this
        // code when activeCount would exceed paidSeats). Route the user
        // to the billing page so they can upgrade in one click.
        if (err.code === 'SEAT_LIMIT_EXCEEDED') {
          toast.error(err.error || 'Subscribed seat limit reached. Redirecting to billing…')
          router.push('/settings/billing')
          return
        }
        toast.error(err.error || 'Failed to save employee')
        return
      }

      const result = await res.json()
      const targetEmployeeId = (result.employee?.id as string | undefined) || employeeId
      if (targetEmployeeId) {
        await persistIncomeAssignments(targetEmployeeId)
        // Best-effort: a deductions-save failure (e.g. table not migrated yet)
        // must not abort the employee save.
        try {
          await persistOtherDeductions(targetEmployeeId)
        } catch (e) {
          console.error(e)
          toast.error('Employee saved, but other deductions could not be saved. Try again after the DB migration.')
        }
        // Persist leave entitlements too, so editing them on the Leaves tab and
        // clicking the main Save (instead of "Save Leaves") doesn't discard them.
        try {
          const ok = await persistLeaveAllocations(targetEmployeeId)
          if (!ok) toast.error('Employee saved, but leave entitlements could not be saved.')
        } catch (e) {
          console.error(e)
          toast.error('Employee saved, but leave entitlements could not be saved.')
        }
      }

      if (employeeId) {
        // The PATCH endpoint reports back any in-flight payroll runs it
        // recomputed because a payroll-affecting field changed (rate,
        // salary, disableHolidayPay, mandatory-deduction toggles, etc.).
        const recompute = result.recompute as
          | { scheduled: number; succeeded: number; failed: number; fields: string[] }
          | null
        if (recompute && recompute.scheduled > 0) {
          const label = recompute.scheduled === 1 ? 'payroll run' : 'payroll runs'
          toast.success(
            `Employee updated · recomputed ${recompute.succeeded}/${recompute.scheduled} ${label}`
              + (recompute.failed > 0 ? ` (${recompute.failed} failed — recompute manually)` : ''),
          )
        } else {
          toast.success('Employee updated!')
        }
        router.push(targetEmployeeId ? `/employees/${targetEmployeeId}` : '/employees')
        return
      }

      if (!targetEmployeeId) {
        toast.error('Employee was created, but no employee ID was returned.')
        router.push('/employees')
        return
      }

      toast.success('Employee created!')
      setCreatedEmployeeId(targetEmployeeId)
      setCreatedEmployeeName(`${data.firstName} ${data.lastName}`.trim())
      setScheduleSetupMode('FIXED')
      setShowScheduleSetupModal(true)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'An error occurred'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  async function openScheduleSetup() {
    if (!employeeId) {
      toast.error('Save employee first before setting up work schedule.')
      return
    }
    if (isDirty) {
      toast.error('Please save changes first before opening Work Schedules.')
      return
    }

    // When switching to Flexible, clear the fixed workScheduleId in the DB
    // so the employee appears in the flexible grid immediately.
    if (editScheduleMode === 'FLEXIBLE') {
      try {
        const res = await fetch(`/api/employees/${employeeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ workScheduleId: '' }),
        })
        if (!res.ok) {
          toast.error('Failed to switch to flexible schedule')
          return
        }
      } catch {
        toast.error('Failed to switch to flexible schedule')
        return
      }
    }

    router.push(`/schedules?mode=${editScheduleMode}&employeeId=${employeeId}`)
  }

  function openWeeklyGrid() {
    if (!createdEmployeeId) return
    const params = new URLSearchParams({
      mode: scheduleSetupMode,
      employeeId: createdEmployeeId,
    })
    router.push(`/schedules?${params.toString()}`)
  }

  function goToEmployeeProfile() {
    if (createdEmployeeId) {
      router.push(`/employees/${createdEmployeeId}`)
      return
    }
    router.push('/employees')
  }

  return (
    <form className={styles.editor} onSubmit={handleSubmit(onSubmit as never)}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className={styles.layout}>
        <TabsList aria-label="Employee profile sections" data-tab-count={tabs.length} className={styles.navigation}>
          {tabs.map(tab => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              data-tour={`emp-tab-${tab.value}`}
              aria-label={tab.label}
              title={tab.label}
              className={styles.tab}
              onClick={tab.value === 'leaves' ? () => loadLeaveAllocations() : undefined}
            >
              {(() => {const Icon = sectionDesign[tab.value].icon; return <Icon size={18} className="shrink-0" aria-hidden="true"/>})()}
              <span>{tab.label}<span className={styles.tabDescription}>{sectionDesign[tab.value].description}</span></span>
              <ChevronRight size={14} className={styles.chevron} aria-hidden="true"/>
            </TabsTrigger>
          ))}
        </TabsList>

        <div className={styles.panels}>
        {/* PERSONAL INFO */}
        <TabsContent value="personal">
          <Card>
            <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Last Name *" error={errors.lastName?.message}>
                <Input {...register('lastName')} placeholder="dela Cruz" />
              </Field>
              <Field label="First Name *" error={errors.firstName?.message}>
                <Input {...register('firstName')} placeholder="Juan" />
              </Field>
              <Field label="Middle Name">
                <Input {...register('middleName')} placeholder="Santos" />
              </Field>
              <Field label="Suffix">
                <Input {...register('suffix')} placeholder="Jr., Sr., III" />
              </Field>
              <Field label="Gender *" error={errors.gender?.message}>
                <Select
                  defaultValue={defaultValues?.gender || 'MALE'}
                  onValueChange={v => setValue('gender', v as 'MALE' | 'FEMALE' | 'OTHER')}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Civil Status">
                <Select
                  defaultValue={defaultValues?.civilStatus || 'SINGLE'}
                  onValueChange={v => setValue('civilStatus', v as EmployeeFormData['civilStatus'])}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SINGLE">Single</SelectItem>
                    <SelectItem value="MARRIED">Married</SelectItem>
                    <SelectItem value="WIDOWED">Widowed</SelectItem>
                    <SelectItem value="LEGALLY_SEPARATED">Legally Separated</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Birth Date *" error={errors.birthDate?.message}>
                <DatePicker
                  value={watch('birthDate')}
                  onChange={(v) => setValue('birthDate', v)}
                />
                <input type="hidden" {...register('birthDate')} value={watch('birthDate')} />
              </Field>
              <Field label="Birth Place">
                <Input {...register('birthPlace')} placeholder="Manila" />
              </Field>
              <Field label="Nationality">
                <Input {...register('nationality')} placeholder="Filipino" />
              </Field>
              <Field label="Religion">
                <Input {...register('religion')} placeholder="Roman Catholic" />
              </Field>
              <div className="md:col-span-3 border-t border-slate-100 pt-5 mt-1"><h3 className="text-sm font-semibold text-[#162d54]">Contact & address</h3><p className="mt-1 text-xs text-slate-500">Employee contact information and residential addresses.</p></div>
              <Field label="Personal Email">
                <Input type="email" {...register('personalEmail')} placeholder="juan@email.com" />
              </Field>
              <Field label="Work Email">
                <Input type="email" {...register('workEmail')} placeholder="juan@company.com" />
              </Field>
              <Field label="Mobile Number">
                <Input {...register('mobileNo')} placeholder="09XX-XXX-XXXX" />
              </Field>
              <Field label="Present Address">
                <Input {...register('presentAddress')} placeholder="123 Street, Barangay, City" />
              </Field>
              <Field label="Permanent Address">
                <Input {...register('permanentAddress')} placeholder="Same as present or different" />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EMPLOYMENT INFO */}
        <TabsContent value="employment">
          <Card>
            <CardHeader><CardTitle className="text-base">Employment Information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Employee Number *" error={errors.employeeNo?.message}>
                <Input {...register('employeeNo')} placeholder="EMP-001" />
              </Field>
              <Field label="Department">
                <Select
                  value={watch('departmentId') || ''}
                  onValueChange={v => {
                    if (v === '__add_dept__') { setDeptDialogOpen(true) }
                    else { setValue('departmentId', v) }
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    {departments.length === 0 && (
                      <div className="px-3 py-2 text-xs text-slate-400">No departments yet</div>
                    )}
                    {departments.map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                    <div className="border-t mt-1 pt-1">
                      <SelectItem value="__add_dept__" className="text-blue-600 font-medium">
                        <span className="flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Add new department</span>
                      </SelectItem>
                    </div>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Position">
                <Select
                  value={watch('positionId') || ''}
                  onValueChange={v => {
                    if (v === '__add_pos__') { setPosDialogOpen(true) }
                    else { setValue('positionId', v) }
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Select position" /></SelectTrigger>
                  <SelectContent>
                    {positions.length === 0 && (
                      <div className="px-3 py-2 text-xs text-slate-400">No positions yet</div>
                    )}
                    {positions.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>
                    ))}
                    <div className="border-t mt-1 pt-1">
                      <SelectItem value="__add_pos__" className="text-blue-600 font-medium">
                        <span className="flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" />Add new position</span>
                      </SelectItem>
                    </div>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Reports To">
                <Select
                  defaultValue={defaultValues?.directManagerId || ''}
                  onValueChange={v => setValue('directManagerId', v === '__none__' ? undefined : v)}
                >
                  <SelectTrigger><SelectValue placeholder="Select manager" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {managers.map(m => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.lastName}, {m.firstName} ({m.employeeNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Employment Status">
                <Select
                  defaultValue={defaultValues?.employmentStatus || 'PROBATIONARY'}
                  onValueChange={v => setValue('employmentStatus', v as EmployeeFormData['employmentStatus'])}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PROBATIONARY">Probationary</SelectItem>
                    <SelectItem value="REGULAR">Regular</SelectItem>
                    <SelectItem value="CONTRACTUAL">Contractual</SelectItem>
                    <SelectItem value="PROJECT_BASED">Project-Based</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                    <SelectItem value="RESIGNED">Resigned</SelectItem>
                    <SelectItem value="TERMINATED">Terminated</SelectItem>
                    <SelectItem value="RETIRED">Retired</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Employment Type">
                <Select
                  defaultValue={defaultValues?.employmentType || 'FULL_TIME'}
                  onValueChange={v => setValue('employmentType', v as EmployeeFormData['employmentType'])}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FULL_TIME">Full-Time</SelectItem>
                    <SelectItem value="PART_TIME">Part-Time</SelectItem>
                    <SelectItem value="CONTRACTUAL">Contractual</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Date Hired *" error={errors.hireDate?.message}>
                <DatePicker
                  value={watch('hireDate')}
                  onChange={(v) => setValue('hireDate', v)}
                />
                <input type="hidden" {...register('hireDate')} value={watch('hireDate')} />
              </Field>
              {!isCreate && (
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                  <Field label="Work Schedule">
                    {/*
                      Single select that lists the actual schedule templates
                      plus a "Flexible (no fixed schedule)" option. The old
                      design only let users toggle FIXED/FLEXIBLE without
                      ever attaching a workScheduleId — so picking FIXED then
                      saving would persist as workScheduleId=null, and the
                      form would revert to FLEXIBLE on reload.
                    */}
                    <Select
                      value={watch('workScheduleId') || '__FLEXIBLE__'}
                      onValueChange={v => {
                        if (v === '__FLEXIBLE__') {
                          setValue('workScheduleId', '', { shouldDirty: true })
                          setEditScheduleMode('FLEXIBLE')
                        } else {
                          setValue('workScheduleId', v, { shouldDirty: true })
                          const sched = workSchedules.find(s => s.id === v)
                          setEditScheduleMode(
                            sched?.scheduleType === 'FLEXITIME' ? 'FLEXIBLE' : 'FIXED',
                          )
                        }
                      }}
                    >
                      <SelectTrigger><SelectValue placeholder="Select schedule" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__FLEXIBLE__">Flexible (no fixed schedule)</SelectItem>
                        {workSchedules.map(s => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}{s.scheduleType ? ` (${s.scheduleType === 'FLEXITIME' ? 'Flexible' : 'Fixed'})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Button
                    type="button"
                    onClick={openScheduleSetup}
                    className="text-white w-full md:w-auto"
                    style={{ background: 'var(--brand-highlight)' }}
                  >
                    Setup Schedule
                  </Button>
                </div>
              )}
              <Field label="Regularization Date">
                <DatePicker
                  value={watch('regularizationDate')}
                  onChange={(v) => setValue('regularizationDate', v)}
                />
                <input type="hidden" {...register('regularizationDate')} value={watch('regularizationDate')} />
              </Field>
              <Field label="Notes">
                <Input {...register('notes')} placeholder="Additional notes..." />
              </Field>
              <div className="md:col-span-3 mt-1 space-y-2">
                <Label className="text-sm font-medium">Attendance Overrides</Label>
                <p className="text-xs text-gray-500">
                  Turn off company attendance requirements for this employee only.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Disable Fingerprint</p>
                      <p className="text-xs text-gray-500">Exempt employee from fingerprint requirement</p>
                    </div>
                    <Switch
                      checked={watch('fingerprintExempt')}
                      onCheckedChange={v => setValue('fingerprintExempt', v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Disable Geofencing</p>
                      <p className="text-xs text-gray-500">Allow clock in/out outside geofence</p>
                    </div>
                    <Switch
                      checked={watch('geofenceExempt')}
                      onCheckedChange={v => setValue('geofenceExempt', v)}
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium">Disable Selfie</p>
                      <p className="text-xs text-gray-500">Exempt employee from selfie on clock-in</p>
                    </div>
                    <Switch
                      checked={watch('selfieExempt')}
                      onCheckedChange={v => setValue('selfieExempt', v)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* COMPENSATION */}
        <TabsContent id="basic-pay" value="compensation">
          <Card className="mb-4">
            <CardHeader><CardTitle className="text-base">Compensation & Pay</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Rate Type">
                <Select
                  defaultValue={defaultValues?.rateType || 'MONTHLY'}
                  onValueChange={v => setValue('rateType', v as EmployeeFormData['rateType'])}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="HOURLY">Hourly</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label={
                  watch('rateType') === 'HOURLY' ? 'Hourly Rate *'
                  : watch('rateType') === 'DAILY' ? 'Daily Rate *'
                  : 'Basic Monthly Salary *'
                }
                error={errors.basicSalary?.message}
              >
                <Input
                  type="number"
                  step="0.01"
                  {...register('basicSalary', { valueAsNumber: true })}
                  placeholder={
                    watch('rateType') === 'HOURLY' ? '125.00 per hour'
                    : watch('rateType') === 'DAILY' ? '600.00 per day'
                    : '30000.00 per month'
                  }
                />
              </Field>
              <Field label="Pay Frequency">
                <Select
                  defaultValue={defaultValues?.payFrequency || 'SEMI_MONTHLY'}
                  onValueChange={v => setValue('payFrequency', v as EmployeeFormData['payFrequency'])}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SEMI_MONTHLY">Semi-Monthly (1st & 15th)</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="DAILY">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Bank Name">
                <Input {...register('bankName')} placeholder="BDO, BPI, Metrobank..." />
              </Field>
              <Field label="Bank Account Number">
                <Input {...register('bankAccountNo')} placeholder="1234-5678-9012" />
              </Field>
              <Field label="Bank BIC / SWIFT Code">
                <Input {...register('bankBic')} placeholder="e.g. BNORPHMMXXX (for BDO)" />
                <p className="text-[11px] text-gray-400 mt-0.5">Bank identification reference. BDO: BNORPHMMXXX · BPI: BOPIPHMMXXX · GCash: GCSHPHM2XXX · Maya: PAEYPHM2XXX</p>
              </Field>
              <div className="md:col-span-3 space-y-5 border-t border-slate-100 pt-5">
                {([
                  { title: 'Attendance & pay', description: "Control how attendance affects this employee's pay.", items: [
                    { field: 'trackTime', label: 'Track Time (DTR-Based Pay)', desc: 'Compute payroll using attendance records.' },
                    { field: 'disableRestDayPremium', label: 'Disable Rest-Day Premium Pay', desc: 'Ordinary rest days only. Monthly salary covers regular hours. Daily and hourly staff keep base pay. OT and night pay follow separate settings. Use only for confirmed exemptions.' },
                    { field: 'disableNightDifferential', label: 'Disable Night Differential Pay', desc: 'Exclude night differential pay for this employee. Recorded night hours remain available for attendance tracking.' },
                    { field: 'disableHolidayPay', label: 'Disable Holiday Pay', desc: 'Exclude holiday premiums and unworked holiday credits.' },
                    { field: 'disableLateDeduction', label: 'Disable Late Deduction', desc: 'Skip deductions for late arrivals and overbreaks.' },
                    { field: 'disableUndertimeDeduction', label: 'Disable Undertime Deduction', desc: 'Skip deductions for leaving before the scheduled end.' },
                  ] },
                  { title: 'Overtime pay', description: 'Exclude selected categories from approved OT pay. A scheduled shift is required to calculate eligible hours.', items: [
                    { field: 'disableEarlyInOt', label: 'Disable Early Ins OT', desc: 'Exclude pre-shift work and extra time from ending a break early.' },
                    { field: 'disableBeyondScheduleOt', label: 'Disable OT Pay Beyond Schedule Hours', desc: 'Exclude overtime worked after the scheduled shift ends.' },
                  ] },
                  { title: 'Tax treatment', description: "Set the employee's tax classification.", items: [
                    { field: 'isMinimumWageEarner', label: 'Minimum Wage Earner', desc: 'Apply minimum wage earner tax treatment.' },
                    { field: 'isExemptFromTax', label: 'Tax Exempt', desc: 'Exclude withholding tax deductions.' },
                  ] },
                ] as const).map(group => (
                  <section key={group.title} className="space-y-3">
                    <div><h3 className="text-sm font-semibold text-slate-900">{group.title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-500">{group.description}</p></div>
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {group.items.map(({ field, label, desc }) => (
                        <div key={field} className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${watch(field) ? 'border-blue-200 bg-blue-50/60' : 'border-slate-200 bg-white'}`}>
                          <div className="min-w-0"><Label htmlFor={`comp-${field}`} className="cursor-pointer text-sm font-medium leading-5 text-slate-900">{label}</Label><p id={`comp-${field}-description`} className="mt-1 text-xs leading-5 text-slate-500">{desc}</p></div>
                          <Switch id={`comp-${field}`} aria-describedby={`comp-${field}-description`} className="mt-0.5 shrink-0" checked={watch(field)} onCheckedChange={v => setValue(field, v, { shouldDirty: true })} />
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Mandatory Deductions */}
          <Card id="deductions" className="scroll-mt-24">
            <CardHeader>
              <CardTitle className="text-base">Mandatory Deductions</CardTitle>
              <p className="text-xs text-gray-500 mt-0.5">
                Disable a deduction to exclude it from this employee&apos;s payroll computation.
              </p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                { field: 'sssEnabled', label: 'SSS', desc: 'Social Security System contribution' },
                { field: 'philhealthEnabled', label: 'PhilHealth', desc: 'Philippine Health Insurance contribution' },
                { field: 'pagibigEnabled', label: 'Pag-IBIG / HDMF', desc: 'Home Development Mutual Fund contribution' },
                { field: 'withholdingTaxEnabled', label: 'Withholding Tax', desc: 'BIR income tax withholding' },
              ] as const).map(({ field, label, desc }) => (
                <div key={field} className={`flex items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${watch(field) ? 'border-blue-200 bg-blue-50/60' : 'border-slate-200 bg-white'}`}>
                  <div>
                    <Label htmlFor={`comp-${field}`} className="cursor-pointer text-sm font-medium text-slate-900">{label}</Label>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{desc}</p>
                  </div>
                  <Switch id={`comp-${field}`} className="mt-0.5 shrink-0"
                    checked={watch(field)}
                    onCheckedChange={v => setValue(field, v, { shouldDirty: true })}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {employeeId ? (
            <Card id="additional-earnings" className="mt-4 scroll-mt-24">
              <CardHeader>
                <CardTitle className="text-base">Employee Other Income Setup</CardTitle>
                <p className="text-xs text-gray-500 mt-0.5">
                  Assign income types to this employee. These are saved together when you click Save Employee.
                </p>
              </CardHeader>
              <CardContent className="space-y-2">
                {incomeAssignmentsLoading ? (
                  <AppSpinner size="md" message="Loading employee income setup..." className="py-8" />
                ) : companyIncomeTypes.length === 0 ? (
                  <p className="text-sm text-gray-400">Create an income type first.</p>
                ) : (
                  companyIncomeTypes.map(type => {
                    const state = incomeAssignments[type.id] ?? { assigned: false, fixedAmount: Number(type.defaultAmount ?? 0) }
                    return (
                      <div key={type.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center border rounded-lg px-3 py-2">
                        <div className="md:col-span-5">
                          <p className="text-sm font-medium">{type.name}</p>
                          <p className="text-xs text-gray-500">{type.mode === 'FIXED' ? 'Fixed' : 'Variable'} • {type.isTaxable ? 'Taxable' : 'Non-taxable'}</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-2">
                          <Switch
                            checked={state.assigned}
                            onCheckedChange={v =>
                              setIncomeAssignments(prev => ({
                                ...prev,
                                [type.id]: { ...state, assigned: v },
                              }))
                            }
                          />
                          <span className="text-xs text-gray-600">Assigned</span>
                        </div>
                        <div className="md:col-span-5">
                          {type.mode === 'FIXED' ? (
                            <Input
                              type="number"
                              step="0.01"
                              min={0}
                              disabled={!state.assigned}
                              value={state.fixedAmount}
                              onChange={e =>
                                setIncomeAssignments(prev => ({
                                  ...prev,
                                  [type.id]: { ...state, fixedAmount: Number(e.target.value || 0) },
                                }))
                              }
                            />
                          ) : (
                            <p className="text-xs text-gray-500">Amount is entered during payroll run.</p>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="mt-4">
              <CardContent className="py-4">
                <p className="text-xs text-gray-500">
                  Save this employee first to assign other income types.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Other Deductions Setup — recurring per-employee deductions */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Employee Other Deductions Setup</CardTitle>
              <p className="text-xs text-gray-500 mt-0.5">
                Recurring deductions applied to this employee on every payroll run (e.g. uniform,
                cooperative dues). Saved together when you click Save Employee.
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              {otherDeductionsLoading ? (
                <AppSpinner size="md" message="Loading other deductions…" className="py-8" />
              ) : (
                <>
                  {otherDeductions.length === 0 && (
                    <p className="text-sm text-gray-400">No other deductions yet. Add one below.</p>
                  )}
                  {otherDeductions.map((d, i) => (
                    <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center border rounded-lg px-3 py-2">
                      <div className="md:col-span-7">
                        <Input
                          placeholder="Deduction label (e.g. Uniform)"
                          value={d.label}
                          onChange={e => setOtherDeductions(prev => prev.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                        />
                      </div>
                      <div className="md:col-span-4">
                        <Input
                          type="number"
                          step="0.01"
                          min={0}
                          placeholder="Amount"
                          value={d.amount}
                          onChange={e => setOtherDeductions(prev => prev.map((x, j) => (j === i ? { ...x, amount: Number(e.target.value || 0) } : x)))}
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setOtherDeductions(prev => prev.filter((_, j) => j !== i))}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setOtherDeductions(prev => [...prev, { label: '', amount: 0 }])}
                    className="gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add deduction
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* GOVERNMENT IDs */}
        <TabsContent value="government">
          <Card>
            <CardHeader><CardTitle className="text-base">Government IDs & Numbers</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="SSS Number">
                <Input {...register('sssNo')} placeholder="XX-XXXXXXX-X" />
              </Field>
              <Field label="TIN Number">
                <Input {...register('tinNo')} placeholder="XXX-XXX-XXX-XXX" />
              </Field>
              <Field label="PhilHealth Number">
                <Input {...register('philhealthNo')} placeholder="XXXXXXXXXXXX" />
              </Field>
              <Field label="Pag-IBIG / HDMF Number">
                <Input {...register('pagibigNo')} placeholder="XXXX-XXXX-XXXX" />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        {/* EMERGENCY CONTACT */}
        <TabsContent value="emergency">
          <Card>
            <CardHeader><CardTitle className="text-base">Emergency Contact</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Contact Name">
                <Input {...register('emergencyContactName')} placeholder="Maria dela Cruz" />
              </Field>
              <Field label="Relationship">
                <Input {...register('emergencyContactRelation')} placeholder="Spouse, Parent, Sibling..." />
              </Field>
              <Field label="Contact Number">
                <Input {...register('emergencyContactPhone')} placeholder="09XX-XXX-XXXX" />
              </Field>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LEAVE ALLOCATIONS */}
        {employeeId && (
          <TabsContent value="leaves">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">Leave entitlements</CardTitle>
                    <p className="mt-2 text-xs leading-5 text-slate-500">Choose the leave types available to this employee and set their annual allocation.</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#fff3ec] px-3 py-1.5 text-xs font-medium text-[#a93b00]"><CalendarDays size={14}/>{new Date().getFullYear()} leave year</span>
                </div>
              </CardHeader>
              <CardContent>
                {leavesLoading ? <AppSpinner size="md" message="Loading entitlements..." className="py-10"/> : leaveTypes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                    <CalendarDays className="mx-auto mb-3 text-slate-400" size={28}/>
                    <p className="text-sm font-medium text-[#162d54]">No leave types available</p>
                    <p className="mt-1 text-xs text-slate-500">Configure leave types in Leave Management to assign entitlements here.</p>
                  </div>
                ) : <>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#162d54]">{leaveTypes.filter(lt => leaveAllocations[lt.id]?.enabled).length} of {leaveTypes.length} leave types enabled</span>
                    <span>Allocations are in days</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 min-[1400px]:grid-cols-2">
                    {leaveTypes.map(lt => {
                      const alloc = leaveAllocations[lt.id] ?? { enabled: false, entitled: lt.daysEntitled }
                      return <div key={lt.id} className={`rounded-xl border p-4 transition-colors ${alloc.enabled ? 'border-orange-200 bg-orange-50/30' : 'border-slate-200 bg-slate-50/60'}`}>
                        <div className="flex items-start gap-3">
                          <span className={`flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl px-2 text-xs font-semibold ${alloc.enabled ? 'bg-[#162d54] text-white' : 'bg-slate-200 text-slate-600'}`}>{lt.code}</span>
                          <div className="min-w-0 flex-1">
                            <Label htmlFor={`leave-enabled-${lt.id}`} className="cursor-pointer !text-sm !font-semibold !text-[#162d54] break-words">{lt.name}</Label>
                            <p className="mt-1 text-xs text-slate-500">{lt.isMandatory ? 'Statutory leave' : 'Company leave'}</p>
                          </div>
                          <Switch id={`leave-enabled-${lt.id}`} aria-label={`Enable ${lt.name}`} checked={alloc.enabled} disabled={leavesSaving} className="shrink-0" onCheckedChange={enabled => setLeaveAllocations(prev => ({ ...prev, [lt.id]: { ...alloc, enabled } }))}/>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
                          <span className={`inline-flex items-center gap-1.5 text-xs ${alloc.enabled ? 'text-[#a93b00]' : 'text-slate-500'}`}><span className={`h-1.5 w-1.5 rounded-full ${alloc.enabled ? 'bg-[#ff5900]' : 'bg-slate-400'}`}/>{alloc.enabled ? 'Enabled' : 'Not assigned'}</span>
                          <div className="flex items-center gap-2">
                            <Label htmlFor={`leave-days-${lt.id}`}>Days entitled</Label>
                            <input id={`leave-days-${lt.id}`} aria-label={`${lt.name} days entitled`} type="number" min={0} max={365} value={alloc.entitled} disabled={!alloc.enabled || leavesSaving}
                              onChange={e => setLeaveAllocations(prev => ({ ...prev, [lt.id]: { ...alloc, entitled: Number(e.target.value) } }))}
                              className="w-20 border px-2 py-2 text-center text-sm font-semibold text-[#162d54] outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:opacity-40"/>
                          </div>
                        </div>
                      </div>
                    })}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="max-w-sm text-xs leading-5 text-slate-500">These values are annual entitlements, not the employee's remaining leave balance.</p>
                    <Button type="button" onClick={saveLeaveAllocations} disabled={leavesSaving || leavesLoading} className="ml-auto gap-2">
                      {leavesSaving ? <Loader2 size={15} className="animate-spin"/> : <Save size={15}/>}{leavesSaving ? 'Saving...' : 'Save entitlements'}
                    </Button>
                  </div>
                </>}
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* SETTINGS */}
        <TabsContent value="settings">
          {isCreate ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Portal Settings</CardTitle></CardHeader>
              <CardContent>
                <p className="text-xs text-gray-500">
                  Portal access and biometric settings are available after saving the employee record.
                </p>
              </CardContent>
            </Card>
          ) : (
            <EmployeePortalAccess
              employeeId={employeeId!}
              workEmail={watch('workEmail') || null}
              personalEmail={watch('personalEmail') || null}
              hasUser={hasPortalUser}
              editable
            />
          )}
        </TabsContent>
        </div>
      </Tabs>

      {/* Save Button */}
      <div className={styles.saveBar}>
        <div className="min-w-0"><p className="text-sm font-medium text-[#162d54]">{isCreate ? `Step ${tabs.findIndex(tab => tab.value === activeTab) + 1} of ${tabs.length}` : 'Employee profile'}</p><p className="text-xs text-slate-500">{isCreate ? tabs.find(tab => tab.value === activeTab)?.label : 'Review your changes before saving.'}</p></div>
        <div className="flex items-center gap-2">
        {isCreate && activeTab !== tabs[0].value && <Button type="button" variant="outline" onClick={() => setActiveTab(tabs[Math.max(0, tabs.findIndex(tab => tab.value === activeTab) - 1)].value)}>Back</Button>}
        {isCreate && activeTab !== lastTab ? (
          <Button
            type="button"
            size="lg"
            onClick={() => {
              const idx = tabs.findIndex(t => t.value === activeTab)
              const next = tabs[Math.min(idx + 1, tabs.length - 1)]
              if (next) setActiveTab(next.value)
            }}
          >
            Next
          </Button>
        ) : (
          <Button type="submit" disabled={saving} size="lg">
            {saving ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
            ) : (
              <><Save className="mr-2 h-4 w-4" /> {isCreate ? 'Create employee' : 'Save Employee'}</>
            )}
          </Button>
        )}
        </div>
      </div>

      {/* ── Quick-add Department Dialog ─────────────────────────────── */}
      <Dialog open={deptDialogOpen} onOpenChange={open => { setDeptDialogOpen(open); if (!open) setNewDeptName('') }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Department</DialogTitle>
            <DialogDescription>Create a new department for your company.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Department Name *</Label>
            <Input
              placeholder="e.g. Human Resources"
              value={newDeptName}
              onChange={e => setNewDeptName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddDepartment() }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeptDialogOpen(false)} disabled={savingDept}>Cancel</Button>
            <Button onClick={handleAddDepartment} disabled={!newDeptName.trim() || savingDept}>
              {savingDept && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Quick-add Position Dialog ────────────────────────────────── */}
      <Dialog open={posDialogOpen} onOpenChange={open => { setPosDialogOpen(open); if (!open) setNewPosTitle('') }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Position</DialogTitle>
            <DialogDescription>Create a new job position for your company.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Position Title *</Label>
            <Input
              placeholder="e.g. Software Engineer"
              value={newPosTitle}
              onChange={e => setNewPosTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddPosition() }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPosDialogOpen(false)} disabled={savingPos}>Cancel</Button>
            <Button onClick={handleAddPosition} disabled={!newPosTitle.trim() || savingPos}>
              {savingPos && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Position
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showScheduleSetupModal}
        onOpenChange={(open) => {
          setShowScheduleSetupModal(open)
          if (!open) goToEmployeeProfile()
        }}
      >
        <DialogContent className="max-w-xl mx-4">
          <DialogHeader>
            <DialogTitle>Set Work Schedule</DialogTitle>
            <DialogDescription>
              {createdEmployeeName
                ? `Employee ${createdEmployeeName} was saved. Choose a schedule mode, then continue to the weekly grid.`
                : 'Employee was saved. Choose a schedule mode, then continue to the weekly grid.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Work Schedule Mode</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setScheduleSetupMode('FIXED')}
                className={`text-left rounded-xl border p-4 transition ${
                  scheduleSetupMode === 'FIXED'
                    ? 'border-accent bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="text-sm font-semibold text-gray-900">Fixed Schedule</p>
                <p className="mt-1 text-xs text-gray-500">Assign one recurring weekly schedule with day offs.</p>
              </button>
              <button
                type="button"
                onClick={() => setScheduleSetupMode('FLEXIBLE')}
                className={`text-left rounded-xl border p-4 transition ${
                  scheduleSetupMode === 'FLEXIBLE'
                    ? 'border-accent bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="text-sm font-semibold text-gray-900">Flexible</p>
                <p className="mt-1 text-xs text-gray-500">Assign daily shifts using the weekly grid.</p>
              </button>
            </div>

            <div className="rounded-lg border border-accent/30 bg-[#fff3ec] px-3 py-2 text-xs text-[#c44d00]">
              Manage employee schedules at Work Schedule page.
              {' '}
              <Link href="/schedules" className="font-semibold underline underline-offset-2">
                Open Work Schedules
              </Link>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={goToEmployeeProfile}>
              Skip for now
            </Button>
            <Button type="button" className="text-white" style={{ background: 'var(--brand-highlight)' }} onClick={openWeeklyGrid}>
              Continue to Weekly Grid
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  )
}
