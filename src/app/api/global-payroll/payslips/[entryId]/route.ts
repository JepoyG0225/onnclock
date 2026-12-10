import { NextRequest,NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import { prisma } from '@/lib/prisma'
import { payslipBuffer } from '@/lib/global/payslip'
export const runtime='nodejs'
export async function GET(_:NextRequest,{params}:{params:Promise<{entryId:string}>}){
 const{ctx,error}=await requireAuth();if(error)return error;const{entryId}=await params
 const admin=ctx.role!=='EMPLOYEE'&&ctx.role!=='DEPARTMENT_HEAD'&&!ctx.managedDepartmentId&&await ctxHasPermission(ctx,'payroll:read')
 const entry=await prisma.globalPayEntry.findFirst({where:{id:entryId,run:{companyId:ctx.companyId,status:{in:['APPROVED','PAID']}},...(admin?{}:{employee:{companyId:ctx.companyId,userId:ctx.userId}})},include:{run:true}})
 if(!entry)return NextResponse.json({error:'Payslip not found or not yet approved.'},{status:404})
 const bytes=await payslipBuffer(entry.run,entry)
 return new NextResponse(new Uint8Array(bytes),{headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="payslip-${entry.id}.pdf"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
