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


const {ReportPages}=loader()('src/components/attendance/AttendanceReports.tsx')
const employee={id:'e',employeeNo:'E1',firstName:'Ana',lastName:'Cruz',department:null}
const record={id:'r',employeeId:'e',date:'2026-11-14',timeIn:'2026-11-14T01:00:00Z',timeOut:'2026-11-14T09:00:00Z',regularHours:8,overtimeHours:0,lateMinutes:0,undertimeMinutes:0,isAbsent:false,isLeave:false,activities:[1,2].map(n=>({id:String(n),dailyNumber:n,loggedAt:'2026-11-14T02:00:00Z',description:'Work',photoUrl:null}))}
const data={employees:[employee],records:[record],companyName:'Example',month:'2026-11',generatedAt:'2026-11-14T10:00:00Z'}

test('evidence report includes numbered logs, all photos, selfies and captures',()=>{
 const r={...record,activities:[{...record.activities[0],notes:'Site visit',photoUrls:['/photo/1','/photo/2','/photo/3']}],media:[{id:'s',kind:'selfie',label:'Clock-in selfie',capturedAt:record.timeIn,url:'/selfie'},{id:'c',kind:'capture',label:'Screen capture',capturedAt:record.timeOut,url:'/screen'}]}
 const html=renderToStaticMarkup(React.createElement(ReportPages,{data:{...data,records:[r]},type:'evidence'}))
 for(const text of ['Activity #1','Site visit','Clock-in selfie','Screen capture','/photo/3','Page 4 of 4'])assert.ok(html.includes(text),text)
 const selfies=renderToStaticMarkup(React.createElement(ReportPages,{data:{...data,records:[r]},type:'selfies'}))
 assert.ok(selfies.includes('/selfie'));assert.ok(!selfies.includes('/screen'));assert.ok(!selfies.includes('Activity #1'))
})
test('media metadata uses tenant and department scope without returning image bytes',async()=>{
 const scope={companyId:'c',departmentId:'d'},queries=[]
 const db={dTRRecord:{findMany:async q=>{queries.push(q);return [{id:'r',timeIn:new Date(),breakIn:null,breakOut:null,timeOut:null}]}},attendanceScreenshot:{count:async()=>1,findMany:async q=>{queries.push(q);return [{id:'s',dtrRecordId:'r',capturedAt:new Date()}]}}}
 const {reportMedia}=loader({'@/lib/prisma':{prisma:db}})('src/lib/attendance/report-media.ts')
 const rows=await reportMedia(['r'],scope,'c','evidence')
 assert.equal(rows.length,5)
 for(const q of queries){assert.ok(JSON.stringify(q.where).includes('departmentId'));assert.ok(!JSON.stringify(q.select).includes('imageDataUrl'));assert.ok(!JSON.stringify(q.select).includes('Photo'))}
 assert.ok(rows.every(r=>r.url.startsWith('/api/attendance/reports/media?')))
})
test('monthly reports read every capture beyond 500 in stable batches',async()=>{
 const queries=[]
 const rows=Array.from({length:1203},(_,i)=>({id:String(i),dtrRecordId:'r',capturedAt:new Date('2026-12-01')}))
 const {reportMedia}=loader({'@/lib/prisma':{prisma:{attendanceScreenshot:{findMany:async q=>{queries.push(q);const start=q.cursor?Number(q.cursor.id)+1:0;return rows.slice(start,start+q.take)}}}}})('src/lib/attendance/report-media.ts')
 const result=await reportMedia(['r'],{companyId:'c'},'c','captures')
 assert.equal(result.length,1203);assert.equal(new Set(result.map(r=>r.id)).size,1203);assert.equal(queries.length,3)
 assert.ok(queries.every(q=>q.take===500&&q.where.companyId==='c'))
})
test('preview limits rendered images while full print includes every page',()=>{
 const media=Array.from({length:521},(_,i)=>({id:String(i),kind:'capture',label:'Screen capture',capturedAt:record.timeIn,url:'/image/'+i}))
 const report={...data,records:[{...record,activities:[],media}]}
 const preview=renderToStaticMarkup(React.createElement(ReportPages,{data:report,type:'captures'}))
 assert.equal((preview.match(/<img /g)||[]).length,40);assert.ok(preview.includes('of 261'))
 const full=renderToStaticMarkup(React.createElement(ReportPages,{data:report,type:'captures',printAll:true}))
 assert.equal((full.match(/<img /g)||[]).length,521);assert.ok(full.includes('Page 261 of 261'))
})
test('image endpoint enforces report access and scoped lookup',async()=>{
 const auth={'@/lib/api-auth':{requireAuth:async()=>({ctx:{companyId:'c'}})}}
 const denied=loader({...auth,'@/lib/attendance/activities':{activityScope:async()=>{throw Error('no')}},'@/lib/prisma':{prisma:{}}})('src/app/api/attendance/reports/media/route.ts')
 assert.equal((await denied.GET({nextUrl:new URL('https://test/?id=s&kind=capture')})).status,403)
 const api=loader({...auth,'@/lib/attendance/activities':{activityScope:async()=>({companyId:'c',departmentId:'d'})},'@/lib/prisma':{prisma:{attendanceScreenshot:{findFirst:async q=>{assert.equal(q.where.companyId,'c');assert.equal(q.where.dtrRecord.employee.departmentId,'d');return null}}}}})('src/app/api/attendance/reports/media/route.ts')
 assert.equal((await api.GET({nextUrl:new URL('https://test/?id=other-company&kind=capture')})).status,404)
})
test('selfies share a page only within the same employee and shift day',()=>{
 const shift=(employeeId,date,id)=>({...record,employeeId,date,id,media:['Clock-in','Break start','Break end','Clock-out'].map((name,i)=>({kind:'selfie',id:id+i,label:name+' selfie',capturedAt:date+'T0'+i+':00:00Z',url:'/photo/'+id+i}))})
 const records=[shift('e','2026-11-14','a'),shift('e','2026-11-15','b'),shift('f','2026-11-14','c')]
 const html=renderToStaticMarkup(React.createElement(ReportPages,{data:{...data,employees:[employee,{...employee,id:'f'}],records},type:'selfies'}))
 const pages=html.split('<section').slice(1)
 assert.equal(pages.length,3)
 for(const [i,id] of ['a','b','c'].entries()){
  for(let n=0;n<4;n++)assert.ok(pages[i].includes('/photo/'+id+n))
  assert.equal((pages[i].match(/<img /g)||[]).length,4)
 }
})
