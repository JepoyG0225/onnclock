import { NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import type { Permission } from '@/lib/auth/permissions'
export async function payAccess(permission:Permission='payroll:read') {
 const auth=await requireAuth();if(auth.error)return auth
 if(auth.ctx.role==='EMPLOYEE'||!await ctxHasPermission(auth.ctx,permission))return {ctx:null,error:NextResponse.json({error:'Payroll access denied.'},{status:403})}
 // Company-wide runs cannot be exposed through a department-limited role.
 if(auth.ctx.managedDepartmentId||auth.ctx.role==='DEPARTMENT_HEAD')return {ctx:null,error:NextResponse.json({error:'Company-wide payroll access is required.'},{status:403})}
 return auth
}
export class PayrollError extends Error { constructor(message:string,public status=422){super(message)} }
export function payError(error:unknown){if(error instanceof PayrollError)return NextResponse.json({error:error.message},{status:error.status});if(error&&typeof error==='object'&&'issues' in error)return NextResponse.json({error:'Check the entered dates, amounts and required fields.'},{status:422});console.error('[Global payroll]',error instanceof Error?error.name:'Unknown');return NextResponse.json({error:'Payroll could not be saved. Refresh and try again.'},{status:500})}
