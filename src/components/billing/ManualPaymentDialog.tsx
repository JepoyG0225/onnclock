'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface Method { code: string; label: string; qrImageUrl: string | null; instructions: string | null; accountName: string | null; accountNumber: string | null }
export function ManualPaymentDialog({ invoice, onClose, onSubmitted }: {
  invoice: { invoiceId: string; invoiceNo: string; amountDue: number }
  onClose: () => void
  onSubmitted: () => void
}) {
  const [methods, setMethods] = useState<Method[]>([])
  const [code, setCode] = useState('')
  const [proof, setProof] = useState('')
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    fetch('/api/billing/payment-methods').then(async res => {
      if (!res.ok) throw new Error('Unable to load payment methods.')
      const data = await res.json()
      const available = data.methods.filter((m: Method) => m.qrImageUrl)
      setMethods(available)
      setCode(available[0]?.code ?? '')
      if (!available.length) setError('No QR payment methods are available. Contact the system administrator.')
    }).catch(e => setError(e.message))
  }, [])
  const method = methods.find(m => m.code === code)
  async function submit() {
    setBusy(true); setError('')
    try {
      const res = await fetch(`/api/billing/manual/${invoice.invoiceId}/submit`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethodCode: code, reference, proofOfPaymentDataUrl: proof }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Unable to submit receipt.')
      toast.success('Payment submitted. Awaiting system-admin approval.')
      onSubmitted()
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to submit receipt.') }
    finally { setBusy(false) }
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="manual-payment-title">
    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 space-y-4 shadow-xl">
      <h2 id="manual-payment-title" className="text-xl font-bold">Scan QR & upload payment proof</h2>
      <p className="text-sm text-slate-600">1. Scan or save the QR below. 2. Pay the exact amount. 3. Upload your receipt for review.</p>
      <div className="rounded-xl bg-slate-100 p-3"><p className="text-2xl font-bold">₱{invoice.amountDue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p><p className="text-xs">{invoice.invoiceNo}</p></div>
      <label className="block text-sm font-semibold">Payment method
        <select disabled={busy} value={code} onChange={e => setCode(e.target.value)} className="mt-1 w-full rounded-lg border p-2">
          {methods.map(m => <option key={m.code} value={m.code}>{m.label}</option>)}
        </select>
      </label>
      {method?.qrImageUrl && <div className="text-center space-y-2">
        <img src={method.qrImageUrl} alt={`${method.label} payment QR`} className="mx-auto max-h-72 max-w-full object-contain" />
        <a href={method.qrImageUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open / save QR code</a>
        <p className="text-sm">{method.accountName} {method.accountNumber}</p>
        {method.instructions && <p className="text-sm text-slate-600">{method.instructions}</p>}
      </div>}
      <label className="block text-sm font-semibold">Transfer reference
        <input disabled={busy} value={reference} maxLength={80} onChange={e => setReference(e.target.value)} className="mt-1 w-full rounded-lg border p-2" placeholder="Reference from your payment receipt" />
      </label>
      <label className="block text-sm font-semibold">Proof of payment (PNG, JPG or WebP, up to 1.8 MB)
        <input disabled={busy || reading} type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 block w-full text-sm" onChange={async e => {
          setProof(''); setError('')
          const file = e.target.files?.[0]
          if (!file) return
          if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1_800_000) { setError('Choose a PNG, JPG or WebP image up to 1.8 MB.'); return }
          setReading(true)
          try {
            const result = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(String(reader.result))
              reader.onerror = () => reject(new Error('Unable to read receipt.'))
              reader.readAsDataURL(file)
            })
            setProof(result)
          } catch { setError('Unable to read receipt. Select the file again.') }
          finally { setReading(false) }
        }} />
      </label>
      {proof && <img src={proof} alt="Selected payment receipt" className="max-h-40 mx-auto rounded border" />}
      <p className="text-xs text-slate-500">Your subscription or additional seats will activate after the system administrator verifies your payment.</p>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button disabled={busy} onClick={onClose} className="flex-1 rounded-lg border p-3">Close</button>
        <button disabled={busy || reading || !proof || !code || !reference.trim()} onClick={submit} className="flex-1 rounded-lg bg-black text-white p-3 disabled:opacity-40">{busy ? 'Submitting…' : 'Submit for approval'}</button>
      </div>
    </div>
  </div>
}
