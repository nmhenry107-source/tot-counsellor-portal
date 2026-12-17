import React, { useState, useEffect, useCallback } from 'react'
import { X, Send, Copy, Check, Mail } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const SUPABASE_URL     = import.meta.env.VITE_SUPABASE_URL     || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

async function sendPortalInvite(email, name, schoolId) {
  if (!SUPABASE_URL || !email) return
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/invite-user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ email, name, role: 'counsellor', school_id: schoolId, secret: 'tot-invite-2024' }),
    })
  } catch {}
}

function useCounsellors() {
  const [counsellors, setCounsellors] = useState([])
  useEffect(() => {
    if (!supabase) return
    // Merge counsellor_invites (onboarded counsellors) with counsellors table (assigned counsellors)
    Promise.all([
      supabase.from('counsellor_invites').select('name, email').eq('status', 'completed'),
      supabase.from('counsellors').select('name, email'),
    ]).then(([{ data: inv }, { data: placed }]) => {
      const map = {}
      ;[...(inv || []), ...(placed || [])].forEach(r => {
        if (r.email && !map[r.email]) map[r.email] = r.name
      })
      setCounsellors(Object.entries(map).map(([email, name]) => ({ email, name })))
    })
  }, [])
  return counsellors
}

const CURRENT_YEAR = 2026

const makeToken = () => Math.random().toString(36).slice(2, 10).toUpperCase()

const makeSchoolCode = (name) => {
  const words = name.trim().split(/\s+/)
  const initials = words.map(w => w.replace(/[^a-zA-Z]/g, '')[0] || '').filter(Boolean).join('').toUpperCase()
  if (initials.length >= 3) return initials.slice(0, 3)
  return name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 3) || 'SCH'
}

const PACKAGES = [
  'Half day · 3 sessions',
  'Full day · 5 sessions',
  '1.5 days · 8 sessions',
  '2 days · 10 sessions',
  '2.5 days · 13 sessions',
  '3 days · 15 sessions',
  '3.5 days · 18 sessions',
  '4 days · 20 sessions',
  '4.5 days · 23 sessions',
  '5 days · 25 sessions',
]
const TYPES        = ['Primary', 'Secondary', 'Through school', 'Special', 'Independent']
const STATUSES     = ['Active', 'Onboarding', 'Paused']
const TERM_OPTIONS = ['Autumn 2026', 'Spring 2027', 'Summer 2027', 'Autumn 2027']

// Generates the email body text shown in the preview
function buildEmail({ schoolName, dslEmail, term, counsellorName, feedbackUrl }) {
  return {
    subject: `Feedback request — Tea of Therapy CIC counselling service · ${term}`,
    to: dslEmail,
    body: [
      `Dear DSL / Safeguarding Lead,`,
      `Thank you for partnering with Tea of Therapy CIC to support the children at ${schoolName}.`,
      `As we reach the end of ${term}, I would be grateful if you — and the class teachers of the children currently being seen by ${counsellorName} — could take a few minutes to share your feedback on the counselling service we have provided.`,
      `Your responses help us to continuously improve the support we offer and to demonstrate impact to the children and families we work with. All feedback is confidential and feeds directly into our impact reports.`,
      `Please use the link below to complete the feedback form. I would be grateful if you could also forward this link to any class teachers whose pupils are receiving support, so they can share their observations too.`,
      `Complete feedback form →`,
      `${feedbackUrl}`,
      `If you have any questions or would like to discuss anything further, please don't hesitate to contact us at hello@teaoftherapy.com.`,
      `Warm regards,`,
      `Nicole Henry`,
      `Tea of Therapy CIC`,
      `hello@teaoftherapy.com`,
    ],
  }
}

// Email preview card — styled to look like a real email
function EmailPreview({ email, feedbackUrl }) {
  return (
    <div
      className="rounded-2xl overflow-hidden text-sm"
      style={{ border: '1px solid #e8e3dd', background: '#fff', fontFamily: 'DM Sans, sans-serif' }}
    >
      {/* Header */}
      <div className="px-5 py-4" style={{ background: '#2d3d26' }}>
        <div className="text-xs font-semibold mb-0.5" style={{ color: '#c6d9b5' }}>Tea of Therapy CIC</div>
        <div className="text-white font-semibold" style={{ fontSize: '15px' }}>{email.subject}</div>
        <div className="text-xs mt-1" style={{ color: '#9fbd84' }}>To: {email.to}</div>
      </div>

      {/* Divider bar */}
      <div style={{ height: 3, background: '#9fbd84' }} />

      {/* Body */}
      <div className="px-6 py-5 space-y-3" style={{ color: '#3a3a3a' }}>
        {email.body.map((line, i) => {
          if (line === 'Complete feedback form →') {
            return (
              <div key={i} className="py-1">
                <div
                  className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: '#2d3d26', color: '#fff', cursor: 'default' }}
                >
                  Complete feedback form →
                </div>
              </div>
            )
          }
          if (line.startsWith('https://')) {
            return (
              <div key={i} className="text-xs" style={{ color: '#87aa6a' }}>{line}</div>
            )
          }
          if (line === 'Warm regards,') {
            return (
              <div key={i} className="pt-2">
                <div style={{ color: '#6a655f' }}>{line}</div>
              </div>
            )
          }
          if (['Nicole Henry', 'Tea of Therapy CIC', 'hello@teaoftherapy.com'].includes(line)) {
            return (
              <div key={i} className="text-xs" style={{ color: '#6a655f', marginTop: 2 }}>{line}</div>
            )
          }
          return <p key={i} style={{ lineHeight: 1.6 }}>{line}</p>
        })}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 text-xs" style={{ background: '#faf6f0', borderTop: '1px solid #e8e3dd', color: '#a0998f' }}>
        Tea of Therapy CIC · Registered in England &amp; Wales · hello@teaoftherapy.com
      </div>
    </div>
  )
}

export default function AdminSchools() {
  const allCounsellors = useCounsellors()
  const [schools, setSchools]           = useState([])
  const [showForm, setShowForm]         = useState(false)
  const [editId, setEditId]             = useState(null)
  const [feedbackOpen, setFeedbackOpen] = useState(null)
  const [copiedId, setCopiedId]         = useState(null)
  const [saving, setSaving]             = useState(false)

  // School add/edit form state
  const [fname, setFname]     = useState('')
  const [ftype, setFtype]     = useState('Primary')
  const [fpkg, setFpkg]       = useState('Half day · 3 sessions')
  const [fstatus, setFstatus] = useState('Onboarding')
  const [femail, setFemail]   = useState('')  // counsellor email
  const [fdsl, setFdsl]       = useState('')

  // Feedback form state
  const [fbDsl, setFbDsl]     = useState('')
  const [fbTerm, setFbTerm]   = useState(TERM_OPTIONS[0])
  const [fbStep, setFbStep]   = useState('form')
  const [fbToken, setFbToken] = useState('')

  const loadSchools = useCallback(async () => {
    if (!supabase) {
      try { setSchools(JSON.parse(localStorage.getItem('tot_schools') || '[]')) } catch {}
      return
    }
    const [{ data }, { data: childRows }] = await Promise.all([
      supabase.from('schools').select('*').order('name'),
      supabase.from('children').select('school_id, status'),
    ])
    if (data) {
      const countsBySchool = {}
      ;(childRows || []).forEach(c => {
        if (c.status !== 'closed') countsBySchool[c.school_id] = (countsBySchool[c.school_id] || 0) + 1
      })
      setSchools(data.map(s => ({
        ...s,
        type:         s.phase || s.school_type || 'Primary',
        package:      s.pack_type || '',
        status:       s.status ? (s.status.charAt(0).toUpperCase() + s.status.slice(1)) : 'Active',
        counsellorId: s.counsellor_email || null,
        dslEmail:     s.dsl_email || '',
        feedbackLinks: s.feedback_links || [],
        activeChildren: countsBySchool[s.id] || 0,
        waitingChildren: 0,
        nextSession: '—',
      })))
    }
  }, [])

  useEffect(() => { loadSchools() }, [loadSchools])

  const openAdd = () => {
    setEditId(null)
    setFname(''); setFtype('Primary'); setFpkg('Half day · 3 sessions')
    setFstatus('Onboarding'); setFemail(''); setFdsl('')
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditId(s.id)
    setFname(s.name); setFtype(s.type); setFpkg(s.package)
    setFstatus(s.status); setFemail(s.counsellorId || ''); setFdsl(s.dslEmail || '')
    setShowForm(true)
  }

  const save = async () => {
    if (!fname.trim()) return
    setSaving(true)
    const schoolType = ['Independent'].includes(ftype) ? 'independent' : 'state'
    const payload = {
      name:            fname,
      phase:           ftype,
      school_type:     schoolType,
      pack_type:       fpkg,
      status:          fstatus.toLowerCase(),
      counsellor_email: femail || null,
      dsl_email:       fdsl || null,
      product_type:    'full_service',
    }

    if (supabase) {
      if (editId) {
        await supabase.from('schools').update(payload).eq('id', editId)
        if (femail) {
          const counsellorName = allCounsellors.find(c => c.email === femail)?.name || femail
          await supabase.from('counsellors')
            .upsert({ id: `${femail}-${editId}`, email: femail, school_id: editId, status: 'active', name: counsellorName },
                    { onConflict: 'id' })
          await sendPortalInvite(femail, counsellorName, editId)
        }
      } else {
        const newId = `school-${Date.now()}`
        await supabase.from('schools').insert({ id: newId, ...payload, credits_allocated: 0, credits_used: 0, credits_remaining: 0 })
        if (femail) {
          const counsellorName = allCounsellors.find(c => c.email === femail)?.name || femail
          await supabase.from('counsellors')
            .upsert({ id: `${femail}-${newId}`, email: femail, school_id: newId, status: 'active', name: counsellorName },
                    { onConflict: 'id' })
          await sendPortalInvite(femail, counsellorName, newId)
        }
      }
    }
    await loadSchools()
    setSaving(false)
    setShowForm(false)
  }

  const openFeedback = (schoolId) => {
    if (feedbackOpen === schoolId) { setFeedbackOpen(null); return }
    const s = schools.find(x => x.id === schoolId)
    setFbDsl(s?.dslEmail || '')
    setFbTerm(TERM_OPTIONS[0])
    setFbStep('form')
    setFbToken('')
    setFeedbackOpen(schoolId)
  }

  const previewEmail = () => {
    if (!fbDsl.trim()) return
    setFbToken(makeToken())
    setFbStep('preview')
  }

  const confirmSend = async (schoolId) => {
    const s = schools.find(x => x.id === schoolId)
    const newLink = {
      id: `fb-${Date.now()}`, year: CURRENT_YEAR, term: fbTerm,
      sentDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      dslEmail: fbDsl, token: fbToken,
    }
    const updatedLinks = [...(s?.feedbackLinks || []), newLink]
    if (supabase) {
      await supabase.from('schools').update({ feedback_links: updatedLinks }).eq('id', schoolId)
    }
    setSchools(prev => prev.map(x => x.id === schoolId ? { ...x, feedbackLinks: updatedLinks } : x))
    setFbStep('sent')
  }

  const copyLink = (token, id) => {
    navigator.clipboard?.writeText(`https://teaoftherapy.com/feedback/${token}`).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const counsellorName = (email) => email ? (allCounsellors.find(c => c.email === email)?.name || email) : '—'
  const linksThisYear  = (school) => (school.feedbackLinks || []).filter(f => f.year === CURRENT_YEAR).length

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Schools</h1>
          <p className="page-subtitle">All active and onboarding schools</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl" onClick={openAdd}>+ Add school</button>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="card mb-6" style={{ border: '2px solid #9fbd84' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>
              {editId ? 'Edit school' : 'Add a new school'}
            </h2>
            <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#6a655f' }} /></button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="col-span-2">
              <label className="label">School name</label>
              <input className="input" placeholder="e.g. Riverside Academy" value={fname} onChange={e => setFname(e.target.value)} />
            </div>
            <div>
              <label className="label">School type</label>
              <select className="input" value={ftype} onChange={e => setFtype(e.target.value)}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="label">Package</label>
              <select className="input" value={fpkg} onChange={e => setFpkg(e.target.value)}>
                {PACKAGES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={fstatus} onChange={e => setFstatus(e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Assign counsellor</label>
              <select className="input" value={femail} onChange={e => setFemail(e.target.value)}>
                <option value="">— Unassigned —</option>
                {allCounsellors.map(c => <option key={c.email} value={c.email}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mb-5">
            <label className="label">DSL email (for disclosures and feedback)</label>
            <input className="input max-w-sm" type="email" placeholder="dsl@school.sch.uk" value={fdsl} onChange={e => setFdsl(e.target.value)} />
          </div>

          <div className="flex gap-3">
            <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : editId ? 'Save changes' : 'Add school'}
            </button>
            <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Schools table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
              {['School', 'Package', 'Counsellor', 'Children', 'Next session', 'Status', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schools.map((s, i) => {
              const school      = s
              const isFbOpen    = feedbackOpen === s.id
              const sentCount   = linksThisYear(s)
              const counsellor  = counsellorName(s.counsellorId)
              const feedbackUrl = `https://teaoftherapy.com/feedback/${fbToken}`
              const emailData   = buildEmail({ schoolName: school.name, dslEmail: fbDsl, term: fbTerm, counsellorName: counsellor, feedbackUrl })
              const isLast      = i === schools.length - 1

              return (
                <React.Fragment key={s.id}>
                  <tr
                    style={{ borderBottom: isFbOpen || !isLast ? '1px solid #e8e3dd' : 'none' }}
                    className="hover:bg-tot-mist transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.name}</div>
                      <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{s.type}</div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.package}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{counsellor}</td>
                    <td className="px-4 py-3 text-xs">
                      <span style={{ color: '#3a3a3a' }}>{s.activeChildren} active</span>
                      {s.waitingChildren > 0 && (
                        <span className="ml-1" style={{ color: '#e8683c' }}>· {s.waitingChildren} waiting</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.nextSession}</td>
                    <td className="px-4 py-3">
                      <span className={s.status === 'Active' ? 'badge-green' : s.status === 'Paused' ? 'badge-red' : 'badge-amber'}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => openFeedback(s.id)}
                          className="text-xs font-medium transition-colors flex items-center gap-1"
                          style={{ color: '#87aa6a' }}
                        >
                          <Mail size={12} />
                          Feedback
                          {sentCount > 0 && (
                            <span
                              className="rounded-full px-1.5 py-0.5 font-bold"
                              style={{ background: '#eef4e8', color: '#2d3d26', fontSize: '10px' }}
                            >
                              {sentCount}/3
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => openEdit(s)}
                          className="text-xs font-medium"
                          style={{ color: '#e8683c' }}
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Inline feedback panel */}
                  {isFbOpen && (
                    <tr>
                      <td colSpan={7} style={{ background: '#f9f6f2', borderBottom: !isLast ? '1px solid #e8e3dd' : 'none' }}>
                        <div className="px-6 py-5">

                          {/* Panel header */}
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>
                                School feedback — {s.name}
                              </h3>
                              <p className="text-xs mt-0.5" style={{ color: '#6a655f' }}>
                                Send a branded email to the DSL with a feedback link. Up to 3 times per year. The DSL will forward the link to class teachers.
                              </p>
                            </div>
                            <button onClick={() => setFeedbackOpen(null)}><X size={15} style={{ color: '#6a655f' }} /></button>
                          </div>

                          {/* Sent history */}
                          {s.feedbackLinks.filter(f => f.year === CURRENT_YEAR).length > 0 && (
                            <div className="mb-5 space-y-2">
                              <div className="text-xs font-semibold mb-1" style={{ color: '#6a655f' }}>Sent this year</div>
                              {s.feedbackLinks.filter(f => f.year === CURRENT_YEAR).map(fb => (
                                <div
                                  key={fb.id}
                                  className="flex items-center justify-between rounded-xl px-4 py-2.5"
                                  style={{ background: 'white', border: '1px solid #e8e3dd' }}
                                >
                                  <div>
                                    <span className="text-xs font-medium" style={{ color: '#2d3d26' }}>{fb.term}</span>
                                    <span className="text-xs ml-2" style={{ color: '#a0998f' }}>sent {fb.sentDate}</span>
                                    <span className="text-xs ml-2" style={{ color: '#6a655f' }}>→ {fb.dslEmail}</span>
                                  </div>
                                  <button
                                    onClick={() => copyLink(fb.token, fb.id)}
                                    className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
                                    style={copiedId === fb.id
                                      ? { background: '#eef4e8', color: '#3a7d44' }
                                      : { background: '#f3f4f6', color: '#6a655f' }
                                    }
                                  >
                                    {copiedId === fb.id ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy link</>}
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Send new — step: form */}
                          {sentCount >= 3 ? (
                            <div className="text-xs rounded-xl px-4 py-3" style={{ background: '#fef3c7', color: '#78350f' }}>
                              Maximum of 3 feedback emails sent this year for this school.
                            </div>
                          ) : fbStep === 'form' ? (
                            <div>
                              <div className="text-xs font-semibold mb-3" style={{ color: '#6a655f' }}>
                                New feedback request ({3 - sentCount} remaining this year)
                              </div>
                              <div className="grid grid-cols-2 gap-3 mb-4">
                                <div>
                                  <label className="label">Term</label>
                                  <select className="input" value={fbTerm} onChange={e => setFbTerm(e.target.value)}>
                                    {TERM_OPTIONS.map(t => <option key={t}>{t}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="label">DSL email</label>
                                  <input
                                    className="input"
                                    type="email"
                                    placeholder="dsl@school.sch.uk"
                                    value={fbDsl}
                                    onChange={e => setFbDsl(e.target.value)}
                                  />
                                </div>
                              </div>
                              <button
                                className="btn-primary text-sm px-5 py-2 rounded-xl flex items-center gap-2"
                                onClick={previewEmail}
                              >
                                <Mail size={13} /> Preview email
                              </button>
                            </div>
                          ) : fbStep === 'preview' ? (
                            <div>
                              <div className="text-xs font-semibold mb-3" style={{ color: '#6a655f' }}>Email preview</div>
                              <div className="mb-4">
                                <EmailPreview email={emailData} feedbackUrl={feedbackUrl} />
                              </div>
                              <div className="flex gap-3">
                                <button
                                  className="btn-primary text-sm px-5 py-2 rounded-xl flex items-center gap-2"
                                  onClick={() => confirmSend(s.id)}
                                >
                                  <Send size={13} /> Confirm and send
                                </button>
                                <button
                                  className="btn-outline text-sm px-5 py-2 rounded-xl"
                                  onClick={() => setFbStep('form')}
                                >
                                  ← Edit
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="rounded-xl px-4 py-3 text-sm font-medium" style={{ background: '#eef4e8', color: '#3a7d44' }}>
                              ✓ Feedback email sent to {fbDsl}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
