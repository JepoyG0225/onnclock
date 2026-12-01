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







const {mandatoryPeriodContext}=loader()('src/lib/payroll/mandatory-period.ts')
const {mandatoryContributions}=loader()('src/lib/payroll/mandatory-contributions.ts')
test('November second cutoff is collected even when paid December 2',()=>{
 const context=mandatoryPeriodContext(new Date('2026-11-30'))
 assert.equal(context.firstCutoff,false)
 assert.equal(context.monthStart.toISOString(),'2026-11-01T00:00:00.000Z')
 assert.equal(context.nextMonthStart.toISOString(),'2026-12-01T00:00:00.000Z')
 const result=mandatoryContributions({earned:6500,monthlyBasic:13000,frequency:'SEMI_MONTHLY',monthlyOnly:true,firstCutoff:context.firstCutoff})
 assert.ok(result.sssEmployee>0)
 assert.ok(result.philhealthEmployee>0)
 assert.ok(result.pagibigEmployee>0)
})
test('first cutoff defers monthly deductions even when payday is after the 15th',()=>{
 const context=mandatoryPeriodContext(new Date('2026-11-15'))
 assert.equal(context.firstCutoff,true)
 const result=mandatoryContributions({earned:6500,monthlyBasic:13000,frequency:'SEMI_MONTHLY',monthlyOnly:true,firstCutoff:context.firstCutoff})
 assert.equal(result.sssEmployee,0)
 assert.equal(result.philhealthEmployee,0)
 assert.equal(result.pagibigEmployee,0)
})
test('December earnings retain their month across year-end',()=>{
 const context=mandatoryPeriodContext(new Date('2026-12-31'))
 assert.equal(context.firstCutoff,false)
 assert.equal(context.nextMonthStart.toISOString(),'2027-01-01T00:00:00.000Z')
})
