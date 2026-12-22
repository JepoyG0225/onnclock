import { ctxHasPermission } from '@/lib/auth/effective-permissions'
import { z } from 'zod'
import { earnedBasicPay } from '@/lib/payroll/monthly-pay'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

import { months as MONTH_FIELDS, replacePrior, coveredMonth, type Month as MonthField, type PriorBasic } from '@/lib/payroll/prior-basic'
import { logAudit } from '@/lib/audit'

interface MonthlyData extends Record<MonthField, number> {
  totalBasicPaid: number
  thirteenthAmount: number
  proRatedMonths: number
}

export async function POST(req: NextRequest) {
  const { ctx, error } = await requireAuth()
  if (error) return error

  if (!await ctxHasPermission(ctx,'payroll:write')) return NextResponse.json({error:'Payroll write access is required.'},{status:403})
  const parsed=z.object({year:z.number().int().min(2000).max(2100)}).safeParse(await req.json().catch(()=>null))
  if(!parsed.success)return NextResponse.json({error:'Select a valid year.'},{status:422})
  const targetYear=parsed.data.year
  const existingLogs=await prisma.thirteenthMonthLog.findMany({where:{companyId:ctx.companyId,year:targetYear}})
  if(existingLogs.some(l=>l.payrollRunId&&!l.isPaid))return NextResponse.json({error:'A generated payroll already uses these amounts. Delete the unpaid editable run before recomputing.'},{status:409})
  const paidIds=new Set(existingLogs.filter(l=>l.isPaid).map(l=>l.employeeId))
  const company = await prisma.company.findUnique({
    where: { id: ctx.companyId },
    select: {
      thirteenthPayStartMonth: true,
      thirteenthPayStartDay: true,
      thirteenthPayEndMonth: true,
      thirteenthPayEndDay: true,
    },
  })
  const coverageStartMonth = company?.thirteenthPayStartMonth ?? 1
  const coverageStartDay = company?.thirteenthPayStartDay ?? 1
  const coverageEndMonth = company?.thirteenthPayEndMonth ?? 12
  const coverageEndDay = company?.thirteenthPayEndDay ?? 31
  const wrapsAcrossYear =
    coverageStartMonth > coverageEndMonth ||
    (coverageStartMonth === coverageEndMonth && coverageStartDay > coverageEndDay)
  const coverageStartYear = wrapsAcrossYear ? targetYear - 1 : targetYear
  const coverageEndYear = targetYear
  const coverageStart = new Date(Date.UTC(coverageStartYear, coverageStartMonth - 1, coverageStartDay))
  const coverageEnd = new Date(Date.UTC(coverageEndYear, coverageEndMonth - 1, coverageEndDay, 23, 59, 59))

  const employees = await prisma.employee.findMany({
    where: { companyId: ctx.companyId, isActive: true },
    select: { id: true },
  })

  const results: Array<{ employeeId: string; monthData: MonthlyData }> = []

  for (const emp of employees) {
    if(paidIds.has(emp.id))continue
    const monthData = {} as Record<MonthField, number>

    for (let month = 1; month <= 12; month++) {
      const monthYear = wrapsAcrossYear && month >= coverageStartMonth ? targetYear - 1 : targetYear
      const startDate = new Date(Date.UTC(monthYear, month - 1, 1))
      const lastDay = new Date(Date.UTC(monthYear, month, 0)).getUTCDate()
      const endDate = new Date(Date.UTC(monthYear, month - 1, lastDay, 23, 59, 59))
      if (endDate < coverageStart || startDate > coverageEnd) {
        monthData[MONTH_FIELDS[month - 1]] = 0
        continue
      }
      const windowStart = startDate < coverageStart ? coverageStart : startDate
      const windowEnd = endDate > coverageEnd ? coverageEnd : endDate

      const payslips = await prisma.payslip.findMany({
        where: {
          employeeId: emp.id,
          payrollRun: {
            runType: 'REGULAR',
            // Assign a cutoff to its ending month so cross-month cutoffs are counted once.
            periodEnd: { gte: windowStart, lte: windowEnd },
            status: { in: ['COMPUTED', 'FOR_APPROVAL', 'APPROVED', 'LOCKED', 'DISBURSED'] },
          },
        },
        select: { basicSalary: true, absenceDeduction: true, lateDeduction: true, undertimeDeduction: true, calculationBasis: true },
      })

      monthData[MONTH_FIELDS[month - 1]] = payslips.reduce((sum, ps) => sum + earnedBasicPay(ps), 0)
    }

    const existing = existingLogs.find(row => row.employeeId === emp.id)
    const prior = (existing?.priorBasic ?? {}) as PriorBasic
    for (const [index, key] of MONTH_FIELDS.entries()) {
      if (existing && prior[key] && (!coveredMonth(index+1, coverageStartMonth, coverageEndMonth) ||
        Math.round(Number(existing[key])*100) !== Math.round(monthData[key]*100) + Math.round(prior[key]!*100))) {
        const employee = await prisma.employee.findFirst({where:{id:emp.id,companyId:ctx.companyId},select:{employeeNo:true}})
        return NextResponse.json({error:'Payroll or coverage changed for '+employee?.employeeNo+' in '+key.slice(0,3)+'. Clear prior pay for this month, recompute, then enter only the missing amount.'},{status:409})
      }
    }
    results.push({employeeId: emp.id, monthData: replacePrior(monthData, {}, prior)})
  }

  const saved=await prisma.$transaction(async tx=>{
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${ctx.companyId}))`
    if(await tx.thirteenthMonthLog.count({where:{companyId:ctx.companyId,year:targetYear,payrollRunId:{not:null},isPaid:false}}))return false
    if(await tx.thirteenthMonthLog.count({where:{companyId:ctx.companyId,year:targetYear,employeeId:{in:results.map(r=>r.employeeId)},isPaid:true}}))return false
    if (await tx.thirteenthMonthLog.count({where:{companyId:ctx.companyId,year:targetYear}}) !== existingLogs.length) return false
    if (existingLogs.length && await tx.thirteenthMonthLog.count({where:{
      companyId:ctx.companyId, year:targetYear, OR:existingLogs.map(l=>({id:l.id,updatedAt:l.updatedAt}))
    }}) !== existingLogs.length) return false
  await Promise.all(results.map(({ employeeId, monthData }) =>
    tx.thirteenthMonthLog.upsert({
      where: { employeeId_year: { employeeId, year: targetYear } },
      create: {
        companyId: ctx.companyId,
        employeeId,
        year: targetYear,
        ...monthData,
      },
      update: monthData,
    })
  ))
    return true
  },{timeout:60000,maxWait:10000})
  if(!saved)return NextResponse.json({error:'Payroll data changed during computation. Refresh the page.'},{status:409})

  return NextResponse.json({
    computed: results.length,
    year: targetYear,
    coverage: {
      start: coverageStart.toISOString(),
      end: coverageEnd.toISOString(),
    },
    totalAmount: results.reduce((sum, r) => sum + r.monthData.thirteenthAmount, 0),
  })
}

export async function PATCH(req: NextRequest) {
  const {ctx,error} = await requireAuth()
  if (error) return error
  if (!await ctxHasPermission(ctx,'payroll:write')) return NextResponse.json({error:'Payroll write access is required.'},{status:403})
  const parsed = z.object({
    id:z.string().min(1), updatedAt:z.string().datetime(), reason:z.string().trim().min(3).max(500),
    amounts:z.array(z.number().nonnegative().max(99999999).multipleOf(0.01)).length(12),
  }).safeParse(await req.json().catch(()=>null))
  if (!parsed.success) return NextResponse.json({error:'Enter 12 valid monthly amounts and a reason.'},{status:422})
  const {id,updatedAt,reason,amounts} = parsed.data
  const result = await prisma.$transaction(async tx=>{
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${ctx.companyId}))`
    const where = {id,companyId:ctx.companyId,updatedAt:new Date(updatedAt),isPaid:false,payrollRunId:null}
    const row = await tx.thirteenthMonthLog.findFirst({where,include:{
      company:{select:{thirteenthPayStartMonth:true,thirteenthPayEndMonth:true}},
    }})
    if (!row) return null
    const priorBasic: PriorBasic = {}
    for (const [i,key] of MONTH_FIELDS.entries()) {
      if (!amounts[i]) continue
      if (!coveredMonth(i+1,row.company.thirteenthPayStartMonth ?? 1,row.company.thirteenthPayEndMonth ?? 12)) {
        return {error:'Clear amounts outside the saved coverage period.'}
      }
      priorBasic[key] = amounts[i]
    }
    const values = replacePrior(row,(row.priorBasic ?? {}) as PriorBasic,priorBasic)
    if (values.totalBasicPaid >= 1e10) return {error:'Total basic pay exceeds the supported amount.'}
    const saved = await tx.thirteenthMonthLog.updateMany({where,data:{priorBasic,...values}})
    if (!saved.count) return null
    return {before:row.priorBasic,priorBasic}
  })
  if (!result) return NextResponse.json({error:'Entry changed or linked to payroll. Refresh before editing.'},{status:409})
  if ('error' in result) return NextResponse.json({error:result.error},{status:422})
  await logAudit(ctx,'UPDATE','ThirteenthMonthLog',id,{description:reason,oldValues:{priorBasic:result.before},newValues:{priorBasic:result.priorBasic}})
  return NextResponse.json({saved:true})
}
