import { z } from 'zod'
import { deductionConfigSchema, previewDeductions, type DeductionRule } from './deductions'
import { US_STATES } from '@/lib/international/region'
export const amount = z.number().finite().min(0).max(1000000).refine(v=>Math.abs(v*100-Math.round(v*100))<.000001,'Use two decimal places.')
const quantity = z.number().finite().min(0).max(10000).refine(v=>Math.abs(v*10000-Math.round(v*10000))<.000001,'Use up to four decimal places.')
export const dateKey = z.string().regex(/^20\d{2}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v},'Choose a valid date.')
export const frequency = z.enum(['MONTHLY','SEMI_MONTHLY','BIWEEKLY','WEEKLY','DAILY'])
export const createPayRunSchema = z.object({title:z.string().trim().min(1).max(150),periodStart:dateKey,periodEnd:dateKey,payDate:dateKey,frequency,employeeIds:z.array(z.string().min(1)).min(1).max(500)}).strict().superRefine((v,c)=>{
 if(v.periodEnd<v.periodStart||Date.parse(v.periodEnd)-Date.parse(v.periodStart)>366*86400000)c.addIssue({code:'custom',path:['periodEnd'],message:'Choose a valid period of up to one year.'})
 if(v.payDate<v.periodStart)c.addIssue({code:'custom',path:['payDate'],message:'Payment date cannot precede the period.'})
 if(new Set(v.employeeIds).size!==v.employeeIds.length)c.addIssue({code:'custom',message:'Select each employee once.'})
})
const line=z.object({name:z.string().trim().min(1).max(100),amount}).strict()
export const payInputSchema=z.object({
 units:quantity, basicOverride:amount.nullable(), reason:z.string().trim().max(1000),
 state:z.string().refine(s=>s===''||US_STATES.includes(s),'Choose a valid work state.'),
 earnings:z.array(line).max(30), deductions:z.array(line).max(30),
 reviewedAmounts:z.record(z.string(),amount), reviewedBases:z.record(z.string(),amount), reviewed:z.boolean(),
}).strict().refine(v=>v.basicOverride===null||v.reason.length>=3,'Explain the basic-pay adjustment.')
export type PayInput=z.infer<typeof payInputSchema>
export type PaySnapshot={employeeNo:string;name:string;rateType:string;rate:number;frequency:string;workState:string;country:string;bankName:string;bankAccountNo:string;hireDate:string;employmentEnd:string|null}
export const cents=(v:number)=>Math.round(v*100)
export function basicPay(snapshot:PaySnapshot, units:number) {
 const rate=cents(snapshot.rate)
 if(snapshot.rateType==='MONTHLY'){
  const periods:Record<string,number>={MONTHLY:12,SEMI_MONTHLY:24,BIWEEKLY:26,WEEKLY:52}
  const count=periods[snapshot.frequency];if(!count)throw Error('Monthly salaries require a weekly, biweekly, semi-monthly or monthly frequency.')
  return Math.round(rate*12/count)/100
 }
 if(!['DAILY','HOURLY'].includes(snapshot.rateType))throw Error('Unsupported pay basis.')
 return Math.round(rate*Math.round(units*10000)/10000)/100
}
export function calculatePay(snapshot:PaySnapshot, raw:unknown, rules:DeductionRule[]) {
 const input=payInputSchema.parse(raw)
 if(snapshot.country==='US'&&!input.state)throw Error('Select the employee work state before computing pay.')
 if(snapshot.country!=='US'&&input.state)throw Error('US state filters do not apply to this employee.')
 const basic=amount.parse(input.basicOverride??basicPay(snapshot,input.units))
 const gross=amount.parse((cents(basic)+input.earnings.reduce((sum,l)=>sum+cents(l.amount),0))/100)
 const calculated=previewDeductions({rules,gross,basic,state:input.state,reviewedAmounts:input.reviewedAmounts,reviewedBases:input.reviewedBases})
 const deductionTotal=(cents(calculated.employeeTotal)+input.deductions.reduce((sum,l)=>sum+cents(l.amount),0))/100
 const net=(cents(gross)-cents(deductionTotal))/100
 return {basic,gross,deductions:deductionTotal,employerCost:calculated.employerTotal,net,lines:calculated.lines,complete:calculated.complete&&input.reviewed&&net>=0,needsReview:!input.reviewed||!calculated.complete,exceedsPay:net<0}
}
export type PayResult=ReturnType<typeof calculatePay>
export function payTotals(results:PayResult[]) {
 const total=(key:'basic'|'gross'|'deductions'|'employerCost'|'net')=>results.reduce((n,r)=>n+cents(r[key]),0)/100
 return {basic:total('basic'),gross:total('gross'),deductions:total('deductions'),employerCost:total('employerCost'),net:total('net')}
}
export function savedRules(value:unknown){return deductionConfigSchema.parse(value).rules}
export function csvValue(value:unknown){const s=String(value??'');return '"'+(/^[\s]*[=+@\-\t\r]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'}
export function moneyText(value:number,currency:string){return new Intl.NumberFormat('en',{style:'currency',currency}).format(value)}
