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



const region=loader()('src/lib/international/region.ts');
test('Nicaragua defaults are valid and use Managua, NIO and Spanish formatting',()=>{const p=region.regionalDefaults('NI');assert.equal(region.regionalProfileSchema.safeParse(p).success,true);assert.equal(p.timezone,'America/Managua');assert.equal(p.currency,'NIO');assert.equal(p.locale,'es-NI');assert.ok(region.formatRegionalMoney(100,p).includes('NIO'));assert.ok(region.formatRegionalDate(new Date('2026-12-09T15:00:00Z'),p).includes('9:00'))});
test('US requires work state; rejects invalid timezone, currency and duplicate days',()=>{assert.equal(region.regionalProfileSchema.safeParse(region.regionalDefaults('US')).success,false);const p=region.regionalDefaults('NI');for(const change of [{timezone:'Invalid/Zone'},{currency:'PHP'},{workDays:[]},{workDays:[1,1]},{unexpected:true}])assert.equal(region.regionalProfileSchema.safeParse({...p,...change}).success,false)});
test('PH defaults retain Philippine currency and timezone',()=>{const p=region.regionalDefaults('PH');assert.equal(p.currency,'PHP');assert.equal(p.timezone,'Asia/Manila');assert.equal(region.regionalProfileSchema.safeParse(p).success,true)});
function api(write){let update;const prisma={company:{findUnique:async args=>{assert.equal(args.where.id,'company-a');return {globalPilotProfile:null,timezone:'Asia/Manila',payrollCurrency:'PHP'}},findUniqueOrThrow:async()=>({globalPilotProfile:null}),update:async args=>{update=args;return {}}},auditLog:{create:async()=>{}}};prisma.$transaction=async fn=>fn(prisma);const route=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'company-a',userId:'admin'}})},'@/lib/auth/effective-permissions':{ctxHasPermission:async(_,permission)=>permission==='settings:read'||write},'@/lib/prisma':{prisma}})('src/app/api/settings/international/route.ts');return {route,update:()=>update}}
test('read-only user cannot save pilot profile',async()=>{const f=api(false);assert.equal((await f.route.GET()).status,200);assert.equal((await f.route.PUT({json:async()=>region.regionalDefaults('NI')})).status,403);assert.equal(f.update(),undefined)});
test('pilot save is tenant scoped and never changes active payroll or timezone',async()=>{const f=api(true);assert.equal((await f.route.PUT({json:async()=>region.regionalDefaults('NI')})).status,200);assert.equal(f.update().where.id,'company-a');assert.deepEqual(Object.keys(f.update().data),['globalPilotProfile']);assert.equal(f.update().data.globalPilotProfile.country,'NI')});
