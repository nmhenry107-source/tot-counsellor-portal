import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, IS_MOCK } from '../lib/supabase'
import { MOCK_USERS } from '../lib/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // ── Boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (IS_MOCK) {
      const stored = localStorage.getItem('tot_user')
      if (stored) {
        try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('tot_user') }
      }
      setLoading(false)
      return
    }

    // Real Supabase — restore session from cookie/localStorage
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) _loadProfile(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) _loadProfile(session.user.id)
      else { setUser(null); setLoading(false) }
    })

    return () => subscription.unsubscribe()
  }, [])

  // ── Internal helpers ──────────────────────────────────────────────────────

  const _loadProfile = async (userId) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*, schools(name, pack_type, credits_remaining), counsellors(name, tier)')
      .eq('id', userId)
      .single()
    if (!error && profile) setUser(profile)
    setLoading(false)
  }

  // ── signIn ────────────────────────────────────────────────────────────────
  // dontCommit=true → validates credentials only (used at step 1 of 2FA flow)
  // dontCommit=false (default) → completes the session
  const signIn = async (email, password, dontCommit = false) => {
    if (IS_MOCK) {
      const found = MOCK_USERS.find(
        u => u.email === email.toLowerCase().trim() && u.password === password
      )
      if (!found) return { error: { message: 'Invalid email or password.' } }
      const { password: _pw, ...safeUser } = found
      if (!dontCommit) {
        setUser(safeUser)
        localStorage.setItem('tot_user', JSON.stringify(safeUser))
      }
      return { data: safeUser, error: null }
    }

    // Production path
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: { message: error.message } }

    if (dontCommit) {
      // Immediately sign out — we just confirmed credentials are valid.
      // The real session is created in verifyMFA after the code is checked.
      await supabase.auth.signOut()
      return { data: { email, role: null }, error: null }
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    return profileError
      ? { error: { message: 'Account found but no portal profile exists. Contact support.' } }
      : { data: profile, error: null }
  }

  // ── verifyMFA ─────────────────────────────────────────────────────────────
  // Called at step 2: re-signs in and verifies the TOTP code in one atomic step.
  const verifyMFA = async (email, password, totpCode) => {
    if (IS_MOCK) {
      // Mock validation: admin=123456, everyone else=any 6 digits
      const found = MOCK_USERS.find(
        u => u.email === email.toLowerCase().trim() && u.password === password
      )
      if (!found) return { error: { message: 'Session expired. Please start again.' } }

      const valid = found.role === 'admin'
        ? totpCode === '123456'
        : /^\d{6}$/.test(totpCode)

      if (!valid) return { error: { message: 'Incorrect code. Please try again.' } }

      const { password: _pw, ...safeUser } = found
      setUser(safeUser)
      localStorage.setItem('tot_user', JSON.stringify(safeUser))
      return { data: safeUser, error: null }
    }

    // Production: sign in fresh, then verify MFA factor
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) return { error: { message: 'Session expired. Please start again.' } }

    // Check if user has MFA enrolled
    const { data: factors } = await supabase.auth.mfa.listFactors()
    const totpFactor = factors?.totp?.[0]

    if (!totpFactor) {
      // No MFA enrolled yet — sign in succeeds without code (first-time users)
      const { data: profile } = await supabase
        .from('profiles').select('*').eq('id', signInData.user.id).single()
      return { data: profile, error: null }
    }

    // Challenge → Verify
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
      factorId: totpFactor.id,
    })
    if (challengeError) return { error: { message: 'Could not send MFA challenge. Try again.' } }

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId:    totpFactor.id,
      challengeId: challenge.id,
      code:        totpCode,
    })
    if (verifyError) return { error: { message: 'Incorrect code. Please try again.' } }

    const { data: profile } = await supabase
      .from('profiles').select('*').eq('id', signInData.user.id).single()
    return { data: profile, error: null }
  }

  // ── enrollMFA ─────────────────────────────────────────────────────────────
  // Returns a TOTP URI + QR code for the user to scan in their authenticator app.
  const enrollMFA = async () => {
    if (IS_MOCK) return { data: { uri: 'otpauth://totp/TOT:demo?secret=DEMO', qr: null }, error: null }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Tea of Therapy' })
    return { data, error }
  }

  // ── signOut ───────────────────────────────────────────────────────────────
  const signOut = async () => {
    if (IS_MOCK) {
      setUser(null)
      localStorage.removeItem('tot_user')
      return
    }
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, verifyMFA, enrollMFA, IS_MOCK }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
