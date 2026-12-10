"use client"
import { SessionProvider } from 'next-auth/react'
import { globalPath } from '@/lib/global/paths'
export function GlobalAuthProvider({ children }: { children: React.ReactNode }) {
 return <SessionProvider basePath={globalPath('/api/auth')}>{children}</SessionProvider>
}
