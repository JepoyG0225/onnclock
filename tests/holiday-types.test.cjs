const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')

function load(file) {
  const module = { exports: {} }
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
  new Function('require', 'module', 'exports', source)(name => name.startsWith('@/') ? {} : require(name), module, module.exports)
  return module.exports
}
const { classifyHolidayType, fetchPublicPhHolidaysForYear } = load('src/lib/holidays/google-calendar.ts')
const { PH_HOLIDAYS_2025, PH_HOLIDAYS_2026 } = load('src/lib/constants.ts')

const cases = {
  SPECIAL_NON_WORKING: ['Christmas Eve', "New Year's Eve", 'Last Day of The Year', "All Saints' Day", 'All Saints’ Day', "All Saints' Day Eve", "All Souls' Day", 'Ninoy Aquino Day', 'Feast of the Immaculate Conception of Mary', 'Chinese New Year', "Chinese New Year's Day", "Lunar New Year's Day", 'Black Saturday', 'Holy Saturday', 'Easter Saturday', 'Midterm Elections', 'Founding Anniversary of Iglesia ni Cristo', 'Special Non-Working Day', 'Special non working day', 'Special Nonworking Day', 'Newly Proclaimed Day'],
  REGULAR: ["New Year's Day", 'New Year’s Day', 'Day of Valor', 'Araw ng Kagitingan', 'Maundy Thursday', 'Good Friday', 'Labour Day', 'Labor Day', 'Independence Day', 'National Heroes Day', "National Heroes' Day", 'Bonifacio Day', 'Christmas Day', 'Rizal Day', "Eid'l Fitr", 'Eid al-Adha (Feast of the Sacrifice)', 'Eidul-Fitar Holiday', 'Feast of Ramadhan', 'Feast of Sacrifice', 'Founding Day (Regular Holiday)'],
  SPECIAL_WORKING: ['EDSA People Power Revolution', 'People Power Anniversary', 'Special Working Day'],
}
for (const [type, names] of Object.entries(cases)) {
  test(`names classified as ${type}`, () => { for (const name of names) assert.equal(classifyHolidayType(name), type, name) })
}
test('sync classification agrees with the built-in holiday lists', () => {
  for (const h of [...PH_HOLIDAYS_2025, ...PH_HOLIDAYS_2026]) assert.equal(classifyHolidayType(h.name), h.type, `${h.date} ${h.name}`)
})
test('December 24 2026 syncs as special non-working and December 25 as regular', async () => {
  const original = global.fetch
  try {
    global.fetch = async () => ({ ok: true, json: async () => [{ date: '2026-12-24', name: 'Christmas Eve' }, { date: '2026-12-25', name: 'Christmas Day' }] })
    assert.deepEqual((await fetchPublicPhHolidaysForYear({ year: 2026 })).map(h => h.type), ['SPECIAL_NON_WORKING', 'REGULAR'])
  } finally { global.fetch = original }
})
