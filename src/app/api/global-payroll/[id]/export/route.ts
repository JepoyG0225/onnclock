import { NextRequest,NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { payAccess } from '@/lib/global/payroll-access'
import { csvValue,type PaySnapshot,type PayResult,type PayInput } from '@/lib/global/payroll'
export async function GET(_:NextRequest,{params}:{params:Promise<{id:string}>}){
 const{ctx,error}=await payAccess();if(error)return error;const{id}=await params
 const run=await prisma.globalPayRun.findFirst({where:{id,companyId:ctx.companyId},include:{entries:true}})
 if(!run)return NextResponse.json({error:'Payroll not found.'},{status:404})
 if(!['REVIEW','APPROVED','PAID'].includes(run.status))return NextResponse.json({error:'Compute the payroll before exporting.'},{status:409})
 const rows:unknown[][]=[['Employee number','Employee','Period start','Period end','Currency','Bank account number','Bank name','Basic pay','Additional earnings','Gross pay','Employee deductions','Net pay','Employer costs','Stage']]
 for(const entry of run.entries){const s=entry.snapshot as unknown as PaySnapshot,r=entry.result as unknown as PayResult;rows.push([s.employeeNo,s.name,run.periodStart.toISOString().slice(0,10),run.periodEnd.toISOString().slice(0,10),run.currency,s.bankAccountNo,s.bankName,r.basic.toFixed(2),(r.gross-r.basic).toFixed(2),r.gross.toFixed(2),r.deductions.toFixed(2),r.net.toFixed(2),r.employerCost.toFixed(2),run.status])}
 const total=run.totals as unknown as Record<string,number>;rows.push(['TOTAL','','','',run.currency,'','',total.basic.toFixed(2),(total.gross-total.basic).toFixed(2),total.gross.toFixed(2),total.deductions.toFixed(2),total.net.toFixed(2),total.employerCost.toFixed(2),run.status])
 return new NextResponse('\uFEFF'+rows.map(row=>row.map(csvValue).join(',')).join('\r\n'),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="global-payroll-${id}.csv"`,'Cache-Control':'private, no-store'}})
}
