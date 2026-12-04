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








const {checklistSchema,prepareChecklistInput,checklistValidationMessage}=loader()('src/lib/documents/policy.ts');
test('eight valid documents save with untouched optional group',()=>{
 const result=checklistSchema.safeParse(prepareChecklistInput({types:Array.from({length:8},(_,i)=>'Document '+i),rules:[{name:'',types:[''],departmentId:'',positionId:'',employmentStatus:'',employmentType:''}],reminders:false}));
 assert.equal(result.success,true);assert.equal(result.data.types.length,8);assert.deepEqual(result.data.rules,[]);
});
test('partial groups fail with an actionable group error',()=>{
 const r=checklistSchema.safeParse(prepareChecklistInput({types:['NBI'],rules:[{name:'Drivers',types:['']}]}));
 assert.equal(r.success,false);assert.match(checklistValidationMessage(r.error),/Employee group 1: add 1-50/);
});
test('blank document rows ignored but overlong names are identified',()=>{
 const r=checklistSchema.safeParse(prepareChecklistInput({types:['NBI','', 'x'.repeat(101)]}));
 assert.equal(r.success,false);assert.match(checklistValidationMessage(r.error),/Document 2/);
});
test('filters on otherwise empty groups are not silently discarded',()=>{
 const r=checklistSchema.safeParse(prepareChecklistInput({types:[],rules:[{departmentId:'d',name:'',types:['']}]}));assert.equal(r.success,false);
});
