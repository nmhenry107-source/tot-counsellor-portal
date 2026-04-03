import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import { CreditCard, CheckCircle, Shield, Zap } from 'lucide-react'
import { TOPUP_PACKS, MOCK_SCHOOLS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

export default function TopUp() {
  const { user } = useAuth()
  const school = MOCK_SCHOOLS.find(s => s.id === user?.school_id) || MOCK_SCHOOLS[0]
  const [selected, setSelected] = useState(null)
  const [step, setStep] = useState(1) // 1=select, 2=payment, 3=confirm
  const [cardForm, setCardForm] = useState({ name: '', number: '', expiry: '', cvc: '' })
  const [processing, setProcessing] = useState(false)
  const [done, setDone] = useState(false)

  const handlePay = async (e) => {
    e.preventDefault()
    setProcessing(true)
    // Simulate Stripe processing
    await new Promise(r => setTimeout(r, 1500))
    setProcessing(false)
    setDone(true)
  }

  if (done && selected) {
    return (
      <Layout title="Top-Up Successful">
        <div className="max-w-md mx-auto card p-8 text-center">
          <div className="w-16 h-16 bg-tot-mist rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-tot-green" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Payment Successful!</h2>
          <p className="text-gray-600 text-sm mb-4">
            <strong>{selected.credits} credits</strong> have been added to {school.name}'s account.
          </p>
          <div className="bg-tot-mist rounded-lg p-4 mb-6 text-left space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Credits added:</span> <span className="font-semibold text-tot-green">+{selected.credits}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">New balance:</span> <span className="font-semibold">{school.credits_remaining + selected.credits}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Amount charged:</span> <span className="font-semibold">£{selected.price.toLocaleString()}</span></div>
          </div>
          <p className="text-xs text-gray-400 mb-5">A confirmation email has been sent to {school.email}</p>
          <button onClick={() => { setDone(false); setSelected(null); setStep(1) }} className="btn-primary w-full">
            Back to Top-Up
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Top Up Credits" subtitle="Add more session credits to your school account">
      <div className="max-w-2xl mx-auto">
        {/* Current balance */}
        <div className="card p-5 mb-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-tot-mist rounded-xl flex items-center justify-center flex-shrink-0">
            <CreditCard size={22} className="text-tot-green" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500">Current balance</p>
            <p className="text-2xl font-bold text-gray-800">{school.credits_remaining} <span className="text-sm font-normal text-gray-500">credits remaining</span></p>
          </div>
          {school.credits_remaining < 12 && (
            <span className="badge-red px-3 py-1.5 text-sm">Low balance</span>
          )}
        </div>

        {step === 1 && (
          <>
            <h2 className="text-base font-semibold text-gray-800 mb-4">Choose a top-up pack</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {TOPUP_PACKS.map(pack => (
                <button
                  key={pack.id}
                  onClick={() => setSelected(pack)}
                  className={`card p-6 text-left hover:border-tot-sage transition-all ${
                    selected?.id === pack.id ? 'border-tot-green ring-2 ring-tot-green' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-800">{pack.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{pack.credits} × 50-min sessions</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                      selected?.id === pack.id ? 'border-tot-green bg-tot-green' : 'border-gray-300'
                    }`}>
                      {selected?.id === pack.id && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>
                  <div className="mt-auto">
                    <p className="text-3xl font-bold text-gray-900">£{pack.price.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 mt-1">£{pack.price_per_credit} per credit · VAT exempt</p>
                  </div>
                  {pack.credits === 20 && (
                    <div className="mt-3 bg-tot-mist text-tot-mid text-xs font-medium px-2 py-1 rounded-md inline-block">
                      Best value
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 mb-6 text-xs text-gray-500">
              <Shield size={14} className="text-gray-400 flex-shrink-0" />
              <span>Payments processed securely via Stripe. Credits added immediately on payment confirmation.</span>
            </div>

            <button
              disabled={!selected}
              onClick={() => setStep(2)}
              className="btn-primary w-full py-3"
            >
              Continue to Payment →
            </button>

            {/* Full packs CTA */}
            <div className="mt-6 bg-gray-50 rounded-xl p-5 text-sm">
              <p className="font-medium text-gray-800 mb-1">Need more credits?</p>
              <p className="text-gray-500">Top-ups are available in 12 or 20 credit increments. For larger packs (36–360 credits) or to discuss an upgrade, please contact your TOT account manager.</p>
            </div>
          </>
        )}

        {step === 2 && selected && (
          <div>
            <div className="card p-5 mb-5 bg-tot-mist border-tot-sage">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-tot-green">{selected.label}</p>
                  <p className="text-sm text-gray-600">{selected.credits} credits</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-800">£{selected.price.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">VAT exempt</p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePay} className="card p-6 space-y-4">
              <h3 className="font-semibold text-gray-800">Payment Details</h3>
              <div className="bg-blue-50 rounded-lg px-3 py-2 text-xs text-blue-700 flex items-center gap-2">
                <Zap size={12} /> Demo mode — no real payment will be taken
              </div>
              <div>
                <label className="label">Cardholder Name</label>
                <input className="input" placeholder="Sarah Mitchell" value={cardForm.name} onChange={e => setCardForm(f => ({...f, name: e.target.value}))} required />
              </div>
              <div>
                <label className="label">Card Number</label>
                <input className="input font-mono" placeholder="4242 4242 4242 4242" value={cardForm.number} onChange={e => setCardForm(f => ({...f, number: e.target.value}))} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Expiry</label>
                  <input className="input" placeholder="MM/YY" value={cardForm.expiry} onChange={e => setCardForm(f => ({...f, expiry: e.target.value}))} required />
                </div>
                <div>
                  <label className="label">CVC</label>
                  <input className="input" placeholder="123" value={cardForm.cvc} onChange={e => setCardForm(f => ({...f, cvc: e.target.value}))} required />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-ghost flex-1">Back</button>
                <button type="submit" disabled={processing} className="btn-primary flex-1 py-3">
                  {processing ? 'Processing…' : `Pay £${selected.price.toLocaleString()}`}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  )
}
