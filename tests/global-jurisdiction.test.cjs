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




const {jurisdictionSchema, jurisdictionOnDate} = loader()('src/lib/global/jurisdiction.ts');
const valid = {country:'US',workState:'NY',residenceCountry:'US',residenceState:'NJ',workLocality:'New York City',residenceLocality:'Jersey City',timezone:'America/New_York',effectiveFrom:'2026-12-01',reason:'Initial employment setup'};
test('jurisdiction validates dates, states, countries and zones independently',()=>{
 assert.equal(jurisdictionSchema.safeParse(valid).success,true);
 for(const change of [{workState:''},{residenceState:'XX'},{effectiveFrom:'2026-02-30'},{timezone:'bad'},{country:'PH'},{reason:''},{country:'NL',workState:'NY'}]) assert.equal(jurisdictionSchema.safeParse({...valid,...change}).success,false);
 assert.equal(jurisdictionSchema.safeParse({...valid,country:'NL',workState:'',residenceCountry:'NL',residenceState:'',timezone:'Europe/Amsterdam'}).success,true);
});
test('effective selection excludes future entries and preserves earlier periods',()=>{
 const records=[{...valid,id:'old'},{...valid,id:'future',effectiveFrom:'2027-01-01',workState:'CA'}];
 assert.equal(jurisdictionOnDate(records,'2026-11-30'),null);
 assert.equal(jurisdictionOnDate(records,'2026-12-15').id,'old');
 assert.equal(jurisdictionOnDate(records,'2027-01-01').id,'future');
});
function fixture({allowed=true,employee=true,duplicate=false}={}){
 const queries=[];const audits=[];
 const tx={$executeRaw:async(...args)=>{queries.push(args);return duplicate?0:1},auditLog:{create:async(args)=>audits.push(args)}};
 const prisma={employee:{findFirst:async args=>{queries.push(args);return employee?{id:'e'}:null}},$queryRaw:async(...args)=>{queries.push(args);return []},$transaction:async fn=>fn(tx)};
 const route=loader({'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'company-a',userId:'admin',managedDepartmentId:'department-a'},error:null})},'@/lib/auth/effective-permissions':{ctxHasPermission:async()=>allowed},'@/lib/prisma':{prisma}})('src/app/api/employees/[id]/jurisdiction/route.ts');
 return {queries,audits,read:()=>route.GET({}, {params:Promise.resolve({id:'e'})}),write:body=>route.POST({json:async()=>body},{params:Promise.resolve({id:'e'})})};
}
test('view-only actors cannot write jurisdiction history',async()=>{const f=fixture({allowed:false});assert.equal((await f.write(valid)).status,403);assert.equal(f.queries.length,0)});
test('tenant and department scope are checked before reading or writing',async()=>{
 const f=fixture({employee:false});assert.equal((await f.write(valid)).status,404);assert.deepEqual(f.queries[0].where,{id:'e',companyId:'company-a',departmentId:'department-a'});assert.equal(f.queries.length,1);
});
test('writes append audit events and reject duplicate dates without overwriting',async()=>{
 const f=fixture();assert.equal((await f.write(valid)).status,201);assert.equal(f.audits.length,1);assert.equal(f.audits[0].data.newValues.workState,'NY');
 const duplicate=fixture({duplicate:true});assert.equal((await duplicate.write(valid)).status,409);assert.equal(duplicate.audits.length,0);
});

test('pilot work jurisdictions support Texas, Arizona and Nicaragua',()=>{
 for(const [country,state,timezone] of [['US','TX','America/Chicago'],['US','AZ','America/Phoenix'],['NI','','America/Managua']]) assert.equal(jurisdictionSchema.safeParse({...valid,country,workState:state,residenceCountry:country,residenceState:state,timezone}).success,true);
});
