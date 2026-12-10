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




process.env.AUTH_SECRET='synthetic-test-secret';
const region=loader()('src/lib/international/region.ts');
function registration(){
 const writes=[];
 const tx={user:{create:async({data})=>{writes.push(['user',data]);return {id:'u'}}},company:{create:async({data})=>{writes.push(['company',data]);return {id:'c',...data}}},userCompany:{create:async({data})=>writes.push(['membership',data])},subscription:{create:async({data})=>writes.push(['subscription',data])}};
 const prisma={$queryRaw:async()=>[{attempts:1}],user:{findUnique:async()=>null},$transaction:async fn=>fn(tx)};
 const route=loader({'@/lib/prisma':{prisma},bcryptjs:{hash:async()=> 'hashed'}})('src/app/api/companies/route.ts');
 return {writes,post:body=>route.POST({json:async()=>body,headers:new Headers({'host':'global.example.test'})})};
}
const base={name:'Global Co',adminEmail:'Admin@example.com',adminPassword:'valid-password',firstName:'Test',lastName:'Admin'};
test('US and NL registration save regional identity without Philippine seeds',async()=>{
 for(const country of ['US','NL','NI']){
 const f=registration();const profile={...region.regionalDefaults(country),subdivision:country==='US'?'CA':''};
 const response=await f.post({...base,region:profile});assert.equal(response.status,201);
 assert.deepEqual(f.writes.map(([kind])=>kind),['user','company','membership','subscription']);
 const company=f.writes.find(([kind])=>kind==='company')[1];assert.equal(company.payrollCurrency,profile.currency);assert.equal(company.timezone,profile.timezone);assert.equal(company.globalPilotProfile.country,country);assert.equal(f.writes.find(([kind])=>kind==='membership')[1].isActive,false);
 }
});
test('invalid registrations never write records',async()=>{
 for(const body of [{...base},{...base,region:{...region.regionalDefaults('US'),subdivision:'XX'}},{...base,adminPassword:'short',region:region.regionalDefaults('NL')}]){
 const f=registration();assert.equal((await f.post(body)).status,422);assert.equal(f.writes.length,0);
 }
});
test('Global financial route guard handles descendants and query strings',()=>{
 const {isGlobalRouteAvailable}=loader()('src/lib/global/access.ts');
 for(const path of ['/api/payroll/run/compute','/payroll/legacy-run?stage=inputs','/api/paymongo/webhook','/api/holidays/sync-google/cron','/portal/payslips','/portal/loans','/api/loans/abc','/api/cash-advance','/api/tax-annualization'])assert.equal(isGlobalRouteAvailable(path),false);
 for(const path of ['/employees','/settings/international','/api/companies','/timesheets'])assert.equal(isGlobalRouteAvailable(path),true);
});

test('Global database config rejects public schema and privileged shared roles',()=>{
 const {globalDatabaseUrl}=loader()('src/lib/global/database.ts');
 assert.throws(()=>globalDatabaseUrl('postgresql://postgres:password@localhost/db?schema=global'));
 assert.throws(()=>globalDatabaseUrl('postgresql://onclock_global_app:password@localhost/db?schema=public'));
 assert.equal(new URL(globalDatabaseUrl('postgresql://onclock_global_app:password@localhost/db?schema=global')).searchParams.get('schema'),'global');
});
