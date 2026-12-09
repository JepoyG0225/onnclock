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



const {ReportPages}=loader({'@/components/reports/ReportPeriod':{useReportPeriod:()=>null}})('src/components/attendance/AttendanceReports.tsx');
const employees=[{id:'a',employeeNo:'EMP-A',firstName:'Alice',lastName:'Alpha',department:null},{id:'b',employeeNo:'EMP-B',firstName:'Bob',lastName:'Beta',department:null}];
const records=Array.from({length:20},(_,i)=>({id:String(i),employeeId:'a',date:'2026-12-01',timeIn:null,timeOut:null,regularHours:8,overtimeHours:0,lateMinutes:0,undertimeMinutes:0,activities:[]}));
const data={companyName:'Demo',month:'2026-12',generatedAt:'2026-12-09T00:00:00Z',employees,records};
test('daily report keeps each employee on separate pages including empty attendance',()=>{const html=renderToStaticMarkup(React.createElement(ReportPages,{data,type:'daily'}));const groups=html.split('class="employee-report space-y-5"').slice(1);assert.equal(groups.length,2);assert.equal((groups[0].match(/report-page letter-report/g)||[]).length,2);assert.ok(groups[0].includes('EMP-A'));assert.ok(!groups[0].includes('EMP-B'));assert.equal((groups[1].match(/report-page letter-report/g)||[]).length,1);assert.ok(groups[1].includes('EMP-B'));assert.ok(groups[1].includes('No attendance records'));assert.equal((html.match(/id="attendance-report"/g)||[]).length,1)});
test('summary remains consolidated',()=>{const html=renderToStaticMarkup(React.createElement(ReportPages,{data,type:'summary'}));assert.equal((html.match(/report-page letter-report/g)||[]).length,1);assert.ok(html.includes('EMP-A'));assert.ok(html.includes('EMP-B'))});
