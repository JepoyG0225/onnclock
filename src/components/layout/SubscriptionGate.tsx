'use client'
import type { ReactNode } from 'react'
export function SubscriptionGate({status,children,bypassGate}:{status:string;children:ReactNode;bypassGate?:boolean;trialEndsAt?:string|null;canManageBilling?:boolean;unbilledSeats?:number}){
 if(!bypassGate&&['EXPIRED','CANCELLED','PAST_DUE'].includes(status))return <div role="alert" className="rounded-2xl border bg-white p-6 text-[#162d54]"><h1 className="text-xl font-semibold">Global pilot access is inactive</h1><p className="mt-3 text-sm">Contact OnClock to review or extend your company access.</p><a className="mt-4 inline-block text-[#c74400] underline" href="mailto:support@onclockph.com">Contact support</a></div>
 return <>{children}</>
}
