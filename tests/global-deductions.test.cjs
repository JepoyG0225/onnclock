const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript'),path=require('path');
function load(file){const m={exports:{}};const src=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;new Function('require','module','exports',src)(name=>name.startsWith('@/')?load(path.join('src',name.slice(2))+'.ts'):require(name),m,m.exports);return m.exports}
const {previewDeductions,deductionConfigSchema,deductionTips}=load('src/lib/global/deductions.ts');
const rule=(change={})=>({id:'11111111-1111-4111-8111-111111111111',name:'Test',method:'PERCENT',value:6.2,basis:'GROSS',payer:'EMPLOYEE',state:'',active:true,notes:'',...change});
const calculate=(rules,extra={})=>previewDeductions({rules,gross:1000,basic:800,state:'TX',reviewedAmounts:{},reviewedBases:{},...extra});
test('employee deductions reduce net; employer costs never do',()=>{const r=calculate([rule(),rule({id:'22222222-2222-4222-8222-222222222222',payer:'EMPLOYER'})]);assert.equal(r.employeeTotal,62);assert.equal(r.employerTotal,62);assert.equal(r.netPay,938)});
test('state and disabled rules are excluded',()=>{assert.equal(calculate([rule({state:'AZ'}),rule({active:false})]).netPay,1000)});
test('reviewed amount is required; zero is valid',()=>{const r=rule({method:'REVIEWED',value:0});assert.equal(calculate([r]).netPay,null);assert.equal(calculate([r],{reviewedAmounts:{[r.id]:0}}).netPay,1000)});
test('reviewed bases never silently use gross',()=>{const r=rule({basis:'REVIEWED_BASE'});assert.equal(calculate([r]).complete,false);assert.equal(calculate([r],{reviewedBases:{[r.id]:500}}).employeeTotal,31)});
test('cent rounding and excessive deduction warnings',()=>{assert.equal(calculate([rule({value:10})],{gross:.15,basic:0}).employeeTotal,.02);const r=calculate([rule({method:'FIXED',value:1200})]);assert.equal(r.netPay,-200);assert.equal(r.exceedsPay,true)});
test('invalid rules and duplicate names are rejected',()=>{assert.equal(deductionConfigSchema.safeParse({version:0,rules:[rule({value:101})]}).success,false);assert.equal(deductionConfigSchema.safeParse({version:0,rules:[rule(),rule()]}).success,false);assert.throws(()=>calculate([rule()],{gross:NaN}));assert.throws(()=>calculate([rule()],{gross:100,basic:200}))});
test('state guidance uses official sources without rates',()=>{assert.ok(deductionTips('US','AZ').some(t=>t.url.includes('azdor.gov')));assert.ok(deductionTips('US','TX').some(t=>t.url.includes('twc.texas.gov')));assert.ok(deductionTips('US','CA').some(t=>t.title.includes('CA')))});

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





test('deduction API denies writes to read-only users and scopes company reads',async()=>{
 let seen;const ctx={companyId:'company-a',userId:'user-a'};
 const route=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx,error:null})},'@/lib/auth/effective-permissions':{ctxHasPermission:async(c,p)=>p==='settings:read'},'@/lib/prisma':{prisma:{company:{findUnique:async q=>{seen=q;return {globalDeductionConfig:null,globalPilotProfile:{country:'US'},payrollCurrency:'USD'}}}}}})('src/app/api/settings/global-deductions/route.ts');
 const r=await route.GET();assert.equal(r.status,200);assert.equal(seen.where.id,'company-a');assert.equal((await route.PUT({json:async()=>({version:0,rules:[]})})).status,403);
});
test('concurrent edit conflicts return 409 without mutating saved rules',async()=>{
 const ctx={companyId:'company-a',userId:'user-a'};let writes=0;
 const profile=load('src/lib/international/region.ts').regionalDefaults('US');profile.subdivision='TX';
 const route=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx,error:null})},'@/lib/auth/effective-permissions':{ctxHasPermission:async()=>true},'@/lib/prisma':{prisma:{$transaction:async fn=>fn({$queryRaw:async()=>[],company:{findUniqueOrThrow:async()=>({globalPilotProfile:profile,globalDeductionConfig:{version:2,rules:[]}}),update:async()=>{writes++}},auditLog:{create:async()=>{writes++}}})}}})('src/app/api/settings/global-deductions/route.ts');
 assert.equal((await route.PUT({json:async()=>({version:1,rules:[]})})).status,409);assert.equal(writes,0);
});

