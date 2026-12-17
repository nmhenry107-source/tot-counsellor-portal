import { supabase } from './supabase'

// ── local storage helpers ──────────────────────────────────────────────────
const readLocal  = (key, fb) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fb } catch { return fb } }
const writeLocal = (key, v)  => localStorage.setItem(key, JSON.stringify(v))

// ── children ──────────────────────────────────────────────────────────────

export async function getChildren(schoolId) {
  if (!supabase) return readLocal('tot_children', []).filter(c => c.schoolId === schoolId)
  const { data } = await supabase.from('children').select('*').eq('school_id', schoolId).order('created_at', { ascending: false })
  return (data || []).map(normaliseChild)
}

export async function getAllChildren() {
  if (!supabase) return readLocal('tot_children', [])
  const { data } = await supabase.from('children').select('*').order('created_at', { ascending: false })
  return (data || []).map(normaliseChild)
}

export async function upsertChild(child) {
  const row = denormaliseChild(child)
  if (!supabase) {
    const all = readLocal('tot_children', [])
    const idx = all.findIndex(c => c.code === child.code)
    if (idx >= 0) all[idx] = { ...all[idx], ...child }
    else all.unshift(child)
    writeLocal('tot_children', all)
    return child
  }
  const { data, error } = await supabase.from('children').upsert(row, { onConflict: 'code' }).select().single()
  if (error) throw error
  return normaliseChild(data)
}

export async function updateChild(code, patch) {
  if (!supabase) {
    const all = readLocal('tot_children', [])
    const updated = all.map(c => c.code === code ? { ...c, ...patch } : c)
    writeLocal('tot_children', updated)
    return
  }
  await supabase.from('children').update(denormaliseChild(patch)).eq('code', code)
}

// ── session notes ─────────────────────────────────────────────────────────

export async function getNotes(childCode) {
  if (!supabase) {
    const all = readLocal('tot_session_notes', {})
    return all[childCode] || []
  }
  const { data } = await supabase.from('session_notes').select('*').eq('child_code', childCode).order('created_at', { ascending: false })
  return (data || []).map(r => ({ date: r.date, text: r.note, id: r.id }))
}

export async function addNote(childCode, schoolId, text) {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const note  = { date: today, text }
  if (!supabase) {
    const all = readLocal('tot_session_notes', {})
    all[childCode] = [note, ...(all[childCode] || [])]
    writeLocal('tot_session_notes', all)
    return note
  }
  await supabase.from('session_notes').insert({ child_code: childCode, school_id: schoolId, date: today, note: text })
  return note
}

// ── disclosures ───────────────────────────────────────────────────────────

export async function getDisclosures(schoolId) {
  if (!supabase) return readLocal('tot_disclosures', []).filter(d => d.schoolId === schoolId)
  const { data } = await supabase.from('disclosures').select('*').eq('school_id', schoolId).order('created_at', { ascending: false })
  return (data || []).map(normaliseDisclosure)
}

export async function getAllDisclosures() {
  if (!supabase) return readLocal('tot_disclosures', [])
  const { data } = await supabase.from('disclosures').select('*').order('created_at', { ascending: false })
  return (data || []).map(normaliseDisclosure)
}

export async function saveDisclosure(disclosure) {
  if (!supabase) {
    const all = readLocal('tot_disclosures', [])
    writeLocal('tot_disclosures', [disclosure, ...all])
    return
  }
  await supabase.from('disclosures').upsert(denormaliseDisclosure(disclosure), { onConflict: 'id' })
}

export async function updateDisclosure(id, patch) {
  if (!supabase) {
    const all = readLocal('tot_disclosures', [])
    writeLocal('tot_disclosures', all.map(d => d.id === id ? { ...d, ...patch } : d))
    return
  }
  await supabase.from('disclosures').update(denormaliseDisclosure(patch)).eq('id', id)
}

// ── field mapping (camelCase ↔ snake_case) ────────────────────────────────

function normaliseChild(r) {
  return {
    code:           r.code,
    schoolId:       r.school_id,
    initials:       r.initials,
    year:           r.year,
    age:            r.age,
    issue:          r.issue,
    additional:     r.additional_issues,
    status:         r.status,
    session:        r.session,
    total:          r.total,
    send:           r.send,
    consent:        r.consent,
    gender:         r.gender,
    ethnicity:      r.ethnicity,
    pupilPremium:   r.pupil_premium,
    lookedAfter:    r.looked_after,
    youngCarer:     r.young_carer,
    referredBy:     r.referred_by,
    referralNotes:  r.referral_notes,
    sessionsAttended: r.sessions_attended,
    sessionsMissed:   r.sessions_missed,
    sessionSlots:     r.session_slots,
  }
}

function denormaliseChild(c) {
  const out = {}
  if (c.code          !== undefined) out.code             = c.code
  if (c.schoolId      !== undefined) out.school_id        = c.schoolId
  if (c.initials      !== undefined) out.initials         = c.initials
  if (c.year          !== undefined) out.year             = c.year
  if (c.age           !== undefined) out.age              = c.age
  if (c.issue         !== undefined) out.issue            = c.issue
  if (c.additional    !== undefined) out.additional_issues = c.additional
  if (c.status        !== undefined) out.status           = c.status
  if (c.session       !== undefined) out.session          = c.session
  if (c.total         !== undefined) out.total            = c.total
  if (c.send          !== undefined) out.send             = c.send
  if (c.consent       !== undefined) out.consent          = c.consent
  if (c.gender        !== undefined) out.gender           = c.gender
  if (c.ethnicity     !== undefined) out.ethnicity        = c.ethnicity
  if (c.pupilPremium  !== undefined) out.pupil_premium    = c.pupilPremium
  if (c.lookedAfter   !== undefined) out.looked_after     = c.lookedAfter
  if (c.youngCarer    !== undefined) out.young_carer      = c.youngCarer
  if (c.referredBy    !== undefined) out.referred_by      = c.referredBy
  if (c.referralNotes !== undefined) out.referral_notes   = c.referralNotes
  if (c.sessionsAttended !== undefined) out.sessions_attended = c.sessionsAttended
  if (c.sessionsMissed   !== undefined) out.sessions_missed   = c.sessionsMissed
  if (c.sessionSlots     !== undefined) out.session_slots     = c.sessionSlots
  return out
}

function normaliseDisclosure(r) {
  return {
    id:          r.id,
    schoolId:    r.school_id,
    childCode:   r.child_code,
    type:        r.type,
    severity:    r.severity,
    description: r.description,
    actions:     r.actions,
    reportedBy:  r.reported_by,
    reportedTo:  r.reported_to,
    date:        r.date,
  }
}

function denormaliseDisclosure(d) {
  const out = {}
  if (d.id          !== undefined) out.id          = d.id
  if (d.schoolId    !== undefined) out.school_id   = d.schoolId
  if (d.childCode   !== undefined) out.child_code  = d.childCode
  if (d.type        !== undefined) out.type        = d.type
  if (d.severity    !== undefined) out.severity    = d.severity
  if (d.description !== undefined) out.description = d.description
  if (d.actions     !== undefined) out.actions     = d.actions
  if (d.reportedBy  !== undefined) out.reported_by = d.reportedBy
  if (d.reportedTo  !== undefined) out.reported_to = d.reportedTo
  if (d.date        !== undefined) out.date        = d.date
  return out
}
