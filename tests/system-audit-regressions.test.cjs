const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
function loader(overrides = {}) {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (!fs.existsSync(file)) file = ['.ts','.tsx'].map(ext=>file+ext).find(p=>fs.existsSync(p))
    if (cache.has(file)) return cache.get(file).exports
    const module = { exports: {} }; cache.set(file, module)
    const source = ts.transpileModule(fs.readFileSync(file,'utf8'), { compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true} }).outputText
    const localRequire = name => Object.hasOwn(overrides,name) ? overrides[name] : name.startsWith('@/') ? load(path.join('src',name.slice(2))) : name.startsWith('.') ? load(path.resolve(path.dirname(file),name)) : require(name)
    new Function('require','module','exports',source)(localRequire,module,module.exports)
    return module.exports
  }
  return load
}








test('opening schedules never detaches employees or deletes legacy templates',async()=>{
 const template={id:'legacy',name:'Team - Custom Day Offs',workDays:[1,2,3,4,5,6]}
 const api=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'c'}}),resolveCompanyIdForRequest:()=> 'c'},'@/lib/prisma':{prisma:{workSchedule:{findMany:async()=>[template]}}},'@/lib/audit':{}})('src/app/api/schedules/route.ts')
 const response=await api.GET({})
 assert.equal(response.status,200)
 assert.equal((await response.json()).schedules[0].id,'legacy')
})
test('time correction preserves AM leave and computes only afternoon work',async()=>{
 const date=new Date('2026-11-26'), time=t=>new Date(`2026-11-26T${t}:00+08:00`)
 const target={id:'d',isLeave:true,isHalfDay:true,halfDayPeriod:'AM',isLeavePaid:false,timeIn:null,timeOut:null,breakIn:null,breakOut:null}
 const writes=[]
 const db={employee:{findFirst:async()=>({id:'e',workScheduleId:'s',workSchedule:null})},company:{findUnique:async()=>({defaultBreakMinutes:60})},leaveRequest:{findFirst:async()=>({id:'l',isHalfDay:true,halfDayPeriod:'AM'})},dTRRecord:{findFirst:async q=>q.where.id?.not?null:target,create:async q=>{writes.push(q.data);return {id:'leave',...q.data}},update:async q=>{writes.push(q.data);return {id:'d',...q.data}}}}
 db.$transaction=async fn=>fn(db)
 const compute=loader({'@/lib/prisma':{prisma:db}})('src/lib/timesheet/compute.ts')
 const api=loader({'@/lib/prisma':{prisma:db},'@/lib/timesheet/compute':{...compute,getCompanyNightDiffWindow:async()=>({startMins:1320,endMins:360,includesBreak:false}),resolveShiftForDtr:async()=>({scheduleTimeIn:'08:00',scheduleTimeOut:'17:00',scheduledStart:time('08:00'),scheduledEnd:time('17:00'),allowedBreakMinutes:60,plannedRegularMinutes:540})},'@/lib/overtime-requests':{syncAutoOvertimeRequest:async()=>{}},'./clear-late-deduction':{clearLateDeductionForApprovedCorrection:async()=>{}}})('src/lib/time-corrections/apply-approved-correction.ts')
 const result=await api.applyApprovedTimeCorrection({id:'correction',companyId:'c',employeeId:'e',date,dtrRecordId:'d',timeIn:'13:00',timeOut:'17:00',breakIn:null,breakOut:null,reason:'Correction'})
 assert.equal(result.lateMinutes,0);assert.equal(result.regularHours,4);assert.equal(result.isLeave,false);assert.equal(result.halfDayPeriod,'PM')
 assert.equal(writes[0].isLeave,true);assert.equal(writes[0].halfDayPeriod,'AM');assert.equal(writes[0].leaveRequestId,'l')
})
test('one corrected day cannot erase other lateness or a manual payroll adjustment',async()=>{
 for(const otherLate of [true,false]){
 let saved=false
 const slip={id:'p',payrollRunId:'r',payrollRun:{periodStart:new Date('2026-11-16'),periodEnd:new Date('2026-11-30')},manualEdits:otherLate?null:{lateDeduction:200},lateDeduction:{toNumber:()=>200}}
 const db={payslip:{findMany:async()=>[slip],update:async()=>{saved=true},aggregate:async()=>({_sum:{}})},payrollRun:{update:async()=>{}},dTRRecord:{update:async()=>{},findFirst:async()=>otherLate?{id:'other'}:null}}
 db.$transaction=async fn=>fn(db)
 const api=loader({'@/lib/prisma':{prisma:db}})('src/lib/time-corrections/clear-late-deduction.ts')
 await api.clearLateDeductionForApprovedCorrection({companyId:'c',employeeId:'e',correctionDate:new Date('2026-11-26'),dtrRecordId:'d'})
 assert.equal(saved,false)
 }
})

test('overnight corrections save clock-out and break punches on the following date',async()=>{
 const date=new Date('2026-11-26')
 const db={employee:{findFirst:async()=>({id:'e',workScheduleId:'s',workSchedule:null})},company:{findUnique:async()=>({defaultBreakMinutes:60})},leaveRequest:{findFirst:async()=>null},dTRRecord:{findFirst:async()=>({id:'d'}),update:async q=>({id:'d',...q.data})}}
 db.$transaction=async fn=>fn(db)
 const compute=loader({'@/lib/prisma':{prisma:db}})('src/lib/timesheet/compute.ts')
 const api=loader({'@/lib/prisma':{prisma:db},'@/lib/timesheet/compute':{...compute,getCompanyNightDiffWindow:async()=>({startMins:1320,endMins:360,includesBreak:false}),resolveShiftForDtr:async()=>({scheduleTimeIn:'22:00',scheduleTimeOut:'07:00',allowedBreakMinutes:60,plannedRegularMinutes:540})},'@/lib/overtime-requests':{syncAutoOvertimeRequest:async()=>{}},'./clear-late-deduction':{clearLateDeductionForApprovedCorrection:async()=>{}}})('src/lib/time-corrections/apply-approved-correction.ts')
 const result=await api.applyApprovedTimeCorrection({id:'correction',companyId:'c',employeeId:'e',date,dtrRecordId:'d',timeIn:'22:00',timeOut:'07:00',breakIn:'02:00',breakOut:'03:00',reason:'Correction'})
 assert.equal(result.timeOut.toISOString(),'2026-11-26T23:00:00.000Z')
 assert.equal(result.breakIn.toISOString(),'2026-11-26T18:00:00.000Z')
 assert.equal(result.breakOut.toISOString(),'2026-11-26T19:00:00.000Z')
 assert.equal(result.regularHours,8)
 assert.equal(result.lateMinutes,0)
})
