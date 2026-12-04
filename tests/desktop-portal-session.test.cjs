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








test('portal exchange rejects unauthenticated callers and inactive employee links', async () => {
 const old=process.env.NEXTAUTH_SECRET;process.env.NEXTAUTH_SECRET='test-secret';
 try {
  const {POST}=loader({'@/lib/desktop-token':{verifyDesktopToken:()=>null},'@/lib/prisma':{prisma:{}}})('src/app/api/desktop-app/portal-session/route.ts');
  assert.equal((await POST({headers:new Headers(),nextUrl:new URL('https://onclockph.com')})).status,401);
  const actor={userId:'u',companyId:'c',role:'COMPANY_ADMIN',exp:Date.now()+60000};
  const {POST:denied}=loader({'@/lib/desktop-token':{verifyDesktopToken:()=>actor},'@/lib/prisma':{prisma:{userCompany:{findFirst:async()=>null},employee:{findFirst:async()=>null}}}})('src/app/api/desktop-app/portal-session/route.ts');
  assert.equal((await denied({headers:new Headers({authorization:'Bearer token'}),nextUrl:new URL('https://onclockph.com')})).status,403);
 }finally{if(old===undefined)delete process.env.NEXTAUTH_SECRET;else process.env.NEXTAUTH_SECRET=old}
});
test('portal exchange binds current membership and caps session to employee scope and token expiry', async()=>{
 const old=process.env.NEXTAUTH_SECRET;process.env.NEXTAUTH_SECRET='test-secret';let encoded;let queries=[];
 try {
 const actor={userId:'u',companyId:'c',role:'COMPANY_ADMIN',exp:Date.now()+60000};
 const {POST}=loader({'next-auth/jwt':{encode:async args=>{encoded=args;return 'encrypted'}},'@/lib/desktop-token':{verifyDesktopToken:()=>actor},'@/lib/prisma':{prisma:{userCompany:{findFirst:async q=>{queries.push(q);return {user:{name:'Test',email:'test@example.com'}}}},employee:{findFirst:async q=>{queries.push(q);return {id:'e'}}}}}})('src/app/api/desktop-app/portal-session/route.ts');
 const res=await POST({headers:new Headers({authorization:'Bearer token'}),nextUrl:new URL('https://onclockph.com')});
 assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
 assert.equal(encoded.token.role,'EMPLOYEE');assert.equal(encoded.token.companyId,'c');assert.ok(encoded.maxAge<=60);
 for(const q of queries){assert.equal(q.where.userId,'u');assert.equal(q.where.companyId,'c');assert.equal(q.where.isActive,true)}
 }finally{if(old===undefined)delete process.env.NEXTAUTH_SECRET;else process.env.NEXTAUTH_SECRET=old}
});
