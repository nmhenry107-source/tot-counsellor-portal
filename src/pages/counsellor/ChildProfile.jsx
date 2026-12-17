import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Copy, Check, Download, Send, ChevronDown, ChevronRight } from 'lucide-react'
import { getChildren, updateChild, getNotes, addNote as addNoteToDb } from '../../lib/children'
import { supabase } from '../../lib/supabase'

function getFromStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) } catch { return fallback }
}

function SummaryCard({ title, subtitle, autoText, placeholder }) {
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)

  const generate = () => { setText(autoText); setEditing(true) }

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const send = () => { setSent(true); setEditing(false) }

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-1">
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>{title}</h2>
          <p className="text-xs mt-0.5" style={{ color: '#a0998f' }}>{subtitle}</p>
        </div>
        {sent && (
          <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: '#eef4e8', color: '#2d3d26' }}>Sent to school</span>
        )}
      </div>

      {!editing && !text && (
        <div className="mt-4 rounded-xl p-4 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
          <p className="text-sm mb-3" style={{ color: '#6a655f' }}>No summary yet. Auto-generate from session notes and referral information, or write your own.</p>
          <div className="flex gap-2 justify-center">
            <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={generate}>Auto-generate</button>
            <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(true)}>Write from scratch</button>
          </div>
        </div>
      )}

      {(editing || text) && (
        <div className="mt-4">
          {editing ? (
            <>
              <textarea
                className="w-full text-sm rounded-xl p-3 resize-y"
                style={{ border: '1.5px solid #c6d9b5', background: 'white', color: '#3a3a3a', minHeight: 260, lineHeight: 1.7 }}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={placeholder}
              />
              <div className="flex gap-2 mt-3 flex-wrap">
                <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(false)}>Save draft</button>
                <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={generate}>Re-generate</button>
              </div>
            </>
          ) : (
            <div className="rounded-xl p-4 text-sm whitespace-pre-wrap" style={{ background: '#faf6f0', color: '#3a3a3a', lineHeight: 1.7 }}>
              {text}
            </div>
          )}

          {!editing && (
            <div className="flex gap-2 mt-3 flex-wrap">
              <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(true)}>Edit</button>
              <button
                className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-medium transition-all"
                style={{ background: copied ? '#eef4e8' : '#f3f4f6', color: copied ? '#2d3d26' : '#6a655f' }}
                onClick={copy}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy text'}
              </button>
              <button
                className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-medium"
                style={{ background: '#f3f4f6', color: '#6a655f' }}
                onClick={() => alert('PDF download — coming soon')}
              >
                <Download size={12} /> Download PDF
              </button>
              {!sent && (
                <button
                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-semibold"
                  style={{ background: '#2d3d26', color: 'white' }}
                  onClick={send}
                >
                  <Send size={12} /> Send to school
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const BAND_COLORS = {
  0: { bg: '#eef4e8', text: '#3a5c2e' },
  1: { bg: '#fef9ec', text: '#78350f' },
  2: { bg: '#fef2f2', text: '#991b1b' },
}

function AssessmentResultsSection({ childCode }) {
  const all = getFromStorage('tot_assessments', [])
  const childAssessments = all.filter(a => a.childCode === childCode)

  if (childAssessments.length === 0) {
    return (
      <div className="card">
        <h2 className="text-lg font-bold mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
          Assessment results
        </h2>
        <div className="rounded-xl p-4 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
          <p className="text-sm" style={{ color: '#6a655f' }}>No assessments completed yet. Complete one from the Assessments page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
        Assessment results
      </h2>
      <div className="space-y-3">
        {childAssessments.map((a, i) => {
          const dateStr = a.date ? new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
          return (
            <div key={i} className="rounded-xl p-3" style={{ background: '#faf6f0' }}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-sm font-semibold" style={{ color: '#2d3d26' }}>{a.measureName}</span>
                  <span className="ml-2 text-xs" style={{ color: '#a0998f' }}>{dateStr} · {a.type}</span>
                </div>
                <span className="text-lg font-bold" style={{ color: '#2d3d26' }}>{a.score}</span>
              </div>
              {a.subscaleScores && a.subscaleScores.length > 0 && (
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {a.subscaleScores.map((sub, j) => {
                    const bi = sub.cutoffs ? sub.cutoffs.findIndex(c => sub.score <= c.max) : 0
                    const resolvedBi = bi === -1 ? (sub.cutoffs?.length ?? 1) - 1 : bi
                    const bc = BAND_COLORS[Math.min(resolvedBi, 2)] || BAND_COLORS[0]
                    return (
                      <div key={j} className="rounded-lg px-2 py-1.5 flex items-center justify-between" style={{ background: 'white' }}>
                        <span className="text-xs" style={{ color: '#6a655f' }}>{sub.name}</span>
                        <span className="text-xs font-semibold ml-2 px-1.5 py-0.5 rounded-full" style={{ background: bc.bg, color: bc.text }}>
                          {sub.score}/{sub.max}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function SessionNotesSection({ childCode }) {
  const [childNotes, setChildNotes] = useState([])
  const [adding, setAdding]         = useState(false)
  const [draft, setDraft]           = useState('')

  useEffect(() => {
    getNotes(childCode).then(setChildNotes)
  }, [childCode])

  const saveNote = async () => {
    if (!draft.trim()) return
    const note = await addNoteToDb(childCode, null, draft.trim())
    setChildNotes(prev => [note, ...prev])
    setDraft('')
    setAdding(false)
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>Session notes</h2>
        {!adding && (
          <button className="btn-outline text-xs px-3 py-1.5 rounded-xl" onClick={() => setAdding(true)}>+ Add note</button>
        )}
      </div>

      {adding && (
        <div className="mb-4 rounded-xl p-4" style={{ background: '#faf6f0', border: '1.5px solid #c6d9b5' }}>
          <textarea
            className="w-full text-sm rounded-xl p-3 resize-y mb-3"
            style={{ border: '1.5px solid #c6d9b5', background: 'white', color: '#3a3a3a', minHeight: 100, lineHeight: 1.7 }}
            placeholder="Session summary — what was explored, any goals set or reviewed, child's presentation today…"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            autoFocus
          />
          <div className="flex gap-2">
            <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={saveNote}>Save note</button>
            <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => { setAdding(false); setDraft('') }}>Cancel</button>
          </div>
        </div>
      )}

      {childNotes.length === 0 && !adding ? (
        <div className="rounded-xl p-4 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
          <p className="text-sm" style={{ color: '#6a655f' }}>No session notes yet. Add a note after each session.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...childNotes].reverse().map((n, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: '#faf6f0' }}>
              <div className="text-xs font-semibold mb-1.5" style={{ color: '#87aa6a' }}>{n.date}</div>
              <p className="text-sm" style={{ color: '#3a3a3a', lineHeight: 1.7 }}>{n.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DisclosuresSection({ childCode }) {
  const navigate = useNavigate()
  const all = getFromStorage('tot_disclosures', [])
  const childDisclosures = all
    .map((d, idx) => ({ ...d, _idx: idx }))
    .filter(d => d.childCode === childCode)

  const STATUS_LABEL = { open: 'Open', 'follow-up': 'Follow-up', closed: 'Closed' }
  const STATUS_STYLE = {
    open:       { background: '#fee2e2', color: '#991b1b' },
    'follow-up':{ background: '#fef3c7', color: '#78350f' },
    closed:     { background: '#eef4e8', color: '#2d3d26' },
  }

  return (
    <div className="card" style={childDisclosures.length > 0 ? { border: '1.5px solid #fca5a5' } : {}}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: childDisclosures.length > 0 ? '#991b1b' : '#2d3d26' }}>
          Disclosures {childDisclosures.length > 0 ? `(${childDisclosures.length})` : ''}
        </h2>
        <button
          className="text-xs font-semibold px-4 py-2 rounded-xl transition-all"
          style={{ background: '#fee2e2', color: '#991b1b' }}
          onClick={() => navigate(`/counsellorportal/counsellor/disclosure?childCode=${childCode}`)}
        >
          + Record disclosure
        </button>
      </div>

      {childDisclosures.length === 0 ? (
        <div className="rounded-xl p-4 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
          <p className="text-sm" style={{ color: '#6a655f' }}>No disclosures recorded for this child.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {childDisclosures.map((d) => (
            <button
              key={d._idx}
              className="w-full text-left rounded-xl p-4 transition-all hover:brightness-95"
              style={{ background: '#fef2f2' }}
              onClick={() => navigate(`/counsellorportal/counsellor/disclosure?idx=${d._idx}`)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#fee2e2', color: '#991b1b' }}>{d.category}</span>
                  <span className="text-xs" style={{ color: '#a0998f' }}>{d.date}{d.time ? ` · ${d.time}` : ''}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full" style={STATUS_STYLE[d.status] || STATUS_STYLE.open}>
                  {STATUS_LABEL[d.status] || d.status}
                </span>
              </div>
              {d.words && (
                <p className="text-sm mb-2" style={{ color: '#3a3a3a', lineHeight: 1.6 }}>
                  <span className="font-medium">What was said: </span>{d.words}
                </p>
              )}
              {d.dsl && <p className="text-xs" style={{ color: '#6a655f' }}>DSL informed: {d.dsl}</p>}
              {d.action && <p className="text-xs mt-1" style={{ color: '#6a655f' }}>Action taken: {d.action}</p>}
              {d.actionSteps && <p className="text-xs mt-1" style={{ color: '#6a655f' }}>Action steps: {d.actionSteps}</p>}
              {d.followUp === 'waiting' && (
                <p className="text-xs mt-2 font-medium" style={{ color: '#78350f' }}>⏳ Awaiting follow-up — tap to update</p>
              )}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs mt-3" style={{ color: '#a0998f' }}>
        Disclosure records are for school use only. Managed in line with the school's safeguarding policy.
      </p>
    </div>
  )
}

function SessionsSection({ code, storedChild }) {
  const [slots, setSlots] = useState(() => {
    const total    = storedChild?.total || storedChild?.totalSessions || 8
    const attended = storedChild?.sessionsAttended || 0
    const missed   = storedChild?.sessionsMissed   || 0
    if (storedChild?.sessionSlots) return storedChild.sessionSlots
    return Array.from({ length: total }, (_, i) => {
      if (i < attended) return 'attended'
      if (i < attended + missed) return 'missed'
      return 'upcoming'
    })
  })

  const saveSlots = async (next) => {
    setSlots(next)
    const attended = next.filter(s => s === 'attended').length
    const missed   = next.filter(s => s === 'missed').length
    await updateChild(code, {
      sessionSlots: next,
      sessionsAttended: attended,
      sessionsMissed: missed,
      total: next.length,
    })
  }

  const cycleSlot = (i) => {
    const order = ['upcoming', 'attended', 'missed']
    const next = [...slots]
    next[i] = order[(order.indexOf(next[i]) + 1) % 3]
    saveSlots(next)
  }

  const addSessions = (n) => {
    saveSlots([...slots, ...Array(n).fill('upcoming')])
  }

  const attended = slots.filter(s => s === 'attended').length
  const missed = slots.filter(s => s === 'missed').length
  const remaining = slots.filter(s => s === 'upcoming').length

  const DOT_STYLE = {
    attended: { background: '#2d3d26', title: 'Attended — click to change' },
    missed:   { background: '#fca5a5', title: 'Missed — click to change' },
    upcoming: { background: '#e8e0d4', title: 'Upcoming — click to mark' },
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
          Sessions
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => addSessions(6)}
            className="text-xs px-3 py-1.5 rounded-xl font-medium transition-all hover:bg-white/80"
            style={{ background: '#faf6f0', color: '#2d3d26', border: '1.5px solid #d1c9be' }}
            title="Add 6 more sessions"
          >
            + 6 sessions
          </button>
          <button
            onClick={() => addSessions(1)}
            className="text-xs px-3 py-1.5 rounded-xl font-medium transition-all hover:bg-white/80"
            style={{ background: '#faf6f0', color: '#2d3d26', border: '1.5px solid #d1c9be' }}
            title="Add 1 session"
          >
            + 1
          </button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-3">
        {slots.map((state, i) => (
          <button
            key={i}
            onClick={() => cycleSlot(i)}
            title={DOT_STYLE[state].title}
            className="session-dot transition-transform hover:scale-110 active:scale-95"
            style={{ background: DOT_STYLE[state].background, cursor: 'pointer', border: 'none', padding: 0 }}
          />
        ))}
      </div>

      <div className="flex gap-4 text-xs mt-1" style={{ color: '#6a655f' }}>
        <span style={{ color: '#2d3d26', fontWeight: 600 }}>{attended} attended</span>
        <span style={{ color: '#dc2626' }}>{missed} missed</span>
        <span>{remaining} remaining</span>
      </div>
      <p className="text-xs mt-2" style={{ color: '#a0998f' }}>Click any dot to cycle: upcoming → attended → missed</p>
    </div>
  )
}

function summariseNotes(notes) {
  if (!notes || notes.length === 0) return null
  const count = notes.length
  const first = notes[0].date
  const last = notes[notes.length - 1].date
  return `${count} session${count !== 1 ? 's' : ''} held (${first}${count > 1 ? ` – ${last}` : ''}). [Replace this line with a brief clinical narrative — key themes explored, the child's presentation and engagement, any significant shifts observed across the work.]`
}

function buildAssessmentText(childCode, includeClosing) {
  const all = getFromStorage('tot_assessments', [])
  const child = all.filter(a => a.childCode === childCode)
  if (child.length === 0) return null

  const lines = []
  // Group by measure key
  const byMeasure = {}
  child.forEach(a => {
    if (!byMeasure[a.measure]) byMeasure[a.measure] = {}
    byMeasure[a.measure][a.type || 'opening'] = a
  })

  Object.entries(byMeasure).forEach(([, entries]) => {
    const opening = entries['opening']
    const closing = entries['closing']

    if (!opening) return
    const name = opening.measureName || opening.measure

    if (opening.goals) {
      // GBO
      const filled = opening.goals.filter(g => g.text?.trim())
      if (filled.length === 0) return
      lines.push(`${name}:`)
      filled.forEach((g, i) => {
        const openScore = g.opening ?? '—'
        const closeEntry = closing?.goals?.[i]
        const closeScore = closeEntry?.closing ?? null
        if (includeClosing && closeScore !== null) {
          const change = closeScore - openScore
          const arrow = change > 0 ? '↑' : change < 0 ? '↓' : '→'
          lines.push(`  Goal ${i + 1}: "${g.text}" — opened ${openScore}/10, closed ${closeScore}/10 (${arrow}${Math.abs(change)})`)
        } else {
          lines.push(`  Goal ${i + 1}: "${g.text}" — opening rating ${openScore}/10`)
        }
      })
    } else {
      // Scored measure
      const dateStr = opening.date ? new Date(opening.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
      if (includeClosing && closing) {
        const closeDateStr = closing.date ? new Date(closing.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
        const change = closing.score - opening.score
        const direction = change < 0 ? 'decrease' : change > 0 ? 'increase' : 'no change'
        lines.push(`${name}: Opening ${opening.score} (${dateStr}) → Closing ${closing.score} (${closeDateStr}) — ${Math.abs(change)}-point ${direction}`)
      } else {
        lines.push(`${name}: Opening score ${opening.score} (${dateStr})`)
      }
    }
  })

  return lines.length > 0 ? lines.join('\n') : null
}

function AboutCard({ code, storedChild }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    referredBy:   storedChild?.referredBy   || '',
    referralDate: storedChild?.referralDate || '',
    waitingTime:  storedChild?.waitingTime  || '',
    year:         storedChild?.year         || '',
    age:          storedChild?.age          || '',
    sex:          storedChild?.sex          || '',
    send:         storedChild?.send         || '',
    pupilPremium: storedChild?.pupilPremium || '',
    lookedAfter:  storedChild?.lookedAfter  || 'No',
    youngCarerEal:storedChild?.youngCarerEal|| 'No / No',
    consent:      storedChild?.consent !== undefined ? storedChild.consent : true,
    issue:        storedChild?.issue        || '',
    status:       storedChild?.status       || 'active',
  })

  const save = async () => {
    await updateChild(code, form)
    setEditing(false)
  }

  const F = (key) => ({
    value: form[key],
    onChange: e => setForm(f => ({ ...f, [key]: e.target.value })),
    className: 'input text-sm',
  })

  const display = { ...form }

  if (editing) {
    return (
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>Edit details</h2>
          <div className="flex gap-2">
            <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={save}>Save</button>
            <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          {[
            ['Year group', 'year'], ['Age', 'age'], ['Sex', 'sex'],
            ['SEND', 'send'], ['Pupil Premium', 'pupilPremium'],
            ['Looked-after', 'lookedAfter'], ['Young carer / EAL', 'youngCarerEal'],
            ['Referred by', 'referredBy'], ['Referral date', 'referralDate'],
            ['Waiting time', 'waitingTime'], ['Presenting issue', 'issue'],
          ].map(([label, key]) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input {...F(key)} />
            </div>
          ))}
          <div>
            <label className="label">Consent</label>
            <div className="flex gap-2 mt-1">
              {[true, false].map(v => (
                <button key={String(v)} onClick={() => setForm(f => ({ ...f, consent: v }))}
                  className="flex-1 py-2 rounded-xl text-xs font-medium"
                  style={form.consent === v ? { background: '#2d3d26', color: 'white' } : { background: '#f3f4f6', color: '#6a655f' }}>
                  {v ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <div className="flex gap-2 mt-1">
              {[['active','Active'],['closed','Closed']].map(([v, l]) => (
                <button key={v} onClick={() => setForm(f => ({ ...f, status: v }))}
                  className="flex-1 py-2 rounded-xl text-xs font-medium"
                  style={form.status === v ? { background: '#2d3d26', color: 'white' } : { background: '#f3f4f6', color: '#6a655f' }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>About</h2>
        <button className="btn-outline text-xs px-3 py-1.5 rounded-xl" onClick={() => setEditing(true)}>Edit</button>
      </div>
      <table className="w-full text-sm">
        <tbody className="divide-y">
          {[
            ['Age', display.age], ['Year group', display.year], ['Sex', display.sex],
            ['SEND', display.send], ['Pupil Premium', display.pupilPremium],
            ['Looked-after', display.lookedAfter], ['Young carer / EAL', display.youngCarerEal],
          ].map(([label, value]) => (
            <tr key={label}>
              <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>{label}</td>
              <td className="py-2.5 font-medium text-right" style={{ color: '#2d3d26' }}>{value || '—'}</td>
            </tr>
          ))}
          <tr>
            <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>Consent received</td>
            <td className="py-2.5 text-right">
              <div className="flex justify-end gap-2">
                <span className="px-3 py-0.5 rounded-full text-xs font-medium"
                  style={display.consent ? { background: '#2d3d26', color: 'white' } : { background: '#f3f4f6', color: '#a0998f', border: '1px solid #d1c9be' }}>Yes</span>
                <span className="px-3 py-0.5 rounded-full text-xs font-medium border"
                  style={!display.consent ? { background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' } : { borderColor: '#d1c9be', color: '#a0998f' }}>No</span>
              </div>
            </td>
          </tr>
          {[
            ['Referred by', display.referredBy], ['Referral date', display.referralDate], ['Waiting time', display.waitingTime],
          ].map(([label, value]) => (
            <tr key={label}>
              <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>{label}</td>
              <td className="py-2.5 font-medium text-right" style={{ color: '#2d3d26' }}>{value || '—'}</td>
            </tr>
          ))}
          {display.issue && (
            <tr>
              <td className="py-2.5 pr-4 align-top" style={{ color: '#6a655f' }}>Presenting issues</td>
              <td className="py-2.5">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <span className="badge-green text-xs">{display.issue}</span>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <div className="mt-5 text-xs rounded-xl p-3" style={{ background: '#faf6f0', color: '#6a655f' }}>
        Code and initials only. No full names, addresses or contact details are stored.
      </div>
    </div>
  )
}

export default function ChildProfile() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [storedChild, setStoredChild] = useState(null)

  useEffect(() => {
    if (!supabase) {
      const all = getFromStorage('tot_children', [])
      setStoredChild(all.find(c => c.code === code) || null)
      return
    }
    supabase.from('children').select('*').eq('code', code).single()
      .then(({ data }) => {
        if (!data) return
        setStoredChild({
          code: data.code, schoolId: data.school_id, initials: data.initials,
          year: data.year, age: data.age, issue: data.issue,
          status: data.status, session: data.session, total: data.total,
          send: data.send, consent: data.consent, gender: data.gender, ethnicity: data.ethnicity,
          pupilPremium: data.pupil_premium, lookedAfter: data.looked_after, youngCarer: data.young_carer,
          referredBy: data.referred_by, referralNotes: data.referral_notes,
          sessionsAttended: data.sessions_attended, sessionsMissed: data.sessions_missed,
          sessionSlots: data.session_slots, totalSessions: data.total,
        })
      })
  }, [code])

  const child = {
    code: code || 'UNKNOWN',
    initials: storedChild?.initials || '—',
    age: storedChild?.age || '—',
    year: storedChild?.year || '—',
    sex: storedChild?.sex || storedChild?.gender || '—',
    send: storedChild?.send || '—',
    pupilPremium: storedChild?.pupilPremium || '—',
    lookedAfter: storedChild?.lookedAfter || 'No',
    youngCarerEal: storedChild?.youngCarerEal || storedChild?.youngCarer || 'No / No',
    consent: storedChild?.consent !== undefined ? storedChild.consent : true,
    referredBy: storedChild?.referredBy || '—',
    referralDate: storedChild?.referralDate || '—',
    waitingTime: storedChild?.waitingTime || '—',
    issues: storedChild?.issue ? [storedChild.issue] : [],
    sessionTotal: storedChild?.totalSessions || storedChild?.total || 8,
    sessionsAttended: storedChild?.sessionsAttended || 0,
    sessionsMissed: storedChild?.sessionsMissed || 0,
    status: storedChild?.status || 'active',
  }

  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const sessionNotes = []
  const notesSummary = summariseNotes(sessionNotes)

  const halfTermAssessments = buildAssessmentText(code, false)
  const closingAssessments = buildAssessmentText(code, true)

  const halfTermAutoText = `HALF-TERM COUNSELLING SUMMARY
${child.code} | ${child.year} | Term: Autumn/Spring/Summer
Referring teacher: ${child.referredBy} | Referral date: ${child.referralDate}
Prepared: ${today}

ATTENDANCE
${child.sessionsAttended} of ${child.sessionTotal} sessions attended (${child.sessionsMissed} missed). Waiting time from referral to first session: ${child.waitingTime}.

PRESENTING CONCERNS
Referred for: ${child.issues.join(', ') || '[presenting concerns]'}.
${halfTermAssessments ? `
ASSESSMENT MEASURES (OPENING)
${halfTermAssessments}
` : ''}
COUNSELLOR'S ASSESSMENT
[Add your mid-point clinical summary here — progress made, areas of focus, any concerns]

NEXT STEPS
[Outline planned focus for the remaining sessions]

This report is for school use only and contains no identifying personal information beyond the pupil code. It is not for sharing outside the school without parental consent.`

  const closingAutoText = `CLOSING COUNSELLING SUMMARY
${child.code} | ${child.year}
Referring teacher: ${child.referredBy} | Referral date: ${child.referralDate}
Case closed: ${today}

ATTENDANCE
${child.sessionsAttended} of ${child.sessionTotal} sessions attended (${child.sessionsMissed} missed).

PRESENTING CONCERNS
${child.issues.join(', ') || '[presenting concerns]'}.
${closingAssessments ? `
OUTCOME MEASURES
${closingAssessments}
` : ''}
CLINICAL NARRATIVE
${notesSummary || '[Add a brief narrative of the work — key themes, the child\'s journey, changes observed]'}

COUNSELLOR'S CLOSING ASSESSMENT
[Add your clinical summary — what changed, what was achieved, any ongoing concerns]

RECOMMENDATIONS
[Outline any follow-up support recommended — e.g. continued check-ins with form tutor, referral to CAMHS, pastoral monitoring]

SAFEGUARDING
No disclosures were made during this episode of counselling. / [Or: One disclosure was made on [date] and was handled in line with the school's safeguarding policy.]

This report is for school use only. It is not for sharing outside the school without parental consent.`

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/counsellorportal/counsellor/caseload">My caseload</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Child profile</span>
      </div>

      {/* Title row */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">{child.code} · {child.initials}</h1>
        <span
          className="px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: '#eef4e8', color: '#2d3d26', border: '1.5px solid #c6d9b5' }}
        >
          {child.status === 'closed' ? 'Closed' : `Open · ${child.sessionsAttended} of ${child.sessionTotal} sessions`}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* Left: About */}
        <div className="col-span-2">
          <AboutCard code={code} storedChild={storedChild} />
        </div>

        {/* Right column */}
        <div className="col-span-3 space-y-4">
          <AssessmentResultsSection childCode={code} />
          <SessionsSection code={code} storedChild={storedChild} />
        </div>
      </div>

      {/* Disclosures */}
      <div className="mt-5">
        <DisclosuresSection childCode={code} />
      </div>

      {/* Session notes */}
      <div className="mt-5">
        <SessionNotesSection childCode={code} />
      </div>

      {/* Summary reports */}
      <div className="mt-5 space-y-5">
        <SummaryCard
          title="Half-term Summary"
          subtitle="Mid-point progress report to share with the school. Auto-generated from session notes and referral information."
          autoText={halfTermAutoText}
          placeholder="Write your half-term summary here…"
        />
        <SummaryCard
          title="Closing Case Summary"
          subtitle="End-of-episode report generated at case closure. Includes outcome data and recommendations."
          autoText={closingAutoText}
          placeholder="Write your closing case summary here…"
        />
      </div>
    </div>
  )
}
