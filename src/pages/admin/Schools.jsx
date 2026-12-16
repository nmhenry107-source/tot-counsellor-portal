import React, { useState, useEffect } from 'react'
import { X, Send, Copy, Check, Mail } from 'lucide-react'

const SUPABASE_URL      = 'https://pnmrpazsxcovzsgwwhfz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBubXJwYXpzeGNvdnpzZ3d3aGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MTk2NDYsImV4cCI6MjA5MzE5NTY0Nn0.IWRg02Z1eFAsHvpF9jNDFCmCwqmDJ9bNbC5WVmo62Bg'

function useCounsellors() {
  const [counsellors, setCounsellors] = useState([])
  useEffect(() => {
    const stored = (() => { try { return JSON.parse(localStorage.getItem('tot_placed_counsellors') || '[]') } catch { return [] } })()
    fetch(`${SUPABASE_URL}/rest/v1/counsellor_invites?order=name.asc`, {
      headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
    })
      .then(r => r.json())
      .then(rows => {
        const fromInvites = rows.map(r => ({ id: `inv_${r.id}`, name: r.name, email: r.email }))
        const all = [...fromInvites]
        stored.forEach(c => { if (!all.find(x => x.email === c.email)) all.push({ id: c.id, name: c.name, email: c.email }) })
        setCounsellors(all)
      })
      .catch(() => {
        setCounsellors(stored.map(c => ({ id: c.id, name: c.name, email: c.email })))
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

const PACKAGES     = ['Half day · 3 children', 'Full day · 5 children', '1.5 days · 8 children', '2 days · 10 children']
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
  const [schools, setSchools] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tot_schools') || '[]') } catch { return [] }
  })
  const [showForm, setShowForm]         = useState(false)
  const [editId, setEditId]             = useState(null)
  const [feedbackOpen, setFeedbackOpen] = useState(null)
  const [copiedId, setCopiedId]         = useState(null)

  // School add/edit form state
  const [fname, setFname]     = useState('')
  const [ftype, setFtype]     = useState('Primary')
  const [fpkg, setFpkg]       = useState('Half day · 3 children')
  const [fstatus, setFstatus] = useState('Onboarding')
  const [fcid, setFcid]       = useState('')
  const [fdsl, setFdsl]       = useState('')

  // Feedback form state
  const [fbDsl, setFbDsl]   = useState('')
  const [fbTerm, setFbTerm] = useState(TERM_OPTIONS[0])
  // 'form' | 'preview' | 'sent'
  const [fbStep, setFbStep] = useState('form')
  const [fbToken, setFbToken] = useState('')

  useEffect(() => {
    localStorage.setItem('tot_schools', JSON.stringify(schools))
  }, [schools])

  const openAdd = () => {
    setEditId(null)
    setFname(''); setFtype('Primary'); setFpkg('Half day · 3 children')
    setFstatus('Onboarding'); setFcid(''); setFdsl('')
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditId(s.id)
    setFname(s.name); setFtype(s.type); setFpkg(s.package)
    setFstatus(s.status); setFcid(s.counsellorId || ''); setFdsl(s.dslEmail || '')
    setShowForm(true)
  }

  const save = () => {
    if (!fname.trim()) return
    if (editId) {
      setSchools(prev => prev.map(s => s.id === editId
        ? { ...s, name: fname, type: ftype, package: fpkg, status: fstatus, counsellorId: fcid || null, dslEmail: fdsl }
        : s
      ))
    } else {
      setSchools(prev => [...prev, {
        id: Date.now(), name: fname, type: ftype, package: fpkg,
        status: fstatus, counsellorId: fcid || null, dslEmail: fdsl,
        activeChildren: 0, waitingChildren: 0, nextSession: '—', feedbackLinks: [],
        codePrefix: makeSchoolCode(fname),
      }])
    }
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

  const confirmSend = (schoolId) => {
    setSchools(prev => prev.map(s => {
      if (s.id !== schoolId) return s
      return {
        ...s,
        feedbackLinks: [...s.feedbackLinks, {
          id: `fb-${Date.now()}`, year: CURRENT_YEAR, term: fbTerm,
          sentDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          dslEmail: fbDsl, token: fbToken,
        }],
      }
    }))
    setFbStep('sent')
  }

  const copyLink = (token, id) => {
    const link = `https://teaoftherapy.com/feedback/${token}`
    navigator.clipboard?.writeText(link).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const counsellorName = (id) => id ? (allCounsellors.find(c => c.id === id)?.name || '—') : '—'
  const linksThisYear  = (school) => school.feedbackLinks.filter(f => f.year === CURRENT_YEAR).length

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
              <select className="input" value={fcid} onChange={e => setFcid(e.target.value)}>
                <option value="">— Unassigned —</option>
                {allCounsellors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mb-5">
            <label className="label">DSL email (for disclosures and feedback)</label>
            <input className="input max-w-sm" type="email" placeholder="dsl@school.sch.uk" value={fdsl} onChange={e => setFdsl(e.target.value)} />
          </div>

          <div className="flex gap-3">
            <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={save}>
              {editId ? 'Save changes' : 'Add school'}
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
