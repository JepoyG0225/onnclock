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
test('Netherlands defaults use EUR, Amsterdam and monthly pay',()=>{const p=region.regionalDefaults('NL');assert.equal(region.regionalProfileSchema.safeParse(p).success,true);assert.equal(p.currency,'EUR');assert.equal(p.timezone,'Europe/Amsterdam');assert.equal(p.payFrequency,'MONTHLY');});
test('US validates state, locale, currency and timezone',()=>{const p={...region.regionalDefaults('US'),subdivision:'CA'};assert.equal(region.regionalProfileSchema.safeParse(p).success,true);for(const change of [{subdivision:''},{subdivision:'XX'},{locale:'nl-NL'},{currency:'EUR'},{timezone:'Bad/Zone'},{workDays:[1,1]}])assert.equal(region.regionalProfileSchema.safeParse({...p,...change}).success,false);assert.equal(new Set(region.US_STATES).size,51);});
test('unsupported countries cannot enter Global configuration',()=>{for(const country of ['PH','NI'])assert.equal(region.regionalProfileSchema.safeParse({...region.regionalDefaults('NL'),country}).success,false)});
function api(write, existingProfile=null){let update;const prisma={company:{findUnique:async args=>{assert.equal(args.where.id,'company-a');return {globalPilotProfile:null,timezone:'Asia/Manila',payrollCurrency:'PHP'}},findUniqueOrThrow:async()=>({globalPilotProfile:existingProfile}),update:async args=>{update=args;return {}}},auditLog:{create:async()=>{}}};prisma.$transaction=async fn=>fn(prisma);const route=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'company-a',userId:'admin'}})},'@/lib/auth/effective-permissions':{ctxHasPermission:async(_,permission)=>permission==='settings:read'||write},'@/lib/prisma':{prisma}})('src/app/api/settings/international/route.ts');return {route,update:()=>update}}
test('read-only user cannot save pilot profile',async()=>{const f=api(false);assert.equal((await f.route.GET()).status,200);assert.equal((await f.route.PUT({json:async()=>region.regionalDefaults('NL')})).status,403);assert.equal(f.update(),undefined)});
test('pilot save is tenant scoped and never changes active payroll or timezone',async()=>{const f=api(true);assert.equal((await f.route.PUT({json:async()=>region.regionalDefaults('NL')})).status,200);assert.equal(f.update().where.id,'company-a');assert.deepEqual(Object.keys(f.update().data),['globalPilotProfile']);assert.equal(f.update().data.globalPilotProfile.country,'NL')});

test('configured legal employer country cannot silently change',async()=>{
 const f=api(true,region.regionalDefaults('NL'));
 const response=await f.route.PUT({json:async()=>({...region.regionalDefaults('US'),subdivision:'CA'})});
 assert.equal(response.status,409);assert.equal(f.update(),undefined);
});
