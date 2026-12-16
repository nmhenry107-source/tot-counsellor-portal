import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import QRCode from 'qrcode'
import { useAuth } from '../../contexts/AuthContext'

export default function MFASetup() {
  const { enrollMFA, completeMFASetup } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const role      = location.state?.role
  const inputRef  = useRef(null)

  const [qrDataUrl, setQrDataUrl] = useState('')
  const [secret,    setSecret]   = useState('')
  const [factorId,  setFactorId] = useState('')
  const [showSecret, setShowSecret] = useState(false)
  const [code,     setCode]     = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const [enrolling, setEnrolling] = useState(true)

  useEffect(() => {
    enrollMFA().then(async ({ data, error: err }) => {
      setEnrolling(false)
      if (err) { setError('Could not start setup. Please go back and sign in again.'); return }
      setFactorId(data.id)
      setSecret(data.totp?.secret || '')
      const uri = data.totp?.uri
      if (uri) {
        try {
          const url = await QRCode.toDataURL(uri, { width: 200, margin: 1, color: { dark: '#30072E', light: '#ffffff' } })
          setQrDataUrl(url)
        } catch {}
      }
      setTimeout(() => inputRef.current?.focus(), 100)
    })
  }, [])

  const handleChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 6)
    setCode(digits)
    if (digits.length === 6) submit(digits)
  }

  const submit = async (c = code) => {
    if (c.length < 6 || !factorId) return
    setError('')
    setLoading(true)
    const { data, error: err } = await completeMFASetup(factorId, c)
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
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" stroke="#30072E" strokeWidth="2"/>
                <path d="M12 6v6l4 2" stroke="#30072E" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </div>

          <h1
            className="text-2xl font-bold mb-1 text-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}
          >
            Set up two-factor authentication
          </h1>
          <p className="text-sm text-center mb-6" style={{ color: '#6a655f' }}>
            This keeps your data secure. You only need to do this once.
          </p>

          {enrolling ? (
            <div className="text-center py-8" style={{ color: '#6a655f' }}>Preparing setup…</div>
          ) : error && !factorId ? (
            <div>
              <div className="rounded-xl px-4 py-3 text-sm mb-4" style={{ background: '#fef2f2', color: '#991b1b' }}>{error}</div>
              <button className="btn-primary w-full" onClick={() => navigate('/counsellorportal/login')}>Back to sign in</button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Step 1 */}
              <div>
                <p className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>
                  1 · Open your authenticator app and scan this code
                </p>
                <p className="text-xs mb-3" style={{ color: '#6a655f' }}>
                  Google Authenticator, Microsoft Authenticator, or Authy all work.
                </p>
                {qrDataUrl && (
                  <div
                    className="flex justify-center rounded-2xl p-4 mb-2"
                    style={{ background: 'white', border: '1px solid #e8e0d4' }}
                  >
                    <img src={qrDataUrl} alt="QR code for authenticator" style={{ width: 200, height: 200 }} />
                  </div>
                )}
                <div className="text-center">
                  <button
                    onClick={() => setShowSecret(s => !s)}
                    className="text-xs"
                    style={{ color: '#87aa6a' }}
                  >
                    {showSecret ? 'Hide' : 'Can\'t scan? Enter the code manually'}
                  </button>
                  {showSecret && secret && (
                    <div
                      className="mt-2 rounded-xl px-3 py-2 text-xs font-mono text-center select-all"
                      style={{ background: '#f0eaf8', color: '#30072E', wordBreak: 'break-all' }}
                    >
                      {secret}
                    </div>
                  )}
                </div>
              </div>

              {/* Step 2 */}
              <div>
                <p className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>
                  2 · Enter the 6-digit code from the app to confirm
                </p>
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
                {loading ? 'Activating…' : 'Activate and continue'}
              </button>
            </div>
          )}

          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/counsellorportal/login')}
              className="text-xs"
              style={{ color: '#a0998f' }}
            >
              ← Back to sign in
            </button>
          </div>
        </div>

        <p className="text-xs text-center mt-6" style={{ color: '#a0998f' }}>
          © Tea of Therapy CIC · Confidential clinical system
        </p>
      </div>
    </div>
  )
}
