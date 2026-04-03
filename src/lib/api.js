/**
 * TOT School Portal — Data Access Layer
 *
 * IS_MOCK = true  → returns mock data instantly (demo / development)
 * IS_MOCK = false → queries real Supabase tables with RLS enforced
 *
 * Every function returns { data, error } matching the Supabase response shape
 * so callers never need to know which mode they are in.
 */

import { supabase, IS_MOCK } from './supabase'
import {
  MOCK_SCHOOLS,
  MOCK_REFERRALS,
  MOCK_COUNSELLORS,
  MOCK_SESSIONS,
  MOCK_WELLBEING_AUDITS,
  MOCK_REVIEWS,
  MOCK_MONTHLY_REPORTS,
  MOCK_COUNSELLOR_PAYMENTS,
  MOCK_INVOICES,
} from './mockData'

// ─── Utility ────────────────────────────────────────────────────────────────

const ok  = (data)  => ({ data, error: null })
const err = (msg)   => ({ data: null, error: { message: msg } })

// ─── Schools ────────────────────────────────────────────────────────────────

export async function getSchools() {
  if (IS_MOCK) return ok(MOCK_SCHOOLS)
  const { data, error } = await supabase
    .from('schools')
    .select('*')
    .order('name')
  return { data, error }
}

export async function getSchool(id) {
  if (IS_MOCK) {
    const found = MOCK_SCHOOLS.find(s => s.id === id)
    return found ? ok(found) : err('School not found')
  }
  return supabase.from('schools').select('*').eq('id', id).single()
}

export async function updateSchool(id, updates) {
  if (IS_MOCK) return ok({ id, ...updates })
  return supabase.from('schools').update(updates).eq('id', id).select().single()
}

export async function createSchool(values) {
  if (IS_MOCK) return ok({ id: `school-${Date.now()}`, ...values, created_at: new Date().toISOString() })
  return supabase.from('schools').insert(values).select().single()
}

// ─── Counsellors ─────────────────────────────────────────────────────────────

export async function getCounsellors() {
  if (IS_MOCK) return ok(MOCK_COUNSELLORS)
  return supabase.from('counsellors').select('*').order('name')
}

export async function getCounsellor(id) {
  if (IS_MOCK) {
    const found = MOCK_COUNSELLORS.find(c => c.id === id)
    return found ? ok(found) : err('Counsellor not found')
  }
  return supabase.from('counsellors').select('*').eq('id', id).single()
}

export async function updateCounsellor(id, updates) {
  if (IS_MOCK) return ok({ id, ...updates })
  return supabase.from('counsellors').update(updates).eq('id', id).select().single()
}

export async function createCounsellor(values) {
  if (IS_MOCK) return ok({ id: `c-${Date.now()}`, ...values, created_at: new Date().toISOString() })
  return supabase.from('counsellors').insert(values).select().single()
}

// ─── Referrals ───────────────────────────────────────────────────────────────

export async function getReferrals(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_REFERRALS]
    if (filters.school_id)     data = data.filter(r => r.school_id     === filters.school_id)
    if (filters.counsellor_id) data = data.filter(r => r.counsellor_id === filters.counsellor_id)
    if (filters.status)        data = data.filter(r => r.status        === filters.status)
    return ok(data)
  }
  let q = supabase
    .from('student_referrals')
    .select('*, schools(name), counsellors(name)')
    .order('created_at', { ascending: false })
  if (filters.school_id)     q = q.eq('school_id',     filters.school_id)
  if (filters.counsellor_id) q = q.eq('counsellor_id', filters.counsellor_id)
  if (filters.status)        q = q.eq('status',        filters.status)
  return q
}

export async function getReferral(id) {
  if (IS_MOCK) {
    const found = MOCK_REFERRALS.find(r => r.id === id)
    return found ? ok(found) : err('Referral not found')
  }
  return supabase
    .from('student_referrals')
    .select('*, schools(name), counsellors(name)')
    .eq('id', id)
    .single()
}

export async function createReferral(values) {
  if (IS_MOCK) return ok({ id: `ref-${Date.now()}`, sessions_completed: 0, ...values, created_at: new Date().toISOString() })
  return supabase.from('student_referrals').insert(values).select().single()
}

export async function updateReferral(id, updates) {
  if (IS_MOCK) return ok({ id, ...updates })
  return supabase.from('student_referrals').update(updates).eq('id', id).select().single()
}

export async function assignCounsellor(referralId, counsellorId) {
  if (IS_MOCK) return ok({ id: referralId, counsellor_id: counsellorId, status: 'active' })
  return supabase
    .from('student_referrals')
    .update({ counsellor_id: counsellorId, status: 'active' })
    .eq('id', referralId)
    .select()
    .single()
}

// ─── Sessions ────────────────────────────────────────────────────────────────

export async function getSessions(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_SESSIONS]
    if (filters.referral_id)   data = data.filter(s => s.referral_id   === filters.referral_id)
    if (filters.counsellor_id) data = data.filter(s => s.counsellor_id === filters.counsellor_id)
    return ok(data)
  }
  let q = supabase
    .from('sessions')
    .select('*, student_referrals(initials, school_id)')
    .order('session_date', { ascending: false })
  if (filters.referral_id)   q = q.eq('referral_id',   filters.referral_id)
  if (filters.counsellor_id) q = q.eq('counsellor_id', filters.counsellor_id)
  return q
}

export async function logSession(values) {
  if (IS_MOCK) return ok({ id: `s-${Date.now()}`, ...values, created_at: new Date().toISOString() })
  return supabase.from('sessions').insert(values).select().single()
}

// ─── Wellbeing Audits ────────────────────────────────────────────────────────

export async function getAudits(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_WELLBEING_AUDITS]
    if (filters.referral_id) data = data.filter(a => a.referral_id === filters.referral_id)
    return ok(data)
  }
  let q = supabase.from('wellbeing_audits').select('*').order('completed_at')
  if (filters.referral_id) q = q.eq('referral_id', filters.referral_id)
  return q
}

export async function saveAudit(values) {
  if (IS_MOCK) return ok({ id: `wa-${Date.now()}`, ...values, completed_at: new Date().toISOString() })
  return supabase.from('wellbeing_audits').insert(values).select().single()
}

// ─── Reviews ─────────────────────────────────────────────────────────────────

export async function getReviews(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_REVIEWS]
    if (filters.referral_id)    data = data.filter(r => r.referral_id    === filters.referral_id)
    if (filters.school_id) {
      const schoolRefs = MOCK_REFERRALS.filter(r => r.school_id === filters.school_id).map(r => r.id)
      data = data.filter(r => schoolRefs.includes(r.referral_id))
    }
    if (filters.visible_to_school) data = data.filter(r => r.visible_to_school)
    return ok(data)
  }
  let q = supabase
    .from('reviews')
    .select('*, counsellors(name), student_referrals(initials, school_id)')
    .order('created_at', { ascending: false })
  if (filters.referral_id) q = q.eq('referral_id', filters.referral_id)
  if (filters.visible_to_school) q = q.eq('visible_to_school', true)
  return q
}

export async function saveReview(values) {
  if (IS_MOCK) return ok({ id: `rv-${Date.now()}`, ...values, created_at: new Date().toISOString() })
  return supabase.from('reviews').insert(values).select().single()
}

// ─── Monthly Reports ─────────────────────────────────────────────────────────

export async function getReports(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_MONTHLY_REPORTS]
    if (filters.school_id) data = data.filter(r => r.school_id === filters.school_id)
    return ok(data)
  }
  let q = supabase
    .from('monthly_reports')
    .select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
  if (filters.school_id) q = q.eq('school_id', filters.school_id)
  return q
}

// ─── Counsellor Payments ─────────────────────────────────────────────────────

export async function getPayments(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_COUNSELLOR_PAYMENTS]
    if (filters.counsellor_id) data = data.filter(p => p.counsellor_id === filters.counsellor_id)
    if (filters.month)         data = data.filter(p => p.month === filters.month)
    if (filters.year)          data = data.filter(p => p.year  === filters.year)
    return ok(data)
  }
  let q = supabase
    .from('counsellor_payments')
    .select('*, counsellors(name)')
    .order('year',  { ascending: false })
    .order('month', { ascending: false })
  if (filters.counsellor_id) q = q.eq('counsellor_id', filters.counsellor_id)
  if (filters.month)         q = q.eq('month', filters.month)
  if (filters.year)          q = q.eq('year',  filters.year)
  return q
}

export async function markPaymentPaid(id) {
  if (IS_MOCK) return ok({ id, status: 'paid' })
  return supabase.from('counsellor_payments').update({ status: 'paid' }).eq('id', id).select().single()
}

// ─── Invoices ────────────────────────────────────────────────────────────────

export async function getInvoices(filters = {}) {
  if (IS_MOCK) {
    let data = [...MOCK_INVOICES]
    if (filters.school_id) data = data.filter(i => i.school_id === filters.school_id)
    if (filters.status)    data = data.filter(i => i.status    === filters.status)
    return ok(data)
  }
  let q = supabase
    .from('invoices')
    .select('*, schools(name)')
    .order('created_at', { ascending: false })
  if (filters.school_id) q = q.eq('school_id', filters.school_id)
  if (filters.status)    q = q.eq('status',    filters.status)
  return q
}

export async function createInvoice(values) {
  if (IS_MOCK) return ok({ id: `inv-${Date.now()}`, status: 'draft', ...values, created_at: new Date().toISOString() })
  return supabase.from('invoices').insert(values).select().single()
}

export async function updateInvoice(id, updates) {
  if (IS_MOCK) return ok({ id, ...updates })
  return supabase.from('invoices').update(updates).eq('id', id).select().single()
}

export async function markInvoiceSent(id) {
  return updateInvoice(id, { status: 'sent', issued_at: new Date().toISOString() })
}

export async function markInvoicePaid(id) {
  return updateInvoice(id, { status: 'paid', paid_at: new Date().toISOString() })
}
