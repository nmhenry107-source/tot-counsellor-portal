import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Eye, EyeOff, ShieldCheck, RefreshCw } from 'lucide-react'


export default function Login() {
  const { signIn, verifyMFA } = useAuth()
  const navigate = useNavigate()

  // Step 1 — credentials
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Step 2 — 2FA
  const [mfaStep, setMfaStep] = useState(false)
  const [pendingUser, setPendingUser] = useState(null)
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [mfaError, setMfaError] = useState('')
  const [mfaLoading, setMfaLoading] = useState(false)
  const [resent, setResent] = useState(false)
  const inputRefs = useRef([])

  useEffect(() => {
    if (mfaStep) inputRefs.current[0]?.focus()
  }, [mfaStep])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { data, error: err } = await signIn(email, password, /* dontCommit */ true)
    setLoading(false)
    if (err) { setError(err.message); return }
    // Credentials valid — move to 2FA step
    setPendingUser(data)
    setMfaStep(true)
  }

  const handleCodeChange = (i, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...code]
    next[i] = val.slice(-1)
    setCode(next)
    if (val && i < 5) inputRefs.current[i + 1]?.focus()
  }

  const handleCodeKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) {
      inputRefs.current[i - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) inputRefs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) inputRefs.current[i + 1]?.focus()
  }

  const handleCodePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setCode(pasted.split(''))
      inputRefs.current[5]?.focus()
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const entered = code.join('')
    if (entered.length < 6) { setMfaError('Please enter the full 6-digit code.'); return }
    setMfaLoading(true)
    setMfaError('')

    // verifyMFA handles both mock validation and real Supabase TOTP verification
    const { data, error: err } = await verifyMFA(email, password, entered)
    setMfaLoading(false)

    if (err) {
      setMfaError(err.message)
      setCode(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
      return
    }

    if (data.role === 'admin') navigate('/admin')
    else if (data.role === 'school') navigate('/school')
    else navigate('/counsellor')
  }

  const handleResend = () => {
    setResent(true)
    setCode(['', '', '', '', '', ''])
    setMfaError('')
    setTimeout(() => setResent(false), 3000)
    inputRefs.current[0]?.focus()
  }

  const demoLogin = (e, d) => { e.preventDefault(); setEmail(d.email); setPassword(d.pw) }

  // ── 2FA screen ────────────────────────────────────────────────
  if (mfaStep) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-tot-cream p-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-tot-mist rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={30} className="text-tot-green" />
            </div>
            <h1 className="text-xl font-bold text-tot-charcoal">Two-Factor Authentication</h1>
            <p className="text-sm text-tot-warmgray mt-2">
              Enter the 6-digit code from your authenticator app
              {pendingUser?.role === 'admin' && (
                <span className="block text-xs text-gray-400 mt-1">(Demo: use <strong>123456</strong>)</span>
              )}
              {pendingUser?.role !== 'admin' && (
                <span className="block text-xs text-gray-400 mt-1">(Demo: any 6 digits)</span>
              )}
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-6">
            {/* 6-digit input */}
            <div className="flex gap-2 justify-center" onPaste={handleCodePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleCodeChange(i, e.target.value)}
                  onKeyDown={e => handleCodeKeyDown(i, e)}
                  className={`w-11 h-14 text-center text-xl font-bold border-2 rounded-xl transition-all outline-none
                    ${digit ? 'border-tot-green bg-tot-mist text-tot-green' : 'border-gray-200 bg-white text-gray-800'}
                    focus:border-tot-green focus:ring-2 focus:ring-tot-light`}
                />
              ))}
            </div>

            {mfaError && (
              <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg border border-red-100 text-center">
                {mfaError}
              </div>
            )}
            {resent && (
              <div className="bg-tot-mist text-tot-green text-sm px-3 py-2 rounded-lg text-center">
                A new code has been sent.
              </div>
            )}

            <button
              type="submit"
              disabled={mfaLoading || code.join('').length < 6}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              {mfaLoading ? <><RefreshCw size={15} className="animate-spin" /> Verifying…</> : 'Verify & Sign In'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs text-gray-400">
            <button type="button" onClick={handleResend} className="hover:text-tot-green transition-colors">
              Resend code
            </button>
            <button
              type="button"
              onClick={() => { setMfaStep(false); setPendingUser(null); setCode(['', '', '', '', '', '']); setMfaError('') }}
              className="hover:text-gray-600 transition-colors"
            >
              ← Back to login
            </button>
          </div>

          <div className="mt-8 bg-gray-50 rounded-xl p-4 text-xs text-gray-500 space-y-1.5">
            <p className="font-semibold text-gray-700">In production this uses:</p>
            <p>• Supabase MFA — TOTP (Time-based One-Time Password)</p>
            <p>• Compatible with Google Authenticator, Authy, 1Password</p>
            <p>• 30-second rotating codes — never reusable</p>
            <p>• Admin accounts require 2FA by policy</p>
          </div>

          <p className="mt-6 text-xs text-gray-400 text-center">
            © 2024 Tea of Therapy LTD · UK-hosted · GDPR Compliant
          </p>
        </div>
      </div>
    )
  }

  // ── Credentials screen ────────────────────────────────────────
  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-tot-mist flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-tot-light opacity-30" />
        <div className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-tot-sage opacity-40" />
        <div className="absolute top-1/3 right-8 w-24 h-24 rounded-full bg-tot-green opacity-20" />

        <div className="relative z-10 text-center max-w-sm">
          <img
            src="/logo.png"
            alt="Tea of Therapy"
            className="w-64 mx-auto mb-8 drop-shadow-md"
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
          />
          <div className="w-40 h-40 mx-auto mb-8 hidden items-center justify-center text-8xl">🍵</div>

          <h2 className="text-2xl font-bold text-tot-charcoal mb-3">School Portal</h2>
          <p className="text-tot-warmgray leading-relaxed text-sm">
            Supporting children's mental health and wellbeing across schools in the UK.
            A safe, simple platform for schools, counsellors and the TOT team.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 text-center">
            {[
              { v: '4', l: 'Active Schools' },
              { v: '3', l: 'Counsellors' },
              { v: '6+', l: 'Students Helped' },
            ].map(s => (
              <div key={s.l} className="bg-white/60 rounded-xl p-3">
                <p className="text-xl font-bold text-tot-orange">{s.v}</p>
                <p className="text-xs text-tot-warmgray mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>

          {/* Security badges */}
          <div className="mt-8 flex flex-wrap gap-2 justify-center">
            {['🔒 2FA Protected', '🇬🇧 UK-Hosted', '✅ GDPR Compliant', '🛡 Encrypted'].map(b => (
              <span key={b} className="text-xs bg-white/70 text-tot-warmgray px-2 py-1 rounded-full">{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-tot-cream">
        <div className="lg:hidden text-center mb-8">
          <img src="/logo.png" alt="Tea of Therapy" className="h-20 mx-auto mb-2"
            onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block' }} />
          <span className="hidden text-5xl">🍵</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-tot-charcoal">Welcome back</h1>
            <p className="text-tot-warmgray text-sm mt-1">Sign in to your TOT portal</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                placeholder="you@school.sch.uk"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
              {loading ? 'Checking credentials…' : <><ShieldCheck size={15} /> Sign In with 2FA</>}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-gray-200">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Demo accounts</p>
            <div className="space-y-2">
              {[
                { label: 'TOT Admin', email: 'admin@teaoftherapy.co.uk', pw: 'admin123',
                  color: 'bg-tot-mist text-tot-mid border border-tot-light' },
                { label: 'School (DSL)', email: 'dsl@greenfield.sch.uk', pw: 'school123',
                  color: 'bg-orange-50 text-tot-orange border border-orange-200' },
                { label: 'Counsellor', email: 'emma@counsellor.com', pw: 'counsel123',
                  color: 'bg-amber-50 text-amber-700 border border-amber-200' },
              ].map(d => (
                <button
                  key={d.email}
                  type="button"
                  onClick={e => demoLogin(e, d)}
                  className={`${d.color} w-full text-xs font-medium px-3 py-2.5 rounded-lg text-left hover:opacity-80 transition-opacity flex items-center justify-between`}
                >
                  <span className="font-semibold">{d.label}</span>
                  <span className="opacity-75">{d.email}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">Click to pre-fill, then Sign In</p>
          </div>
        </div>

        <p className="mt-10 text-xs text-gray-400 text-center">
          © 2024 Tea of Therapy LTD · UK-hosted · GDPR Compliant
        </p>
      </div>
    </div>
  )
}
