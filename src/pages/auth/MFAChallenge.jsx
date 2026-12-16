import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function MFAChallenge() {
  const { completeMFAChallenge } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const role      = location.state?.role
  const inputRef  = useRef(null)

  const [code, setCode]       = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { inputRef.current?.focus() }, [])

  const handleChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 6)
    setCode(digits)
    if (digits.length === 6) submit(digits)
  }

  const submit = async (c = code) => {
    if (c.length < 6) return
    setError('')
    setLoading(true)
    const { data, error: err } = await completeMFAChallenge(c)
    setLoading(false)
    if (err) { setError(err.message); setCode(''); inputRef.current?.focus(); return }
    const r = data?.role || role
    if (r === 'admin')       navigate('/counsellorportal/admin/overview', { replace: true })
    else if (r === 'school') navigate('/counsellorportal/school/overview', { replace: true })
    else                     navigate('/counsellorportal/counsellor/caseload', { replace: true })
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#faf6f0' }}>
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div
            className="rounded-2xl overflow-hidden flex items-center justify-center"
            style={{ width: 140, height: 88, background: 'white', boxShadow: '0 2px 12px rgba(45,61,38,0.08)' }}
          >
            <img
              src="/counsellorportal/tot-logo-sofa.webp"
              alt="Tea of Therapy"
              style={{ width: 130, height: 82, objectFit: 'contain' }}
              onError={e => { e.target.style.display = 'none'; e.target.parentNode.innerHTML = '<div style="font-size:13px;color:#2d3d26;font-weight:700;text-align:center;padding:8px">Tea of Therapy</div>' }}
            />
          </div>
        </div>

        <div className="card" style={{ boxShadow: '0 2px 20px rgba(45,61,38,0.07)' }}>
          <div className="flex justify-center mb-4">
            <div className="rounded-2xl flex items-center justify-center" style={{ width: 56, height: 56, background: '#f0eaf8' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <rect x="5" y="11" width="14" height="10" rx="2" stroke="#30072E" strokeWidth="2"/>
                <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="#30072E" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="16" r="1.5" fill="#30072E"/>
              </svg>
            </div>
          </div>

          <h1
            className="text-2xl font-bold mb-1 text-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}
          >
            Two-factor authentication
          </h1>
          <p className="text-sm text-center mb-6" style={{ color: '#6a655f' }}>
            Open your authenticator app and enter the 6-digit code.
          </p>

          <div className="space-y-4">
            <div>
              <label className="label">Authenticator code</label>
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="input text-center tracking-widest"
                style={{ fontSize: 24, letterSpacing: '0.3em', fontWeight: 700 }}
                placeholder="000000"
                value={code}
                onChange={e => handleChange(e.target.value)}
                maxLength={6}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-sm" style={{ background: '#fef2f2', color: '#991b1b' }}>
                {error}
              </div>
            )}

            <button
              className="btn-primary w-full"
              style={{ padding: '12px', fontSize: '15px' }}
              onClick={() => submit()}
              disabled={loading || code.length < 6}
            >
              {loading ? 'Verifying…' : 'Verify'}
            </button>
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/counsellorportal/login')}
              className="text-xs"
              style={{ color: '#a0998f' }}
            >
              ← Back to sign in
            </button>
          </div>

          <div className="mt-6 pt-4" style={{ borderTop: '1px solid #e8e0d4' }}>
            <p className="text-xs text-center" style={{ color: '#a0998f' }}>
              Lost access to your authenticator?{' '}
              <a href="mailto:hello@teaoftherapy.com?subject=Authenticator access" style={{ color: '#87aa6a' }}>
                Contact support
              </a>
            </p>
          </div>
        </div>

        <p className="text-xs text-center mt-6" style={{ color: '#a0998f' }}>
          © Tea of Therapy CIC · Confidential clinical system
        </p>
      </div>
    </div>
  )
}
