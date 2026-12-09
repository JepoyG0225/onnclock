'use client'
import { useSidebar } from './SidebarContext'

export function MainContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()
  return (
    <main
      className={`ml-0 pt-16 min-h-screen transition-all duration-300 ${collapsed ? "md:ml-16" : "md:ml-64"}`}
    >
      <div className="p-4 sm:p-6">{children}</div>
    </main>
  )
}
