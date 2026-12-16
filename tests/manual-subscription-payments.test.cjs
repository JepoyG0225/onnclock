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





const { NextResponse } = require('next/server')
const manual = loader({'@/lib/auth/effective-permissions': {getEffectivePermissions: async () => ['billing:manage']}})('src/lib/billing/manual.ts')
const proof = 'data:image/png;base64,' + Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0]).toString('base64')
const ctx = { companyId: 'company', userId: 'admin', role: 'SUPER_ADMIN' }
function fixture({ addSeats = false, status = 'UNPAID', role = 'SUPER_ADMIN' } = {}) {
  let subscription = { id: 'sub', companyId: 'company', status: 'ACTIVE', billingCycle: 'ANNUAL', pricePerSeat: 50, seatCount: 10, creditBalance: 100, updatedAt: new Date(), currentPeriodStart: new Date(), currentPeriodEnd: new Date(Date.now() + 86400000 * 60) }
  let invoice = { id: 'inv', companyId: 'company', subscriptionId: 'sub', invoiceNo: 'INV-TEST', status, paidAt: null, dueDate: new Date(Date.now()+86400000), notes: JSON.stringify({ paymentProvider: 'MANUAL_QR', subscriptionSnapshot: manual.subscriptionSnapshot(subscription), proofOfPaymentDataUrl: proof, subscriptionActivationPayload: addSeats ? {addSeats: 3, creditApplied: 20} : {plan: 'ANNUAL', billingCycle: 'ANNUAL', seatCount: 20, pricePerSeat: 100, creditApplied: 20} }) }
  let subscriptionWrites = 0
  let duplicate = false
  let pending = false
  const tx = {
    $queryRaw: async () => [{ locked: 1 }],
    invoice: {
      findUnique: async () => ({...invoice}), findUniqueOrThrow: async () => ({...invoice}),
      findFirst: async ({where}) => where.id ? (where.companyId === invoice.companyId ? {...invoice} : null) : where.paymentMethodCode ? (duplicate ? invoice : null) : (pending ? invoice : null),
      updateMany: async ({where, data}) => { if (invoice.status !== where.status) return {count: 0}; invoice = {...invoice, ...data}; return {count: 1} },
    },
    subscription: {findUniqueOrThrow: async () => ({...subscription}), updateMany: async ({data}) => {
      subscriptionWrites++
      subscription = {...subscription, ...data, seatCount: data.seatCount.increment ? subscription.seatCount + data.seatCount.increment : data.seatCount, creditBalance: subscription.creditBalance - data.creditBalance.decrement}
      return {count: 1}
    }},
    paymentMethod: {findFirst: async () => ({code: 'GCASH_MAIN', label: 'GCash'})},
  }
  const prisma = { $transaction: async fn => {const inv = {...invoice}; const sub = {...subscription}; try {return await fn(tx)} catch(e) {invoice=inv;subscription=sub;throw e} } }
  const overrides = {
    '@/lib/prisma': {prisma},
    '@/lib/api-auth': {requireAuth: async () => ({ctx: {...ctx, role}}), requireSuperAdmin: user => user.role === 'SUPER_ADMIN' ? null : NextResponse.json({}, {status: 403})},
    '@/lib/billing/manual': {...manual, requireBilling: async () => role === 'READER' ? NextResponse.json({}, {status: 403}) : null},
  }
  return {
    review: loader(overrides)('src/app/api/admin/payments/[id]/route.ts').PATCH,
    submit: loader(overrides)('src/app/api/billing/manual/[id]/submit/route.ts').POST,
    state: () => ({invoice, subscription, subscriptionWrites}),
    changeCompany: () => {invoice.companyId = 'other'},
    changeSeats: () => {subscription.seatCount++},
    duplicate: () => {duplicate = true}, pending: () => {pending = true},
  }
}
const params = {params: Promise.resolve({id: 'inv'})}
const req = data => ({ json: async () => data, headers: new Headers() })
const submission = () => req({paymentMethodCode: 'GCASH_MAIN', reference: 'REF-1234', proofOfPaymentDataUrl: proof})

test('receipt checks reject spoofed content, SVG and oversized images', () => {
  assert.equal(manual.validProof(proof), true)
  assert.equal(manual.validProof('data:image/png;base64,aGVsbG8='), false)
  assert.equal(manual.validProof('data:image/svg+xml;base64,PHN2Zz4='), false)
  assert.equal(manual.validProof('data:image/png;base64,' + Buffer.alloc(1_800_001).toString('base64')), false)
})
test('approving a subscription activates the quoted plan and consumes credit once', async () => {
  const f = fixture()
  assert.equal((await f.review(req({status: 'PAID'}), params)).status, 200)
  assert.equal(f.state().invoice.status, 'PAID')
  assert.equal(f.state().subscription.seatCount, 20)
  assert.equal(f.state().subscription.pricePerSeat, 100)
  assert.equal(f.state().subscription.creditBalance, 80)
  assert.equal((await f.review(req({status: 'PAID'}), params)).status, 200)
  assert.equal(f.state().subscriptionWrites, 1)
})
test('seat approval increments seats once and preserves the subscription period', async () => {
  const f = fixture({addSeats: true}); const end = f.state().subscription.currentPeriodEnd
  await f.review(req({status: 'PAID'}), params); await f.review(req({status: 'PAID'}), params)
  assert.equal(f.state().subscription.seatCount, 13)
  assert.equal(f.state().subscription.currentPeriodEnd, end)
  assert.equal(f.state().subscriptionWrites, 1)
})
test('rejection needs a reason and never changes entitlements', async () => {
  const f = fixture()
  assert.equal((await f.review(req({status: 'VOID'}), params)).status, 400)
  assert.equal((await f.review(req({status: 'VOID', note: 'Receipt amount does not match'}), params)).status, 200)
  assert.equal(f.state().subscriptionWrites, 0)
  assert.equal(f.state().invoice.status, 'VOID')
  assert.equal((await f.review(req({status: 'PAID'}), params)).status, 409)
})
test('company administrators cannot approve their own subscription payments', async () => {
  const f = fixture({role: 'COMPANY_ADMIN'})
  assert.equal((await f.review(req({status: 'PAID'}), params)).status, 403)
  assert.equal(f.state().subscriptionWrites, 0)
})
test('changed subscriptions roll back the invoice approval', async () => {
  const f = fixture(); f.changeSeats()
  assert.equal((await f.review(req({status: 'PAID'}), params)).status, 409)
  assert.equal(f.state().invoice.status, 'UNPAID')
  assert.equal(f.state().subscriptionWrites, 0)
})
test('proof submission stays pending and a retry never activates the subscription', async () => {
  const f = fixture({status: 'DRAFT'})
  assert.equal((await f.submit(submission(), params)).status, 200)
  assert.equal((await f.submit(submission(), params)).status, 200)
  assert.equal(f.state().invoice.status, 'UNPAID')
  assert.equal(f.state().subscriptionWrites, 0)
})
test('proof submissions enforce tenant ownership, permission and duplicate protection', async () => {
  const other = fixture({status: 'DRAFT'}); other.changeCompany()
  assert.equal((await other.submit(submission(), params)).status, 409)
  const reader = fixture({status: 'DRAFT', role: 'READER'})
  assert.equal((await reader.submit(submission(), params)).status, 403)
  for (const blocker of ['duplicate', 'pending']) {
    const f = fixture({status: 'DRAFT'}); f[blocker]()
    assert.equal((await f.submit(submission(), params)).status, 409)
    assert.equal(f.state().invoice.status, 'DRAFT')
  }
})
