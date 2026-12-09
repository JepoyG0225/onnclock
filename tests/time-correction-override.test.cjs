const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { Prisma } = require('@prisma/client')

// Transpile the actual TypeScript modules and inject only infrastructure boundaries.
// No test database, credentials, network, or changes to production data are needed.
function loader(overrides = {}) {
  overrides = { '@/lib/hris-pro': { requireHrisProOrTrialApi: async () => null }, ...overrides }
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (cache.has(file)) return cache.get(file).exports
    const module = { exports: {} }
    cache.set(file, module)
    const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText
    const localRequire = name => {
      if (Object.hasOwn(overrides, name)) return overrides[name]
      if (name.startsWith('@/')) return load(path.join('src', name.slice(2)) + '.ts')
      if (name.startsWith('.')) return load(path.resolve(path.dirname(file), name) + '.ts')
      return require(name)
    }
    new Function('require', 'module', 'exports', source)(localRequire, module, module.exports)
    return module.exports
  }
  return load
}


function setup({permission=true,authorized=true,final=true}={}) {
 let applied,updated;
 const correction={id:'c',companyId:'company',employeeId:'emp',date:new Date(),status:'PENDING',timeIn:'08:00',timeOut:'17:00',breakIn:null,breakOut:null,approvalTrail:[],employee:{id:'emp',firstName:'Test',lastName:'Employee'}};
 const load=loader({
 '@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'company',userId:'admin',role:'COMPANY_ADMIN'}}),resolveCompanyIdForRequest:()=> 'company'},
 '@/lib/prisma':{prisma:{timeEntryCorrection:{findFirst:async()=>correction,update:async args=>{updated=args.data;return {...correction,...args.data}}}}},
 '@/lib/audit':{logAudit:async()=>{}},
 '@/lib/auth/effective-permissions':{ctxHasPermission:async()=>permission},
 '@/lib/approvals/engine':{evaluateApprovalAction:async()=>({usedWorkflow:true,authorized,isFinal:final,nextLevel:1,trailEntry:{action:'APPROVE'}})},
 '@/lib/approvals/notify':{notifyAfterApprove:async()=>{}},
 '@/lib/time-corrections/apply-approved-correction':{applyApprovedTimeCorrection:async c=>{applied=c}}
 });
 return {run:body=>load('src/app/api/time-corrections/[id]/route.ts').PATCH(new Request('https://example.com/api/time-corrections/c',{method:'PATCH',body:JSON.stringify(body)}),{params:Promise.resolve({id:'c'})}),values:()=>({applied,updated})};
}
test('final approval applies adjusted times and retains original times in trail',async()=>{const s=setup();const r=await s.run({action:'approve',adminNotes:'Verified clock log',overrideTimes:{timeIn:'09:00'}});assert.equal(r.status,200);const {applied,updated}=s.values();assert.equal(applied.timeIn,'09:00');assert.equal(applied.timeOut,'17:00');assert.equal(updated.approvalTrail[0].originalTimes.timeIn,'08:00');assert.equal(updated.timeIn,'09:00')});
test('intermediate approval saves override but does not apply attendance',async()=>{const s=setup({final:false});assert.equal((await s.run({action:'approve',adminNotes:'Verified',overrideTimes:{timeIn:'09:00'}})).status,200);assert.equal(s.values().applied,undefined);assert.equal(s.values().updated.timeIn,'09:00')});
for(const body of [{action:'approve',overrideTimes:{timeIn:'09:00'}},{action:'approve',adminNotes:'Verified',overrideTimes:{timeIn:'25:00'}},{action:'reject',adminNotes:'Verified',overrideTimes:{timeIn:'09:00'}}])test('invalid override is rejected '+JSON.stringify(body),async()=>{const s=setup();assert.equal((await s.run(body)).status,400);assert.equal(s.values().applied,undefined)});
for(const options of [{permission:false},{authorized:false}])test('override respects authorization '+JSON.stringify(options),async()=>{const s=setup(options);assert.equal((await s.run({action:'approve',adminNotes:'Verified',overrideTimes:{timeIn:'09:00'}})).status,403);assert.equal(s.values().updated,undefined)});
