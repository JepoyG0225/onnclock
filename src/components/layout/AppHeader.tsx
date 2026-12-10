'use client'
import { globalStorageKey } from '@/lib/global/paths'

import { portalCookie } from '@/lib/global/paths'
import { globalFetch as fetch, globalPath } from '@/lib/global/paths'


import { NotificationSoundControl } from '@/components/NotificationSoundControl'
import { useLiveNotifications } from '@/components/notifications-live'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bell, LogOut, Menu, Settings, User, X } from 'lucide-react'
import { toast } from 'sonner'
import { useSidebar } from './SidebarContext'
import { useIsMobile } from '@/hooks/useIsMobile'
import { NexaChat } from './NexaChat'

interface AppHeaderProps {
  user?: {
    email?: string | null
    name?: string | null
  }
  companyName?: string
}

export function AppHeader({ user, companyName }: AppHeaderProps) {
  const router = useRouter()
  const { collapsed, setMobileOpen } = useSidebar()
  const isMobile = useIsMobile()
  const [notificationTab,setNotificationTab]=useState<'requests'|'updates'>('requests')
  const [allItems, setAllItems] = useState<Array<{
    id: string
    type: 'LEAVE' | 'DTR' | 'DISCIPLINARY' | 'TIME_CORRECTION' | 'OVERTIME' | 'CASH_ADVANCE' | 'BUDGET' | 'PAYROLL' | 'EXPENSE' | 'REST_DAY'
    status: string
    title: string
    employee?: string
    employeeNo?: string
    createdAt: string
    href?: string
  }>>([])
  const [dismissed, setDismissed] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(localStorage.getItem(globalStorageKey('admin_dismissed_notifs')) ?? '[]') } catch { return [] }
  })

  // Persistent personal notifications (in-app bell — backed by the
  // Notification table). Survives across devices unlike the admin
  // pending-approval feed which uses localStorage dismissals.
  const [personal, setPersonal] = useState<Array<{
    id: string
    type: string
    title: string
    body: string | null
    link: string | null
    isRead: boolean
    createdAt: string
  }>>([])

  useLiveNotifications(false, ({ feeds }) => {
    setAllItems((feeds[0]?.items ?? []) as typeof allItems)
    setPersonal((feeds[1]?.items ?? []) as typeof personal)
  })

  const DISMISSED_KEY = 'admin_dismissed_notifs'

  const items = allItems.filter(i => !dismissed.includes(i.id))
  const unreadPersonal = personal.filter(p => !p.isRead).length
  const pendingCount = items.length + unreadPersonal

  function handleClearAll() {
    const ids = [...dismissed, ...allItems.map(i => i.id)]
    setDismissed(ids)
    try { localStorage.setItem(globalStorageKey(DISMISSED_KEY), JSON.stringify(ids)) } catch { /* */ }
  }

  function markAsRead(id: string) {
    if (dismissed.includes(id)) return
    const ids = [...dismissed, id]
    setDismissed(ids)
    try { localStorage.setItem(globalStorageKey(DISMISSED_KEY), JSON.stringify(ids)) } catch { /* */ }
  }

  const displayName = user?.name || user?.email || 'User'
  const initials = displayName.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2) || 'U'

  async function handleSignOut() {
    const target = '/login'
    document.cookie = portalCookie(false)
    await signOut({ redirect: false, callbackUrl: target }).catch(() => null)
    toast.info('Signed out successfully')
    window.location.assign(globalPath(target))
  }

  useEffect(() => {
    let active = true
    async function loadCounts() {
      try {
        const [adminRes, personalRes] = await Promise.all([
          fetch('/api/notifications/admin?limit=20').catch(() => null),
          fetch('/api/notifications?limit=15').catch(() => null),
        ])
        if (adminRes?.ok) {
          const data = await adminRes.json()
          if (active) setAllItems(data.items ?? [])
        }
        if (personalRes?.ok) {
          const data = await personalRes.json()
          if (active) setPersonal(data.items ?? [])
        }
      } catch { /* ignore */ }
    }
    loadCounts()
    const id = window.setInterval(loadCounts, 60000)
    return () => {
      active = false
      window.clearInterval(id)
    }
  }, [])

  async function markPersonalRead(id?: string) {
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(id ? { ids: [id] } : {}),
      })
      // Optimistic: mark locally
      setPersonal(prev => prev.map(p => (!id || p.id === id) ? { ...p, isRead: true } : p))
    } catch { /* ignore */ }
  }

  return (
    <header
      className={`fixed top-0 right-0 left-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-3 sm:px-6 z-10 transition-all duration-300 ${collapsed ? "md:left-16" : "md:left-64"}`}
    >
      {/* Mobile hamburger + Company name */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden text-gray-600 -ml-1"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div>
          <p className="text-sm font-semibold text-gray-800">{companyName || 'Company'}</p>
          <p className="text-xs text-gray-500 hidden sm:block">HR & Payroll System</p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        {/* Nexa AI Assistant */}
        <NexaChat />

        {/* Download desktop app — hidden on mobile */}
        <span className="hidden sm:inline-flex">
        </span>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-gray-500 relative">
              <Bell className="w-5 h-5" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(420px,calc(100vw-24px))] rounded-2xl p-2">
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="py-0">Notifications</DropdownMenuLabel>
              {items.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-[11px] text-gray-400 hover:text-gray-600 flex items-center gap-1 px-2 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Clear all
                </button>
              )}
            </div>
<NotificationSoundControl/>
            <DropdownMenuSeparator />
            <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">{(['requests','updates'] as const).map(tab=><button type="button" key={tab} data-app-tab data-active={notificationTab===tab} onClick={()=>setNotificationTab(tab)} className="rounded-lg px-3 py-2 text-xs font-medium text-primary">{tab==='requests'?'Requests':'Updates'} <span data-tab-counter className="ml-1 rounded-full px-1.5">{tab==='requests'?items.length:unreadPersonal}</span></button>)}</div>
            {(notificationTab==='requests'?items.length===0:personal.length===0) ? (
              <div className="px-3 py-4 text-xs text-gray-400 text-center">
                <Bell className="w-5 h-5 text-gray-200 mx-auto mb-1.5" />
                All caught up
              </div>
            ) : (
              <div className="max-h-80 overflow-auto">
                {/* Admin pending-approval feed (ephemeral, localStorage-dismissed) */}
                {notificationTab==='requests'&&items.map(item => (
                  <DropdownMenuItem
                    key={item.id}
                    className="flex items-start gap-2 py-2.5 hover:bg-gray-50 focus:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      markAsRead(item.id)
                      if (item.href) router.push(item.href)
                    }}
                  >
                    <span className={`mt-0.5 inline-flex h-2 w-2 rounded-full flex-shrink-0 ${
                      item.type === 'DISCIPLINARY' ? 'bg-red-500' :
                      item.status === 'PENDING' ? 'bg-orange-500' :
                      item.status === 'APPROVED' ? 'bg-emerald-500' :
                      item.status === 'REJECTED' ? 'bg-red-500' : 'bg-gray-300'
                    }`} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-900">{item.title}</p>
                      {item.employee && (
                        <p className="text-[11px] text-gray-500 truncate">{item.employee} · {item.employeeNo}</p>
                      )}
                      <p className="text-[10px] text-gray-400">{new Date(item.createdAt).toLocaleString()}</p><p className="mt-1 text-xs font-medium text-[#0054d7]">Review request</p>
                    </div>
                  </DropdownMenuItem>
                ))}

                {/* Personal in-app notifications (persistent, cross-device) */}
                {notificationTab==='updates'&&personal.length > 0 && (
                  <>
                    {items.length > 0 && <DropdownMenuSeparator />}
                    <div className="px-2 py-1 flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">Your updates</p>
                      {unreadPersonal > 0 && (
                        <button
                          onClick={() => markPersonalRead()}
                          className="text-[10px] text-blue-500 hover:text-blue-700"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {personal.map(p => (
                      <DropdownMenuItem
                        key={p.id}
                        className={`flex items-start gap-2 py-2.5 hover:bg-gray-50 focus:bg-gray-50 cursor-pointer ${p.isRead ? 'opacity-70' : ''}`}
                        onClick={() => {
                          if (!p.isRead) void markPersonalRead(p.id)
                          if (p.link) router.push(p.link)
                        }}
                      >
                        <span className={`mt-0.5 inline-flex h-2 w-2 rounded-full flex-shrink-0 ${p.isRead ? 'bg-gray-200' : 'bg-blue-500'}`} />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-900">{p.title}</p>
                          {p.body && <p className="text-[11px] text-gray-600 truncate">{p.body}</p>}
                          <p className="text-[10px] text-gray-400">{new Date(p.createdAt).toLocaleString()}</p>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-[var(--brand-primary)] text-sm font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium hidden sm:block">{displayName}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>
              <p className="font-medium">{displayName}</p>
              <p className="text-xs text-gray-500 font-normal truncate">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
              <User className="mr-2 w-4 h-4" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/settings')}>
              <Settings className="mr-2 w-4 h-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
              <LogOut className="mr-2 w-4 h-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
