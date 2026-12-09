const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const m={exports:{}};
new Function('exports',ts.transpileModule(fs.readFileSync('src/lib/global/countries.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m.exports);
const {countryPack,assertPayrollReady}=m.exports;
test('Global supports US and Netherlands without PH fallback',()=>{
 assert.equal(countryPack('US').currency,'USD');
 assert.equal(countryPack('NL').currency,'EUR');
 assert.equal(countryPack('NI').currency,'NIO');
 for(const country of ['PH','XX','toString','']) assert.throws(()=>countryPack(country));
});
test('Unvalidated payroll packs cannot signal readiness',()=>{
 for(const country of ['US','NL','NI']) assert.throws(()=>assertPayrollReady(country),/validation/);
});
test('Global build cannot migrate inherited database or schedule PH jobs',()=>{
 const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
 assert.ok(!pkg.scripts.build.includes('migrate'));
 assert.deepEqual(JSON.parse(fs.readFileSync('vercel.json','utf8')).crons,[]);
});
