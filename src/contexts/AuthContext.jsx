import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase, IS_MOCK } from '../lib/supabase'
import { MOCK_USERS } from '../lib/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // ── Boot ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!supabase) {
      // No Supabase at all — pure local mock only
      const stored = localStorage.getItem('tot_user')
      if (stored) {
        try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('tot_user') }
      }
      setLoading(false)
      return
    }

    // Supabase is available (IS_MOCK may still be true for data display).
    // Check localStorage first (mock demo session), then fall back to
    // a real Supabase session so both paths work simultaneously.
    const stored = localStorage.getItem('tot_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('tot_user') }
      setLoading(false)
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      // Only use Supabase session if there's no active mock session
      if (session && !localStorage.getItem('tot_user')) {
        _loadProfile(session.user.id)
      } else if (!stored) {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (localStorage.getItem('tot_user')) return // mock session takes priority
      if (session) _loadProfile(session.user.id)
      else { setUser(null); setLoading(false) }
    })

    return () => subscription.unsubscribe()
  }, [])

  // ── Internal helpers ──────────────────────────────────────────────────────

  const _loadProfile = async (userId) => {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (!error && profile) setUser(profile)
    setLoading(false)
  }

  // ── signIn ────────────────────────────────────────────────────────────────
  // dontCommit=true → validates credentials only (used at step 1 of 2FA flow)
  // dontCommit=false (default) → completes the session
  const signIn = async (email, password, dontCommit = false) => {
    // ── Mock path: check demo accounts first ──────────────────────────────
    if (IS_MOCK) {
      const found = MOCK_USERS.find(
        u => u.email === email.toLowerCase().trim() && u.password === password
      )
      if (found) {
        const { password: _pw, ...safeUser } = found
        if (!dontCommit) {
          setUser(safeUser)
          localStorage.setItem('tot_user', JSON.stringify(safeUser))
        }
        return { data: safeUser, error: null }
      }

      // Demo credentials didn't match — fall through to real Supabase so the
      // actual admin account (and any future real users) can still log in.
      if (!supabase) return { error: { message: 'Invalid email or password.' } }
    }

    // ── Real Supabase path ─────────────────────────────────────────────────
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: { message: error.message } }

    if (dontCommit) {
      await supabase.auth.signOut()
      return { data: { email, role: null }, error: null }
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single()

    if (profileError) return { error: { message: 'Account found but no portal profile exists. Contact support.' } }
    setUser(profile)
    return { data: profile, error: null }
  }

  // ── verifyMFA ─────────────────────────────────────────────────────────────
  // Called at step 2: re-signs in and verifies the TOTP code in one atomic step.
  const verifyMFA = async (email, password, totpCode) => {
    if (IS_MOCK) {
      // Mock validation: admin=123456, everyone else=any 6 digits
      const found = MOCK_USERS.find(
        u => u.email === email.toLowerCase().trim() && u.password === password
      )
      if (found) {
        const valid = found.role === 'admin'
          ? totpCode === '123456'
          : /^\d{6}$/.test(totpCode)
        if (!valid) return { error: { message: 'Incorrect code. Please try again.' } }
        const { password: _pw, ...safeUser } = found
        setUser(safeUser)
        localStorage.setItem('tot_user', JSON.stringify(safeUser))
        return { data: safeUser, error: null }
      }
      // Not a demo account — fall through to real Supabase MFA check
      if (!supabase) return { error: { message: 'Session expired. Please start again.' } }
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

  // ── inviteUser ────────────────────────────────────────────────────────────
  // Sends a Supabase invite email so new schools/counsellors can set their password.
  const inviteUser = async ({ email, name, role, school_id, counsellor_id, password }) => {
    // Use plain fetch so no active session is required (Edge Function is public,
    // secured by a shared secret instead of JWT).
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const anonKey     = import.meta.env.VITE_SUPABASE_ANON_KEY

    // Guard: if Supabase isn't configured yet, give a clear message
    if (!supabaseUrl || supabaseUrl.includes('placeholder') || !anonKey) {
      return {
        error: {
          message: 'Live emails require a Supabase connection. Please contact your developer to connect the database, then try again. The school has been added to the demo list.',
        },
      }
    }

    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/invite-user`, {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': anonKey,
          'Authorization': `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          email, name, role, school_id, counsellor_id,
          ...(password ? { password } : {}),
          secret: 'tot-invite-2024',
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || json.error) return { error: { message: json.error || `Server error (${res.status}). Check your Supabase edge function is deployed.` } }
      return { data: json, error: null }
    } catch (e) {
      return { error: { message: `Could not reach Supabase: ${e.message}. Check your internet connection or Supabase URL.` } }
    }
  }

  // ── enrollMFA ─────────────────────────────────────────────────────────────
  // Returns a TOTP URI + QR code for the user to scan in their authenticator app.
  const enrollMFA = async () => {
    if (IS_MOCK) return { data: { uri: 'otpauth://totp/TOT:demo?secret=DEMO', qr: null }, error: null }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Tea of Therapy' })
    return { data, error }
  }

  // ── updateProfile ─────────────────────────────────────────────────────────
  // Updates in-memory user + localStorage (mock) or Supabase (live).
  const updateProfile = async (fields) => {
    if (IS_MOCK || localStorage.getItem('tot_user')) {
      const updated = { ...user, ...fields }
      setUser(updated)
      localStorage.setItem('tot_user', JSON.stringify(updated))
      return { error: null }
    }
    const { error } = await supabase.from('profiles').update(fields).eq('id', user.id)
    if (!error) setUser(u => ({ ...u, ...fields }))
    return { error }
  }

  // ── resetPassword ─────────────────────────────────────────────────────────
  const resetPassword = async (email) => {
    if (IS_MOCK || !supabase) {
      // In demo mode there's no real auth — just pretend it worked
      return { error: null }
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/counsellorportal/reset-password`,
    })
    return { error }
  }

  // ── signOut ───────────────────────────────────────────────────────────────
  const signOut = async () => {
    setUser(null)
    localStorage.removeItem('tot_user')
    if (supabase) await supabase.auth.signOut().catch(() => {})
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, resetPassword, verifyMFA, enrollMFA, inviteUser, updateProfile, IS_MOCK }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
