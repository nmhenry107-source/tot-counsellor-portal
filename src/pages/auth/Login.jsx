import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { signIn, resetPassword } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [showForgot,  setShowForgot]  = useState(false)
  const [resetSent,   setResetSent]   = useState(false)
  const [resetLoading,setResetLoading]= useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { data, mfaRequired, mfaEnrolled, error: err } = await signIn(email, password)
    setLoading(false)
    if (err) { setError(err.message); return }

    if (mfaRequired) {
      navigate('/counsellorportal/mfa-challenge', { state: { role: data?.role } })
    } else if (mfaEnrolled === false) {
      navigate('/counsellorportal/mfa-setup', { state: { role: data?.role } })
    } else {
      const role = data?.role
      if (role === 'admin')       navigate('/counsellorportal/admin/overview')
      else if (role === 'school') navigate('/counsellorportal/school/overview')
      else                        navigate('/counsellorportal/counsellor/caseload')
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: '#faf6f0' }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div
            className="rounded-2xl overflow-hidden flex items-center justify-center"
            style={{ width: 140, height: 88, background: 'white', boxShadow: '0 2px 12px rgba(45,61,38,0.08)' }}
          >
            <img
              src="/counsellorportal/tot-logo-sofa.webp"
              alt="Tea of Therapy"
              style={{ width: 130, height: 82, objectFit: 'contain' }}
              onError={e => {
                e.target.style.display = 'none'
                e.target.parentNode.innerHTML = '<div style="font-size:13px;color:#2d3d26;font-weight:700;text-align:center;padding:8px">Tea of Therapy</div>'
              }}
            />
          </div>
        </div>

        <div className="card" style={{ boxShadow: '0 2px 20px rgba(45,61,38,0.07)' }}>
          <h1
            className="text-2xl font-bold mb-1 text-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}
          >
            Sign in
          </h1>
          <p className="text-sm text-center mb-6" style={{ color: '#6a655f' }}>
            Tea of Therapy Portal
          </p>

          {!showForgot ? (
            <>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="you@school.sch.uk"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label">Password</label>
                  <input
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-xl px-4 py-3 text-sm" style={{ background: '#fef2f2', color: '#991b1b' }}>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full mt-2"
                  style={{ padding: '12px', fontSize: '15px' }}
                >
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              <div className="mt-4 text-center">
                <button
                  onClick={() => { setShowForgot(true); setError('') }}
                  className="text-xs font-medium transition-colors"
                  style={{ color: '#87aa6a' }}
                >
                  Forgot password?
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {resetSent ? (
                <div className="rounded-xl px-4 py-3 text-sm text-center" style={{ background: '#eef4e8', color: '#2d3d26' }}>
                  ✓ Reset link sent to <strong>{email}</strong>. Check your inbox (and spam folder).
                </div>
              ) : (
                <>
                  <p className="text-sm" style={{ color: '#6a655f' }}>
                    Enter your email address and we'll send you a link to reset your password.
                  </p>
                  <div>
                    <label className="label">Email address</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="you@school.sch.uk"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoFocus
                    />
                  </div>
                  {error && (
                    <div className="rounded-xl px-4 py-3 text-sm" style={{ background: '#fef2f2', color: '#991b1b' }}>{error}</div>
                  )}
                  <button
                    className="btn-primary w-full"
                    style={{ padding: '12px', fontSize: '15px' }}
                    disabled={resetLoading}
                    onClick={async () => {
                      if (!email.trim()) { setError('Please enter your email address.'); return }
                      setResetLoading(true); setError('')
                      const { error: err } = await resetPassword(email.trim())
                      setResetLoading(false)
                      if (err) { setError(err.message); return }
                      setResetSent(true)
                    }}
                  >
                    {resetLoading ? 'Sending…' : 'Send reset link'}
                  </button>
                </>
              )}
              <div className="text-center">
                <button
                  onClick={() => { setShowForgot(false); setResetSent(false); setError('') }}
                  className="text-xs"
                  style={{ color: '#a0998f' }}
                >
                  ← Back to sign in
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 pt-4" style={{ borderTop: '1px solid #e8e0d4' }}>
            <p className="text-xs text-center" style={{ color: '#a0998f' }}>
              Trouble signing in? Contact{' '}
              <span style={{ color: '#87aa6a' }}>hello@teaoftherapy.com</span>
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
