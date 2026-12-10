const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('fs');const ts=require('typescript');
function paths(prefix){const m={exports:{}};new Function('module','exports','process',ts.transpileModule(fs.readFileSync('src/lib/global/paths.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports,{env:{NEXT_PUBLIC_GLOBAL_BASE_PATH:prefix}});return m.exports}
test('Global URLs prefix only application paths and never double-prefix',()=>{
 const p=paths('/global');for(const [input,expected]of [['/api/employees','/global/api/employees'],['/portal?day=1','/global/portal?day=1'],['/global/api/auth','/global/api/auth'],['/global?x=1','/global?x=1'],['https://example.com/a','https://example.com/a'],['//example.com/a','//example.com/a'],['blob:test','blob:test'],['#pricing','#pricing']])assert.equal(p.globalPath(input),expected);
 assert.equal(p.globalPath(undefined),undefined);assert.equal(paths('').globalPath('/api/employees'),'/api/employees');
})
test('Global cookies and browser preferences have isolated names and paths',()=>{
 const p=paths('/global');assert.match(p.portalCookie(true),/^onclock-global-portal=1; path=\/global;/);assert.match(p.portalCookie(false),/Max-Age=0/);assert.equal(p.globalStorageKey('sidebar-collapsed'),'onclock-global:sidebar-collapsed');
 const auth=fs.readFileSync('src/lib/auth.ts','utf8');assert.match(auth,/name: `onclock-global-/);assert.match(auth,/path: GLOBAL_COOKIE_PATH/);
})
test('Global fetch preserves options and third-party requests',async()=>{
 const old=global.fetch,calls=[];global.fetch=async(...args)=>{calls.push(args);return new Response('{}')};try{const p=paths('/global'),options={method:'POST',headers:{'X-Test':'yes'},body:'{}'};await p.globalFetch('/api/tasks',options);await p.globalFetch('https://example.com/api',options);assert.equal(calls[0][0],'/global/api/tasks');assert.equal(calls[0][1],options);assert.equal(calls[1][0],'https://example.com/api')}finally{global.fetch=old}
})
test('Global layout does not register the inherited root service worker',()=>{const layout=fs.readFileSync('src/app/layout.tsx','utf8');assert.doesNotMatch(layout,/PortalPwaRegister/);assert.match(layout,/GlobalAuthProvider/);})
