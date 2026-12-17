/**
 * Child evaluations — the end-of-counselling feedback form a counsellor
 * completes WITH the child (mirrors the Tea of Therapy paper form).
 *
 * Saved to Supabase table `child_evaluations` when the user has a real
 * Supabase session (RLS: counsellors see their own, admin sees all and
 * approves anonymised quotes for the website). Demo / mock sessions fall
 * back to localStorage so the page still works.
 */
import { supabase } from './supabase'

export const EVAL_QUESTIONS = [
  { key: 'room_like',           text: 'Did you like your counselling room?' },
  { key: 'room_quiet',          text: 'Was the room quiet?' },
  { key: 'room_safe',           text: 'Did you feel safe in the room?' },
  { key: 'easy_to_talk',        text: 'My counsellor was easy to talk to' },
  { key: 'listened',            text: 'They listened to me' },
  { key: 'felt_safe',           text: 'I felt safe with them' },
  { key: 'able_to_talk',        text: 'I was able to talk to them' },
  { key: 'helped_problem',      text: 'They helped me with my problem' },
  { key: 'understand_problems', text: 'Counselling helped me understand my problems' },
  { key: 'understand_myself',   text: 'Counselling helped me understand myself better' },
  { key: 'good_choices',        text: 'Counselling helped me to make good choices' },
  { key: 'confident',           text: 'Counselling helped me feel more confident' },
  { key: 'recommend',           text: 'I would recommend counselling to a friend' },
  { key: 'revisit',             text: 'I would come back to counselling if I needed to' },
]

export const FACES = [
  { value: 'happy',   emoji: '🙂', label: 'Yes / happy' },
  { value: 'neutral', emoji: '😐', label: 'Not sure' },
  { value: 'sad',     emoji: '☹️', label: 'No / unhappy' },
]

const LOCAL_KEY = 'tot_child_evaluations'

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]') } catch { return [] }
}
function writeLocal(list) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
}

async function hasLiveSession() {
  if (!supabase) return false
  if (localStorage.getItem('tot_user')) return false // demo session
  const { data } = await supabase.auth.getSession()
  return !!data?.session
}

export async function listEvaluations({ schoolId } = {}) {
  const local = readLocal().filter(e => !schoolId || e.school_id === schoolId)
  if (!(await hasLiveSession())) return { data: local, error: null, live: false }
  let q = supabase.from('child_evaluations').select('*').order('created_at', { ascending: false })
  if (schoolId) q = q.eq('school_id', schoolId)
  const { data, error } = await q
  if (error) return { data: local, error, live: true }
  return { data: [...(data || []), ...local], error: null, live: true }
}

export async function saveEvaluation(values) {
  if (await hasLiveSession()) {
    const { data, error } = await supabase.from('child_evaluations').insert(values).select().single()
    if (!error) return { data, error: null, live: true }
    return { data: null, error, live: true }
  }
  const row = {
    id: `local-${Date.now()}`,
    created_at: new Date().toISOString(),
    source: 'portal',
    website_status: 'not_reviewed',
    ...values,
    _local: true,
  }
  writeLocal([row, ...readLocal()])
  return { data: row, error: null, live: false }
}

export async function updateEvaluation(id, updates) {
  if (String(id).startsWith('local-')) {
    const list = readLocal().map(e => (e.id === id ? { ...e, ...updates } : e))
    writeLocal(list)
    return { data: list.find(e => e.id === id), error: null }
  }
  return supabase.from('child_evaluations').update(updates).eq('id', id).select().single()
}

/** Save a student self-evaluation without requiring an authenticated session. */
export async function saveStudentEvaluation(values) {
  const payload = { ...values, source: 'student_self', website_status: 'not_reviewed' }
  if (supabase) {
    const { data, error } = await supabase
      .from('child_evaluations')
      .insert(payload)
      .select()
      .single()
    if (!error) return { data, error: null, live: true }
  }
  // Fallback to localStorage (demo / no Supabase configured)
  const row = { id: `local-${Date.now()}`, created_at: new Date().toISOString(), ...payload, _local: true }
  writeLocal([row, ...readLocal()])
  return { data: row, error: null, live: false }
}

/** Share of answered statements that were the happy face (0–100), or null. */
export function positiveScore(answers = {}) {
  const vals = Object.values(answers).filter(Boolean)
  if (!vals.length) return null
  return Math.round((vals.filter(v => v === 'happy').length / vals.length) * 100)
}

/** Anonymised attribution line for the website, e.g. "Girl, aged 8 · London primary school". */
export function anonAttribution(e) {
  const g = (e.child_gender || '').toLowerCase()
  const who = g.startsWith('f') || g.startsWith('g') ? 'Girl'
    : g.startsWith('m') || g.startsWith('b') ? 'Boy'
    : 'Pupil'
  const age = e.child_age ? `, aged ${e.child_age}` : ''
  const phase = e.child_age ? (e.child_age <= 11 ? 'primary' : 'secondary') : ''
  return `${who}${age} · London ${phase ? phase + ' ' : ''}school`.replace('  ', ' ')
}
