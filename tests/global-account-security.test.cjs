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

const security=loader({'@/lib/prisma':{prisma:{}}})('src/lib/global/account-security.ts');
test('public email links preserve the Global application path',()=>{
 const previous=process.env.GLOBAL_APP_URL;
 try {
  process.env.GLOBAL_APP_URL='https://onclockph.com/global/';
  assert.equal(security.globalPublicOrigin(),'https://onclockph.com/global');
  process.env.GLOBAL_APP_URL='https://onclockph.com/global?redirect=other';
  assert.throws(()=>security.globalPublicOrigin());
 } finally { if(previous===undefined) delete process.env.GLOBAL_APP_URL; else process.env.GLOBAL_APP_URL=previous; }
});
test('reset token hashes and bcrypt byte limits are enforced',()=>{
 assert.notEqual(security.tokenDigest('secret'),'secret');assert.equal(security.tokenDigest('secret').length,64);
 assert.equal(security.validPasswordLength('123456789012'),true);
 assert.equal(security.validPasswordLength('x'.repeat(73)),false);
 assert.equal(security.validPasswordLength(String.fromCodePoint(0x1f600).repeat(20)),false);
});
let authConfig;
function authFixture(){let current={isActive:true,passwordHash:'hash-a',companies:[{role:'COMPANY_ADMIN'}]};
 loader({'next-auth':{__esModule:true,default:c=>{authConfig=c;return {}}},'next-auth/providers/credentials':{__esModule:true,default:c=>c},'@/lib/prisma':{prisma:{user:{findUnique:async()=>current}}}})('src/lib/auth.ts');
 return {set:value=>current=value,jwt:authConfig.callbacks.jwt};
}
test('Global session revalidation revokes password changes and inactive users',async()=>{
 const f=authFixture();const token=await f.jwt({token:{},user:{id:'u',companyId:'c',role:'COMPANY_ADMIN',email:'test@example.invalid'}});
 assert.equal((await f.jwt({token})).id,'u');
 f.set({isActive:true,passwordHash:'hash-b',companies:[{role:'COMPANY_ADMIN'}]});assert.equal(await f.jwt({token}),null);
 f.set({isActive:false,passwordHash:'hash-a',companies:[{role:'COMPANY_ADMIN'}]});assert.equal(await f.jwt({token}),null);
 f.set({isActive:true,passwordHash:'hash-a',companies:[]});assert.equal(await f.jwt({token}),null);
 f.set({isActive:true,passwordHash:'hash-a',companies:[{role:'HR_MANAGER'}]});assert.equal(await f.jwt({token}),null);
});
test('password reset is one-use even when requests race',async()=>{
 let consumed=false,lookup;
 const prisma={user:{findUnique:async args=>{lookup=args;return{id:'u',isActive:true,passwordResetExpiry:new Date(Date.now()+60000)}},updateMany:async args=>{assert.equal(args.where.passwordResetToken,security.tokenDigest('a'.repeat(64)));if(consumed)return {count:0};consumed=true;return {count:1}}}};
 const route=loader({'@/lib/prisma':{prisma},'@/lib/global/account-security':{...security,allowAuthAttempt:async()=>true},bcryptjs:{hash:async()=> 'new-hash'}})('src/app/api/auth/reset-password/route.ts');
 const request=()=>({json:async()=>({token:'a'.repeat(64),password:'long-enough-password'})});
 const results=await Promise.all([route.POST(request()),route.POST(request())]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,400]);assert.notEqual(lookup.where.passwordResetToken,'a'.repeat(64));
});

test('Global authentication callbacks cannot escape to PH paths or other origins',async()=>{
 const prior=process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH;process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH='/global'
 try{authFixture();const redirect=authConfig.callbacks.redirect,baseUrl='https://onclockph.com';
 assert.equal(await redirect({url:'/dashboard',baseUrl}),baseUrl+'/global/dashboard');
 assert.equal(await redirect({url:baseUrl+'/dashboard',baseUrl}),baseUrl+'/global/dashboard');
 assert.equal(await redirect({url:'https://other.onclockph.com/dashboard',baseUrl}),baseUrl+'/global');
 }finally{if(prior===undefined)delete process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH;else process.env.NEXT_PUBLIC_GLOBAL_BASE_PATH=prior}
})

test('deferred email delivery is explicitly unavailable rather than reporting sent',async()=>{const route=loader({'@/lib/prisma':{prisma:{}},'@/lib/mailer':{sendPasswordResetEmail:async()=>{throw Error('Must not send')}}})('src/app/api/auth/forgot-password/route.ts');const previous=process.env.GLOBAL_EMAIL_ENABLED;try{process.env.GLOBAL_EMAIL_ENABLED='false';assert.equal((await route.POST({json:async()=>({email:'test@example.invalid'})})).status,503)}finally{if(previous===undefined)delete process.env.GLOBAL_EMAIL_ENABLED;else process.env.GLOBAL_EMAIL_ENABLED=previous}});
