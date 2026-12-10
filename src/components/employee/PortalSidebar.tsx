'use client'
import { portalCookie } from '@/lib/global/paths'
import { globalPath } from '@/lib/global/paths'


import { isGlobalRouteAvailable } from '@/lib/global/access'

import { NotificationSoundControl } from '@/components/NotificationSoundControl'
import { usePortalNotifications } from './usePortalNotifications'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useState, useRef } from 'react'
import { signOut } from 'next-auth/react'
import {
  Clock, FileText, CreditCard, User, BarChart3,
  Bell, LogOut, ChevronDown, AlertTriangle, X, ClipboardList, ClipboardEdit, Banknote, ListChecks, Home, Receipt, HeartPulse, GraduationCap} from 'lucide-react'
import { CalendarUserIcon } from '@/components/employee/CalendarUserIcon'
import { cn } from '@/lib/utils'
import NewFeatureBadge, { BENEFITS_EXPENSES_RELEASED_AT } from '@/components/ui/NewFeatureBadge'

const ALL_NAV_TABS = [
  { href: '/portal',                     label: 'Home',         icon: Home,           exact: true,  pro: false, budgetReq: false, tasks: false },
  { href: '/portal/clock',               label: 'My Attendance', icon: Clock,         exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/tasks',               label: 'My Tasks',     icon: ListChecks,      exact: false, pro: false, budgetReq: false, tasks: true },
  { href: '/portal/leaves',              label: 'Leave',        icon: CalendarUserIcon, exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/time-corrections',    label: 'Time Fixes',   icon: ClipboardEdit,   exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/global-payslips',            label: 'Payslips',     icon: CreditCard,      exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/loans',               label: 'Loans & CA',   icon: Banknote,        exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/budget-requisitions', label: 'Budget Req.',  icon: ClipboardList,   exact: false, pro: false, budgetReq: true,  tasks: false },
  { href: '/portal/hr-documents', label: 'HR Documents & Data', icon: FileText, exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/hr-requests', label: 'HR Requests', icon: Receipt, exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/expenses',            label: 'Expenses',     icon: Receipt,         exact: false, pro: true, budgetReq: false, tasks: false },
  { href: '/portal/benefits',            label: 'My Benefits',  icon: HeartPulse,      exact: false, pro: true, budgetReq: false, tasks: false },
  { href: '/portal/learning',            label: 'My Learning',  icon: GraduationCap,   exact: false, pro: true, budgetReq: false, tasks: false },
  { href: '/portal/performance',         label: 'Performance',  icon: BarChart3,       exact: false, pro: false, budgetReq: false, tasks: false },
  { href: '/portal/journeys', label: 'My Journeys', icon: User, exact: false, pro: true, budgetReq: false, tasks: false },
  { href: '/portal/profile',             label: 'Profile',      icon: User,            exact: false, pro: false, budgetReq: false, tasks: false },
]

interface PortalSidebarProps {
  companyName?: string
  companyLogoUrl?: string
  employeeName?: string
  employeeInitials?: string
  employeeNo?: string
  showDisciplinary?: boolean
  showBudgetReq?: boolean
  showTasks?: boolean
}

export function PortalSidebar({
  companyName,
  companyLogoUrl,
  employeeName,
  employeeInitials,
  employeeNo,
  showDisciplinary = false,
  showBudgetReq = false,
  showTasks = false,
}: PortalSidebarProps) {
  const pathname = usePathname()
  const NAV_TABS = ALL_NAV_TABS.filter(t =>
    isGlobalRouteAvailable(t.href) && (!t.pro || showDisciplinary) && (!t.budgetReq || showBudgetReq) && (!t.tasks || showTasks)
  )
  const { items: notifs, busy, error, markAsRead, markAllAsRead: handleClearAll } = usePortalNotifications()
  const [showNotif, setShowNotif] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  async function handleSignOut() {
    const target = '/portal/login'
    document.cookie = portalCookie(false)
    await signOut({ redirect: false }).catch(() => null)
    window.location.assign(globalPath(target))
  }

  return (
    <aside
      className="hidden lg:flex fixed left-0 top-0 h-screen w-60 flex-col z-30 select-none"
      style={{
        background: '#ffffff',
        borderRight: '1px solid #dfe7f1',
      }}
    >
      {/* ── Logo / company ── */}
      <div
        className="flex items-center gap-3 px-5 shrink-0"
        style={{ height: '4rem', borderBottom: '1px solid #dfe7f1' }}
      >
        {companyLogoUrl ? (
          <img src={globalPath(companyLogoUrl)} alt="Company logo" className="h-8 w-auto max-w-[120px] object-contain" />
        ) : (
          <Image
            src={globalPath("/onclock-logo.png")}
            alt="Onclock"
            width={100}
            height={33}
            priority
            style={{ filter: undefined }}
          />
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5 sidebar-scroll-minimal">
        {NAV_TABS.map(tab => {
          const comingSoon = 'comingSoon' in tab && tab.comingSoon && process.env.NODE_ENV !== 'development'
          const isActive = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href)
          if (comingSoon) {
            return (
              <div key={tab.href} className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400">
                <tab.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                {tab.label}
                <span className="ml-auto rounded-full bg-sky-100 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-sky-600">Soon</span>
              </div>
            )
          }
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'text-white'
                  : 'text-slate-600 hover:text-[var(--brand-primary)] hover:bg-blue-50'
              )}
              style={isActive ? { background: 'var(--brand-highlight)', boxShadow: '0 3px 10px rgba(255,89,0,.16)' } : undefined}
            >
              <tab.icon
                className={cn('w-4 h-4 shrink-0', isActive ? 'text-white' : 'text-slate-400')}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              {tab.label}
              {['/portal/expenses', '/portal/benefits'].includes(tab.href) && <NewFeatureBadge releasedAt={BENEFITS_EXPENSES_RELEASED_AT} className="ml-auto shrink-0" />}
            </Link>
          )
        })}
      </nav>

      {/* ── Footer: notifications + user ── */}
      <div
        className="shrink-0 px-3 pb-4 pt-3 space-y-1"
        style={{ borderTop: '1px solid #dfe7f1' }}
      >
        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotif(v => !v); setShowUserMenu(false) }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-[var(--brand-primary)] hover:bg-blue-50 transition-all"
          >
            <div className="relative">
              <Bell className="w-4 h-4" strokeWidth={1.8} />
              {notifs.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[9px] font-black rounded-full min-w-[14px] h-3.5 px-0.5 flex items-center justify-center">
                  {notifs.length > 9 ? '9+' : notifs.length}
                </span>
              )}
            </div>
            <span>Notifications</span>
          </button>

          {/* Notifications popover */}
          {showNotif && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowNotif(false)} />
              <div
                className="absolute bottom-full left-0 mb-2 z-20 w-72 rounded-2xl shadow-2xl overflow-hidden bg-white border border-gray-100 animate-in fade-in slide-in-from-bottom-2 duration-150"
              >
                <div className="px-3 py-2 border-b border-gray-100 flex flex-wrap items-center justify-between">
                  <p className="text-gray-900 text-sm font-semibold">Notifications</p><NotificationSoundControl compact/>
                  {notifs.length > 0 && (
                    <button
                      onClick={handleClearAll}
                      disabled={busy}
                      className="w-full min-h-11 justify-end text-[11px] font-semibold text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
                    >
                      <X className="w-3 h-3" />
                      {busy ? 'Marking...' : 'Mark all as read'}
                    </button>
                  )}
                </div>
                {error && <p role="alert" className="px-4 py-2 text-xs text-red-600">{error}</p>}
                {notifs.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <Bell className="w-6 h-6 text-gray-200 mx-auto mb-2" />
                    <p className="text-xs text-gray-400">You&apos;re all caught up</p>
                  </div>
                ) : (
                  <div className="max-h-64 overflow-auto divide-y divide-gray-50">
                    {notifs.map(item => {
                      const isDisc = item.type === 'DISCIPLINARY'
                      return (
                        <a
                          key={item.id}
                          href={globalPath(item.href ?? '#')}
                          onClick={() => markAsRead(item.id)}
                          className="block px-4 py-3 hover:bg-gray-50 transition-colors"
                        >
                          <p className="text-sm text-gray-800 font-medium leading-snug">{item.title}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span
                              className="text-[11px] font-semibold px-1.5 py-0.5 rounded"
                              style={isDisc
                                ? { background: '#fee2e2', color: '#b91c1c' }
                                : {
                                    background: item.status === 'APPROVED' ? '#dcfce7' : '#fee2e2',
                                    color: item.status === 'APPROVED' ? '#9a3412' : '#dc2626',
                                  }
                              }
                            >
                              {isDisc ? item.status : item.status}
                            </span>
                            <p className="text-[10px] text-gray-400">{new Date(item.createdAt).toLocaleString()}</p>
                          </div>
                        </a>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => { setShowUserMenu(v => !v); setShowNotif(false) }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-all group"
          >
            {/* Avatar */}
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xs font-black text-blue-700 ring-1 ring-blue-200">
              {employeeInitials ?? 'E'}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-slate-800 text-xs font-semibold truncate leading-tight">
                {employeeName ?? 'Employee'}
              </p>
              {employeeNo && (
                <p className="text-slate-500 text-[10px] leading-tight">{employeeNo}</p>
              )}
              {companyName && (
                <p className="text-slate-400 text-[10px] leading-tight truncate">{companyName}</p>
              )}
            </div>
            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150',
                showUserMenu && 'rotate-180'
              )}
            />
          </button>

          {/* User dropdown */}
          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
              {/* Light surface, matching the mobile header's menu — this is the
                  same menu on the desktop sidebar and was the same solid blue. */}
              <div
                className="absolute bottom-full left-0 mb-2 z-20 w-full rounded-2xl shadow-xl overflow-hidden bg-white border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-150"
              >
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-slate-900 text-sm font-bold truncate">{employeeName ?? 'Employee'}</p>
                  {employeeNo && <p className="text-slate-400 text-xs mt-0.5">{employeeNo}</p>}
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}
