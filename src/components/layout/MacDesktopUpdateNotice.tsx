"use client"
import { globalPath, globalStorageKey } from '@/lib/global/paths'

import { isGlobalRouteAvailable } from '@/lib/global/access'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
export function isMacComputer(userAgent: string, platform: string, touchPoints: number) {
  return /Macintosh|Mac OS X/.test(userAgent) && !/iPhone|iPad|iPod/.test(userAgent) && !(platform === 'MacIntel' && touchPoints > 1)
}
type Release = { role: 'admin' | 'employee'; version: string }
export function MacDesktopUpdateNotice({ releases }: { releases: Release[] }) {
  const [open, setOpen] = useState(false)
  const key = 'onclock-mac-release:' + releases.map(r => r.role + ':' + r.version).join('|')
  useEffect(() => {
    if (!isGlobalRouteAvailable('/download')) return
    if (!releases.length || !isMacComputer(navigator.userAgent, navigator.platform, navigator.maxTouchPoints)) return
    try { if (localStorage.getItem(globalStorageKey(key))) return } catch {}
    setOpen(true)
  }, [key, releases.length])
  function dismiss() { setOpen(false); try { localStorage.setItem(globalStorageKey(key), 'seen') } catch {} }
  return <Dialog open={open} onOpenChange={value => { if (!value) dismiss() }}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>New OnClock apps for Apple Silicon</DialogTitle><DialogDescription>Install the latest native Mac version for M-series chips. Check About This Mac from the Apple menu to confirm your chip.</DialogDescription></DialogHeader>
    <div className="space-y-3">{releases.map(r => <a key={r.role} href={globalPath('/api/desktop-app/download/' + r.role + '/mac?arch=arm64')} className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium hover:bg-orange-50"><span>{r.role === 'admin' ? 'OnClock Admin' : 'OnClock Desktop'} <span className="text-slate-500">v{r.version}</span></span><span className="text-[#ff5900]">Download</span></a>)}</div>
    <p className="text-xs text-slate-500">Finish your active shift before replacing the Desktop app. These installers are for macOS, not iPhone or iPad.</p><div className="flex justify-end"><Button onClick={dismiss}>Got it</Button></div>
  </DialogContent></Dialog>
}
