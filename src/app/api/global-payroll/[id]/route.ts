import { NextRequest,NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { payAccess,payError,PayrollError } from '@/lib/global/payroll-access'
import { payInputSchema,calculatePay,payTotals,savedRules,type PaySnapshot } from '@/lib/global/payroll'
const patch=z.object({version:z.number().int().min(0),entryId:z.string(),input:payInputSchema}).strict()
const actionSchema=z.object({version:z.number().int().min(0),action:z.enum(['COMPUTE','APPROVE','PAID','REOPEN','VOID']),reason:z.string().trim().max(500).default('')}).strict()
type Context={params:Promise<{id:string}>}
export async function GET(_:NextRequest,{params}:Context){const{ctx,error}=await payAccess();if(error)return error;const{id}=await params;const run=await prisma.globalPayRun.findFirst({where:{id,companyId:ctx.companyId},include:{entries:{orderBy:{id:'asc'}}}});return run?NextResponse.json({run},{headers:{'Cache-Control':'private, no-store'}}):NextResponse.json({error:'Payroll not found.'},{status:404})}
export async function PATCH(req:NextRequest,{params}:Context){const{ctx,error}=await payAccess('payroll:write');if(error)return error;try{
 const{id}=await params,body=patch.parse(await req.json())
 await prisma.$transaction(async tx=>{
 await tx.$queryRaw`SELECT "id" FROM "global"."global_pay_runs" WHERE "id"=${id} AND "companyId"=${ctx.companyId} FOR UPDATE`
 const run=await tx.globalPayRun.findFirst({where:{id,companyId:ctx.companyId},include:{entries:true}})
 if(!run)throw new PayrollError('Payroll not found.',404)
 if(run.version!==body.version||run.status!=='DRAFT')throw new PayrollError('Payroll changed or is locked. Reload before editing.',409)
 const entry=run.entries.find(e=>e.id===body.entryId);if(!entry)throw new PayrollError('Employee not found in this payroll.',404)
 const result=calculatePay(entry.snapshot as unknown as PaySnapshot,body.input,savedRules(run.rules))
 await tx.globalPayEntry.update({where:{id:entry.id},data:{input:body.input,result}})
 await tx.globalPayRun.update({where:{id},data:{version:{increment:1},totals:{}}})
 await tx.auditLog.create({data:{companyId:ctx.companyId,userId:ctx.userId,action:'UPDATE',entity:'GlobalPayrollEntry',entityId:entry.id,oldValues:entry.input??{},newValues:body.input}})
 });return NextResponse.json({ok:true})
 }catch(e){return payError(e)}}
export async function POST(req:NextRequest,{params}:Context){try{
 const body=actionSchema.parse(await req.json()),{ctx,error}=await payAccess(body.action==='APPROVE'?'payroll:approve':body.action==='PAID'?'payroll:lock':'payroll:write');if(error)return error
 const{id}=await params
 await prisma.$transaction(async tx=>{
 await tx.$queryRaw`SELECT "id" FROM "global"."global_pay_runs" WHERE "id"=${id} AND "companyId"=${ctx.companyId} FOR UPDATE`
 const run=await tx.globalPayRun.findFirst({where:{id,companyId:ctx.companyId},include:{entries:true}})
 if(!run)throw new PayrollError('Payroll not found.',404)
 if(run.version!==body.version)throw new PayrollError('Payroll changed. Reload before continuing.',409)
 const allowed:Record<string,string[]>={COMPUTE:['DRAFT'],APPROVE:['REVIEW'],PAID:['APPROVED'],REOPEN:['REVIEW'],VOID:['DRAFT','REVIEW']}
 if(!allowed[body.action].includes(run.status))throw new PayrollError('This action is unavailable for the current payroll stage.',409)
 if(['PAID','REOPEN','VOID'].includes(body.action)&&body.reason.length<3)throw new PayrollError('Enter a payment reference or reason.')
 let totals=run.totals
 if(body.action==='COMPUTE'||body.action==='APPROVE'){
 const results=run.entries.map(e=>calculatePay(e.snapshot as unknown as PaySnapshot,e.input,savedRules(run.rules)))
 if(!results.length||results.some(r=>!r.complete))throw new PayrollError('Review every employee, enter required deduction amounts and resolve negative net pay before continuing.')
 const payload=JSON.stringify(run.entries.map((entry,i)=>({id:entry.id,result:results[i]})))
 await tx.$executeRaw`UPDATE "global"."global_pay_entries" AS entry SET "result"=source.result FROM jsonb_to_recordset(${payload}::jsonb) AS source(id text,result jsonb) WHERE entry.id=source.id AND entry."runId"=${id}`
 totals=payTotals(results)
 }
 const next={COMPUTE:'REVIEW',APPROVE:'APPROVED',PAID:'PAID',REOPEN:'DRAFT',VOID:'VOID'}[body.action]
 await tx.globalPayRun.update({where:{id},data:{status:next,version:{increment:1},totals:totals??{},...(body.action==='APPROVE'?{approvedBy:ctx.userId,approvedAt:new Date()}:{}),...(body.action==='PAID'?{paidAt:new Date(),paymentReference:body.reason}:{})}})
 await tx.auditLog.create({data:{companyId:ctx.companyId,userId:ctx.userId,action:'UPDATE',entity:'GlobalPayroll',entityId:id,oldValues:{status:run.status,version:run.version},newValues:{status:next,reason:body.reason}}})
 },{maxWait:10000,timeout:30000});return NextResponse.json({ok:true})
 }catch(e){return payError(e)}}
