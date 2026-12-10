import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { payAccess, payError, PayrollError } from '@/lib/global/payroll-access'
import { createPayRunSchema, type PayInput, type PaySnapshot } from '@/lib/global/payroll'
import { deductionConfigSchema } from '@/lib/global/deductions'
import { regionalProfileSchema } from '@/lib/international/region'
import { jurisdictionSchema } from '@/lib/global/jurisdiction'
import { ctxHasPermission } from '@/lib/auth/effective-permissions'
export async function GET(req:NextRequest){const {ctx,error}=await payAccess();if(error)return error;try{
 const company=await prisma.company.findUniqueOrThrow({where:{id:ctx.companyId},select:{payrollCurrency:true,globalPilotProfile:true}})
 const page=Math.max(1,Math.min(10000,Number(req.nextUrl.searchParams.get('page'))||1))
 const q=(req.nextUrl.searchParams.get('q')||'').trim().slice(0,120)
 const status=req.nextUrl.searchParams.get('status')||''
 const payDate=req.nextUrl.searchParams.get('payDate')||''
 const date=/^\d{4}-\d{2}-\d{2}$/.test(payDate)?new Date(payDate):null
 const where={companyId:ctx.companyId,...(q?{title:{contains:q,mode:'insensitive' as const}}:{}),...(['DRAFT','REVIEW','APPROVED','PAID','VOID'].includes(status)?{status}:{}),...(date&&Number.isFinite(date.getTime())?{payDate:date}:{})}
 const [runs,total,employees]=await Promise.all([
 prisma.globalPayRun.findMany({where,orderBy:{createdAt:'desc'},skip:(page-1)*25,take:25,select:{id:true,title:true,periodStart:true,periodEnd:true,payDate:true,status:true,currency:true,totals:true,version:true,frequency:true}}),
 prisma.globalPayRun.count({where}),
 prisma.employee.findMany({where:{companyId:ctx.companyId,isActive:true},select:{id:true,firstName:true,lastName:true,employeeNo:true,payFrequency:true},orderBy:{lastName:'asc'},take:2000})])
 return NextResponse.json({runs,total,page,employees,currency:company.payrollCurrency,profile:company.globalPilotProfile,permissions:{write:await ctxHasPermission(ctx,'payroll:write'),approve:await ctxHasPermission(ctx,'payroll:approve'),pay:await ctxHasPermission(ctx,'payroll:lock')}},{headers:{'Cache-Control':'private, no-store'}})
 }catch(e){return payError(e)}}
export async function POST(req:NextRequest){const {ctx,error}=await payAccess('payroll:write');if(error)return error;try{
 const body=createPayRunSchema.parse(await req.json()),start=new Date(body.periodStart),end=new Date(body.periodEnd)
 const run=await prisma.$transaction(async tx=>{
 await tx.$queryRaw`SELECT "id" FROM "global"."companies" WHERE "id"=${ctx.companyId} FOR UPDATE`
 const company=await tx.company.findUniqueOrThrow({where:{id:ctx.companyId}})
 const region=regionalProfileSchema.parse(company.globalPilotProfile),rules=deductionConfigSchema.parse(company.globalDeductionConfig??{version:0,rules:[]})
 const employees=await tx.employee.findMany({where:{companyId:ctx.companyId,id:{in:body.employeeIds},isActive:true,payFrequency:body.frequency}})
 if(employees.length!==body.employeeIds.length)throw new PayrollError('Select active employees with the chosen pay frequency.')
 if(employees.some(e=>e.hireDate>end||e.terminationDate&&e.terminationDate<start))throw new PayrollError('An employee is outside their employment dates for this period.')
 const overlap=await tx.globalPayRun.findFirst({where:{companyId:ctx.companyId,status:{not:'VOID'},periodStart:{lte:end},periodEnd:{gte:start},entries:{some:{employeeId:{in:body.employeeIds}}}}})
 if(overlap)throw new PayrollError('An overlapping payroll already includes a selected employee. Review or void that draft first.',409)
 const jurisdictions=await tx.employeeJurisdiction.findMany({where:{companyId:ctx.companyId,employeeId:{in:body.employeeIds},effectiveFrom:{lte:end}},orderBy:{effectiveFrom:'desc'}})
 const entries=employees.map(e=>{
 const latest=jurisdictions.find(j=>j.employeeId===e.id),location=latest?jurisdictionSchema.parse(latest.profile):null
 if(location&&location.country!==region.country)throw new PayrollError('Employee work country differs from the company. Use a separate legal-employer workspace.')
 const snapshot:PaySnapshot={employeeNo:e.employeeNo,name:`${e.lastName}, ${e.firstName}`,rateType:e.rateType,rate:Number(e.basicSalary),frequency:body.frequency,workState:location?.workState??region.subdivision,country:region.country,bankName:e.bankName??'',bankAccountNo:e.bankAccountNo??'',hireDate:e.hireDate.toISOString().slice(0,10),employmentEnd:e.terminationDate?.toISOString().slice(0,10)??null}
 const input:PayInput={units:0,basicOverride:null,reason:'',state:region.country==='US'?snapshot.workState:'',earnings:[],deductions:[],reviewedAmounts:{},reviewedBases:{},reviewed:false}
 return {employeeId:e.id,snapshot,input}
 })
 const run=await tx.globalPayRun.create({data:{companyId:ctx.companyId,title:body.title,periodStart:start,periodEnd:end,payDate:new Date(body.payDate),frequency:body.frequency,currency:region.currency,country:region.country,timezone:region.timezone,rules,companySnapshot:{name:company.name,address:company.address??''},createdBy:ctx.userId,entries:{create:entries}}})
 await tx.auditLog.create({data:{companyId:ctx.companyId,userId:ctx.userId,action:'CREATE',entity:'GlobalPayroll',entityId:run.id,newValues:{title:body.title,employees:body.employeeIds,rulesVersion:rules.version}}})
 return run
 },{maxWait:10000,timeout:30000});return NextResponse.json({run},{status:201})
 }catch(e){return payError(e)}}
