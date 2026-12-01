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






test('embedded analytics enforces analytics permission before reading company data', async()=>{
 let proChecks=0
 const api=loader({
  '@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'c',role:'COMPANY_ADMIN'}}),resolveCompanyIdForRequest:()=> 'c'},
  '@/lib/auth/effective-permissions':{ctxHasPermission:async(ctx,p)=>{assert.equal(p,'analytics:read');assert.equal(ctx.companyId,'c');return false}},
  '@/lib/hris-pro':{requireHrisProOrTrialApi:async()=>{proChecks++;return null}},
  '@/lib/prisma':{prisma:{}},
 })('src/app/api/analytics/overview/route.ts')
 const res=await api.GET({})
 assert.equal(res.status,403)
 assert.equal(proChecks,0)
})
test('custom analytics reader remains subject to Pro or trial access',async()=>{
 const api=loader({
  '@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'c',role:'CUSTOM'}}),resolveCompanyIdForRequest:()=> 'c'},
  '@/lib/auth/effective-permissions':{ctxHasPermission:async()=>true},
  '@/lib/hris-pro':{requireHrisProOrTrialApi:async()=>new Response('Upgrade required',{status:403})},
  '@/lib/prisma':{prisma:{}},
 })('src/app/api/analytics/overview/route.ts')
 const res=await api.GET({})
 assert.equal(res.status,403)
 assert.equal(await res.text(),'Upgrade required')
})
