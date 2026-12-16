import { useState, useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'

const SUPABASE_URL = 'https://pnmrpazsxcovzsgwwhfz.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBubXJwYXpzeGNvdnpzZ3d3aGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MTk2NDYsImV4cCI6MjA5MzE5NTY0Nn0.IWRg02Z1eFAsHvpF9jNDFCmCwqmDJ9bNbC5WVmo62Bg'

const STAGES = ['New', 'Call booked', 'Interview', 'Checks in progress', 'Ready to place']

const CHECKS = [
  'Photo ID seen and copy uploaded to OneDrive',
  'Right to work in the UK',
  'Qualification certificates seen',
  'Membership checked on the BACP or UKCP register',
  'Enhanced DBS number and date recorded',
  'Two references received',
  'Safeguarding training certificate',
  'Professional indemnity insurance',
  'Contract signed',
]

const STAGE_STORAGE_KEY = 'tot_recruitment_stages'
const NOTES_STORAGE_KEY = 'tot_recruitment_notes'
const CHECKS_STORAGE_KEY = 'tot_recruitment_checks'

function getStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

export default function Recruitment() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [selected, setSelected]         = useState(null)

  // Per-applicant state stored in localStorage
  const [stages, setStages]   = useState(() => getStored(STAGE_STORAGE_KEY, {}))
  const [notes, setNotes]     = useState(() => getStored(NOTES_STORAGE_KEY, {}))
  const [checks, setChecks]   = useState(() => getStored(CHECKS_STORAGE_KEY, {}))

  useEffect(() => { localStorage.setItem(STAGE_STORAGE_KEY, JSON.stringify(stages)) }, [stages])
  useEffect(() => { localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes)) }, [notes])
  useEffect(() => { localStorage.setItem(CHECKS_STORAGE_KEY, JSON.stringify(checks)) }, [checks])

  useEffect(() => {
    fetch(`${SUPABASE_URL}/rest/v1/counsellor_applications?order=created_at.desc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      }
    })
      .then(r => r.ok ? r.json() : r.json().then(e => Promise.reject(e.message)))
      .then(data => { setApplications(data); setLoading(false) })
      .catch(e => { setError(String(e)); setLoading(false) })
  }, [])

  const getStage = id => stages[id] || 'New'
  const getNotes = id => notes[id] || ''
  const getChecks = id => checks[id] || []

  const setStage = (id, s) => {
    setStages(prev => ({ ...prev, [id]: s }))
    if (s === 'Ready to place') {
      const app = applications.find(a => a.id === id)
      if (app) {
        const existing = (() => { try { return JSON.parse(localStorage.getItem('tot_placed_counsellors') || '[]') } catch { return [] } })()
        if (!existing.find(c => c.email === app.email)) {
          const initials = app.full_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
          const updated = [...existing, {
            id:      `rec_${app.id}`,
            source:  'recruitment',
            name:    app.full_name,
            initials,
            email:   app.email,
            membership:   app.membership   || '—',
            membershipNo: '—',
            dbsNumber:    app.dbs_status   || '—',
            dbsExpiry:    '—',
            schools: [],
            activeCaseload: 0, lastSupervision: '—', nextSupervision: '—',
            supervisionHours: 0, supervisionAllowance: 1,
            status:  'Ready to place',
            checks:  { dbs: false, insurance: false, references: false, qualification: false, membership: !!app.membership },
          }]
          localStorage.setItem('tot_placed_counsellors', JSON.stringify(updated))
          window.dispatchEvent(new Event('storage'))
        }
      }
    }
  }
  const setNote  = (id, n) => setNotes(prev => ({ ...prev, [id]: n }))
  const toggleCheck = (id, i) => setChecks(prev => {
    const cur = prev[id] || []
    return { ...prev, [id]: cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i] }
  })

  // Stage counts
  const stageCounts = STAGES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {})
  applications.forEach(a => { const s = getStage(a.id); if (stageCounts[s] !== undefined) stageCounts[s]++ })

  if (selected) {
    return <Detail
      app={selected}
      stage={getStage(selected.id)}
      note={getNotes(selected.id)}
      ticked={getChecks(selected.id)}
      onStage={s => setStage(selected.id, s)}
      onNote={n => setNote(selected.id, n)}
      onToggle={i => toggleCheck(selected.id, i)}
      onBack={() => setSelected(null)}
    />
  }

  return (
    <div>
      <h1 className="page-title">Recruitment</h1>
      <p className="page-subtitle">Applications from the website land here automatically</p>

      {/* Stage tiles */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {STAGES.map(s => (
          <div key={s} className={`kpi-tile ${s === 'Interview' ? 'highlight' : ''}`}>
            <div className="kpi-label">{s}</div>
            <div className="kpi-value">{stageCounts[s]}</div>
          </div>
        ))}
      </div>

      {loading && <p className="text-sm" style={{ color: '#a0998f' }}>Loading applications…</p>}
      {error   && <p className="text-sm" style={{ color: '#c0392b' }}>Error: {error}</p>}

      {!loading && !error && applications.length === 0 && (
        <div className="card text-center py-10">
          <p className="text-sm" style={{ color: '#a0998f' }}>No applications yet. They will appear here as counsellors apply via the website.</p>
        </div>
      )}

      {!loading && applications.length > 0 && (
        <div className="space-y-3">
          {applications.map(a => {
            const stage = getStage(a.id)
            return (
              <button
                key={a.id}
                className="card w-full text-left hover:shadow-md transition-shadow"
                onClick={() => setSelected(a)}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{a.full_name}</span>
                      <span className={stage === 'Ready to place' ? 'badge-green' : 'badge-amber'}>{stage}</span>
                      {a.id_confirmed && (
                        <span className="text-xs rounded-full px-2 py-0.5 font-medium" style={{ background: '#eef4e8', color: '#3a7d44' }}>ID confirmed</span>
                      )}
                    </div>
                    <div className="text-xs" style={{ color: '#6a655f' }}>
                      {a.email} · {a.phone || '—'} · {a.areas || '—'}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: '#a0998f' }}>
                      {a.qualification || '—'} · {a.membership || '—'} · {a.experience || '—'} with young people
                    </div>
                  </div>
                  <div className="text-xs shrink-0" style={{ color: '#a0998f' }}>
                    {new Date(a.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Detail({ app: a, stage, note, ticked, onStage, onNote, onToggle, onBack }) {
  const allTicked = ticked.length === CHECKS.length
  const [signedOff, setSignedOff] = useState(allTicked && stage === 'Ready to place')

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium mb-5 transition-colors"
        style={{ color: '#87aa6a' }}
      >
        <ArrowLeft size={16} /> Back to all applications
      </button>

      {stage === 'Ready to place' && (
        <div className="rounded-xl px-4 py-3 mb-5 text-sm font-medium" style={{ background: '#eef4e8', color: '#2d3d26', border: '1px solid #c6d9b5' }}>
          ✓ This counsellor has been moved to the Counsellors section and is ready to be assigned to a school.
        </div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">{a.full_name}</h1>
          <p className="page-subtitle">Applied {new Date(a.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: '#6a655f' }}>Stage:</span>
          <select
            className="input text-sm py-1.5 px-3 rounded-xl"
            value={stage}
            onChange={e => onStage(e.target.value)}
            style={{ width: 'auto' }}
          >
            {STAGES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* Left: application details */}
        <div className="col-span-3 space-y-4">

          {/* Contact & basics */}
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>Application details</h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ['Email',                 a.email],
                ['Phone',                 a.phone || '—'],
                ['Areas',                 a.areas || '—'],
                ['Days available',        a.days || '—'],
                ['Qualification',         a.qualification || '—'],
                ['Professional membership', a.membership || '—'],
                ['Experience with young people', a.experience || '—'],
                ['DBS status',            a.dbs_status || '—'],
              ].map(([label, val]) => (
                <div key={label}>
                  <div style={{ color: '#a0998f' }}>{label}</div>
                  <div className="font-medium" style={{ color: '#2d3d26' }}>{val}</div>
                </div>
              ))}
              {a.id_confirmed && (
                <div className="col-span-2">
                  <span className="text-xs rounded-full px-3 py-1 font-medium" style={{ background: '#eef4e8', color: '#3a7d44' }}>
                    ✓ Applicant confirmed they can provide photo ID at interview
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Tell us about you */}
          {a.cover_note && (
            <div className="card">
              <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>About them</h2>
              <p className="text-sm whitespace-pre-wrap" style={{ color: '#3a3a3a' }}>{a.cover_note}</p>
            </div>
          )}

          {/* Previous experience */}
          {a.previous_experience && (
            <div className="card">
              <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>Previous experience</h2>
              <p className="text-sm whitespace-pre-wrap" style={{ color: '#3a3a3a' }}>{a.previous_experience}</p>
            </div>
          )}

          {/* Specialist training */}
          {a.specialist_training && (
            <div className="card">
              <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>Specialist training</h2>
              <p className="text-sm" style={{ color: '#3a3a3a' }}>{a.specialist_training}</p>
            </div>
          )}

          {/* References */}
          {(a.ref1_name || a.ref2_name) && (
            <div className="card">
              <h2 className="font-semibold text-sm mb-3" style={{ color: '#2d3d26' }}>References</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {a.ref1_name && (
                  <div>
                    <div style={{ color: '#a0998f' }}>Reference 1</div>
                    <div className="font-medium" style={{ color: '#2d3d26' }}>{a.ref1_name}</div>
                    {a.ref1_email && <div style={{ color: '#6a655f' }}>{a.ref1_email}</div>}
                  </div>
                )}
                {a.ref2_name && (
                  <div>
                    <div style={{ color: '#a0998f' }}>Reference 2</div>
                    <div className="font-medium" style={{ color: '#2d3d26' }}>{a.ref2_name}</div>
                    {a.ref2_email && <div style={{ color: '#6a655f' }}>{a.ref2_email}</div>}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interview notes */}
          <div className="card">
            <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>Interview notes</h2>
            <textarea
              className="textarea"
              rows={6}
              value={note}
              onChange={e => onNote(e.target.value)}
              placeholder="Notes from the interview…"
            />
          </div>
        </div>

        {/* Right: checks */}
        <div className="col-span-2 card space-y-3" style={{ alignSelf: 'start' }}>
          <div>
            <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Checks before placing
            </h2>
            <p className="text-xs mt-1" style={{ color: '#6a655f' }}>
              Tick each one at interview. ID copies go in your OneDrive.
            </p>
          </div>

          <div className="space-y-2">
            {CHECKS.map((c, i) => (
              <div key={i} className="check-item">
                <input
                  type="checkbox"
                  checked={ticked.includes(i)}
                  onChange={() => onToggle(i)}
                />
                <span className="check-label">{c}</span>
              </div>
            ))}
          </div>

          <button
            className="btn-primary w-full py-3 mt-2"
            disabled={!allTicked}
            style={allTicked ? {} : { opacity: 0.5, cursor: 'not-allowed' }}
            onClick={() => { setSignedOff(true); onStage('Ready to place') }}
          >
            {signedOff ? '✓ Signed off: ready to place' : 'Sign off: ready to place'}
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Sign-off unlocks once every check is ticked. ID copies are kept in your OneDrive and deleted when no longer needed.
          </p>
        </div>
      </div>
    </div>
  )
}
