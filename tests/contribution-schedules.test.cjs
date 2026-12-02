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








const {mandatoryContributions: calc}=loader()('src/lib/payroll/mandatory-contributions.ts')
const base={earned:15000,monthlyBasic:30000,frequency:'SEMI_MONTHLY',monthlyOnly:false,firstCutoff:true}
const keys=['sssSchedule','philhealthSchedule','pagibigSchedule']
const schedules=value=>Object.fromEntries(keys.map(k=>[k,value]))
test('each contribution collects independently and second cutoff settles monthly totals',()=>{
 const config={sssSchedule:'FIRST_CUTOFF',philhealthSchedule:'SECOND_CUTOFF',pagibigSchedule:'SPLIT'}
 const first=calc({...base,schedules:config})
 assert.equal(first.sssEmployee,1500);assert.equal(first.philhealthEmployee,0);assert.equal(first.pagibigEmployee,100)
 const second=calc({...base,firstCutoff:false,schedules:config,prior:{...first,compensation:15000,periods:1}})
 assert.equal(second.sssEmployee,0);assert.equal(second.philhealthEmployee,750);assert.equal(second.pagibigEmployee,100)
})
test('all three schedules produce the same total for equal cutoffs, including employer shares',()=>{
 const monthly=calc({...base,earned:30000,frequency:'MONTHLY'})
 for(const mode of ['SPLIT','FIRST_CUTOFF','SECOND_CUTOFF']){
 const first=calc({...base,schedules:schedules(mode)})
 const second=calc({...base,firstCutoff:false,schedules:schedules(mode),prior:{...first,compensation:15000,periods:1}})
 for(const key of Object.keys(monthly))assert.equal(first[key]+second[key],monthly[key],mode+' '+key)
 }
})
test('existing settings remain compatible and other frequencies ignore cutoff choices',()=>{
 for(const monthlyOnly of [true,false])assert.deepEqual(calc({...base,monthlyOnly}),calc({...base,monthlyOnly,schedules:schedules(monthlyOnly?'SECOND_CUTOFF':'SPLIT')}))
 for(const frequency of ['MONTHLY','WEEKLY','DAILY'])for(const mode of ['FIRST_CUTOFF','SECOND_CUTOFF'])assert.deepEqual(calc({...base,frequency}),calc({...base,frequency,schedules:schedules(mode)}))
})
test('first full collection reconciles higher actual earnings without duplicating contributions',()=>{
 const first=calc({...base,earned:5000,schedules:schedules('FIRST_CUTOFF')})
 const second=calc({...base,earned:15000,firstCutoff:false,schedules:schedules('FIRST_CUTOFF'),prior:{...first,compensation:5000,periods:1}})
 assert.equal(first.sssEmployee+second.sssEmployee,1000)
 assert.equal(first.philhealthEmployee+second.philhealthEmployee,750)
 assert.equal(first.pagibigEmployee+second.pagibigEmployee,200)
})
test('settings reject read-only writers before database access',async()=>{
 const api=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'c',role:'HR_MANAGER'}})},'@/lib/auth/effective-permissions':{ctxHasPermission:async()=>false},'@/lib/prisma':{prisma:{}},'@/lib/feature-gates':{},'@/lib/timesheet/recompute':{}})('src/app/api/payroll/settings/route.ts')
 const response=await api.PATCH({json:async()=>{throw Error('must not read body')}})
 assert.equal(response.status,403)
})

test('monthly salary supplies missing first-cutoff SSS basis only for monthly-rated staff',()=>{
 const args={...base,earned:6957.68,monthlyBasic:13000,firstCutoff:false,monthlyRated:true}
 assert.equal(calc(args).sssEmployee,650)
 assert.equal(calc({...args,monthlyRated:false}).sssEmployee,350)
 assert.equal(calc({...args,earned:40000}).sssEmployee,1750)
 assert.equal(calc({...args,earned:0}).sssEmployee,0)
 const prior={compensation:3000,periods:1,sssEmployee:0,sssEmployer:0,sssEc:0,philhealthEmployee:0,philhealthEmployer:0,pagibigEmployee:0,pagibigEmployer:0}
 assert.equal(calc({...args,prior}).sssEmployee,500)
 assert.equal(calc(args).pagibigEmployee,calc({...args,monthlyRated:false}).pagibigEmployee)
})
