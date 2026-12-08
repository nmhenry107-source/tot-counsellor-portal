import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, FileText, CheckCircle, XCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'

const ALL_CHILDREN = [
  // Greenwood Primary
  { code: 'GRN-014', initials: 'A.B.', year: 'Year 5', issue: 'Friendships', session: 4, total: 8, status: 'active',  age: 9,  schoolId: 'school-1' },
  { code: 'GRN-021', initials: 'M.T.', year: 'Year 3', issue: 'Anxiety',     session: 1, total: 8, status: 'active',  age: 8,  schoolId: 'school-1' },
  { code: 'GRN-009', initials: 'E.K.', year: 'Year 6', issue: 'Bereavement', session: 8, total: 8, status: 'active',  age: 10, schoolId: 'school-1' },
  { code: 'GRN-017', initials: 'J.P.', year: 'Year 4', issue: 'Family',      session: 2, total: 8, status: 'on hold', age: 9,  schoolId: 'school-1' },
  { code: 'GRN-012', initials: 'S.H.', year: 'Year 6', issue: 'Self-esteem', session: 6, total: 8, status: 'active',  age: 11, schoolId: 'school-1' },
  { code: 'GRN-005', initials: 'C.R.', year: 'Year 2', issue: 'Anger',       session: 3, total: 6, status: 'closed',  age: 7,  schoolId: 'school-1' },
  // St Mary's C of E
  { code: 'STM-003', initials: 'L.W.', year: 'Year 4', issue: 'Anxiety',     session: 2, total: 8, status: 'active',  age: 9,  schoolId: 'school-2' },
  { code: 'STM-007', initials: 'P.A.', year: 'Year 5', issue: 'Family',      session: 5, total: 8, status: 'active',  age: 10, schoolId: 'school-2' },
  { code: 'STM-011', initials: 'R.B.', year: 'Year 3', issue: 'Bullying',    session: 1, total: 8, status: 'on hold', age: 8,  schoolId: 'school-2' },
]

const INITIAL_TODOS = [
  { id: 1, type: 'urgent', title: 'Disclosure follow-up', desc: 'GRN-017 · check what action the DSL took (logged Thursday)', done: false },
  { id: 2, type: 'normal', title: 'Session notes overdue', desc: 'GRN-012 and GRN-005 from last week', done: false },
  { id: 3, type: 'normal', title: 'Get attendance data', desc: 'GRN-021 before first session (ask the attendance officer)', done: false },
]

const STATUS_STYLES = {
  'active':  { bg: '#eef4e8', text: '#2d3d26', label: 'Active' },
  'on hold': { bg: '#fef3c7', text: '#78350f', label: 'On hold' },
  'closed':  { bg: '#f3f4f6', text: '#6a655f', label: 'Closed' },
}

const ISSUES = ['Anxiety', 'Friendships', 'Family', 'Bullying', 'Bereavement', 'Self-esteem', 'Anger', 'Low mood', 'Other']
const YEARS  = ['Year 1','Year 2','Year 3','Year 4','Year 5','Year 6','Year 7','Year 8','Year 9','Year 10','Year 11']

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Caseload() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { selectedSchool, selectedSchoolId } = useCounsellorSchool()

  const firstName = user?.name?.split(' ')[0] || 'Counsellor'

  const [search, setSearch]     = useState('')
  const [children, setChildren] = useState(ALL_CHILDREN)
  const [showForm, setShowForm] = useState(false)
  const [noteOpen, setNoteOpen] = useState(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [notes, setNotes]       = useState({})
  const [todos, setTodos]       = useState(INITIAL_TODOS)
  const [sessionLog, setSessionLog] = useState({}) // { code: 'attended' | 'missed' }

  // New referral form state
  const [newInitials, setNewInitials]     = useState('')
  const [newYear, setNewYear]             = useState('Year 3')
  const [newAge, setNewAge]               = useState('')
  const [newIssue, setNewIssue]           = useState('Anxiety')
  const [newAdditional, setNewAdditional] = useState('')
  const [newSessions, setNewSessions]     = useState('8')
  const [newReferred, setNewReferred]     = useState('')
  const [newSend, setNewSend]             = useState('Unknown')
  const [newConsent, setNewConsent]       = useState('Yes')
  const [newStatus, setNewStatus]         = useState('active')
  const [newGender, setNewGender]         = useState('')
  const [newEthnicity, setNewEthnicity]   = useState('')
  const [newPupilPremium, setNewPupilPremium] = useState('Unknown')
  const [newLookedAfter, setNewLookedAfter]   = useState('Unknown')
  const [newYoungCarer, setNewYoungCarer]     = useState('Unknown')
  const [newReferralNotes, setNewReferralNotes] = useState('')

  const schoolChildren = children.filter(c => c.schoolId === selectedSchoolId)
  const filtered = schoolChildren.filter(c => {
    if (!search) return true
    return (
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.issue.toLowerCase().includes(search.toLowerCase()) ||
      c.year.toLowerCase().includes(search.toLowerCase())
    )
  })

  // Stats derived from this school's caseload
  const sessionsCompleted = Object.values(sessionLog).filter(v => v === 'attended').length
  const referralsCount    = schoolChildren.filter(c => c.session === 0).length
  const notesDue          = schoolChildren.filter(c => c.status === 'active' && !(notes[c.code]?.length)).length
  const disclosuresCount  = todos.filter(t => t.title.toLowerCase().includes('disclosure') && !t.done).length

  const changeStatus = (code, newSt) => {
    setChildren(prev => prev.map(c => c.code === code ? { ...c, status: newSt } : c))
  }

  const signOff = (code, outcome) => {
    setSessionLog(prev => ({ ...prev, [code]: prev[code] === outcome ? undefined : outcome }))
  }

  const openNote = (code) => {
    setNoteOpen(code)
    setNoteDraft('')
  }

  const saveNote = (code) => {
    if (!noteDraft.trim()) return
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    setNotes(prev => ({
      ...prev,
      [code]: [{ date: today, text: noteDraft.trim() }, ...(prev[code] || [])],
    }))
    setNoteDraft('')
    setNoteOpen(null)
  }

  const addReferral = () => {
    if (!newInitials.trim() || !newAge) return
    const prefix = selectedSchool?.codePrefix || 'REF'
    const existing = children.filter(c => c.code.startsWith(prefix))
    const nextNum = String(existing.length + 1).padStart(3, '0')
    const newChild = {
      code: `${prefix}-${nextNum}`,
      initials: newInitials.trim().toUpperCase(),
      year: newYear,
      age: parseInt(newAge),
      issue: newIssue,
      session: 0,
      total: parseInt(newSessions) || 8,
      status: newStatus,
      send: newSend,
      consent: newConsent,
      gender: newGender,
      ethnicity: newEthnicity,
      pupilPremium: newPupilPremium,
      lookedAfter: newLookedAfter,
      youngCarer: newYoungCarer,
      referralNotes: newReferralNotes,
      schoolId: selectedSchoolId,
    }
    setChildren(prev => [newChild, ...prev])
    setShowForm(false)
    setNewInitials(''); setNewAge(''); setNewReferred(''); setNewAdditional('')
    setNewSend('Unknown'); setNewConsent('Yes'); setNewStatus('active')
    setNewGender(''); setNewEthnicity(''); setNewPupilPremium('Unknown'); setNewLookedAfter('Unknown'); setNewYoungCarer('Unknown')
    setNewReferralNotes('')
  }

  const toggleTodo = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="page-title">{getGreeting()}, {firstName}</h1>
          <p className="page-subtitle">{selectedSchool?.name} · Spring term 2026</p>
        </div>
        <button
          className="btn-primary text-sm px-4 py-2 rounded-xl shrink-0"
          onClick={() => navigate('/teaportal/counsellor/disclosure')}
        >
          Record a disclosure
        </button>
      </div>

      {/* Stats summary */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="stat-tile">
          <div className="stat-number">{sessionsCompleted}</div>
          <div className="stat-label">sessions signed off</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number">{schoolChildren.filter(c => c.status === 'active').length}</div>
          <div className="stat-label">referrals active</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number">{notesDue}</div>
          <div className="stat-label">notes to complete</div>
        </div>
        <div className="stat-tile">
          <div className={`stat-number${disclosuresCount > 0 ? ' urgent' : ''}`}>{disclosuresCount}</div>
          <div className="stat-label">disclosure follow-ups</div>
        </div>
      </div>

      {/* To Do + New referral button row */}
      <div className="grid grid-cols-5 gap-5 mb-6">
        {/* To Do list */}
        <div className="col-span-3 card">
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            To do
          </h2>
          <div className="space-y-2">
            {todos.map(item => (
              <div
                key={item.id}
                className={`todo-item ${item.done ? '' : item.type}`}
                style={item.done ? { opacity: 0.45 } : {}}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTodo(item.id)}
                    className="mt-0.5 shrink-0"
                    style={{ color: item.done ? '#87aa6a' : '#c0b9b0' }}
                  >
                    <CheckCircle size={16} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="todo-title" style={item.done ? { textDecoration: 'line-through' } : {}}>{item.title}</div>
                    <div className="todo-desc">{item.desc}</div>
                  </div>
                </div>
              </div>
            ))}
            {todos.every(t => t.done) && (
              <p className="text-sm text-center py-2" style={{ color: '#87aa6a' }}>All done — nice work.</p>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="col-span-2 card flex flex-col gap-3">
          <h2 className="text-xl font-bold mb-1" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Quick actions
          </h2>
          <button
            className="btn-primary text-sm px-4 py-2.5 rounded-xl w-full text-left"
            onClick={() => setShowForm(true)}
          >
            + Add a new referral
          </button>
          <button
            className="btn-dark text-sm px-4 py-2.5 rounded-xl w-full text-left"
            onClick={() => navigate('/teaportal/counsellor/assessments')}
          >
            Run an opening assessment
          </button>
          <button
            className="btn-outline text-sm px-4 py-2.5 rounded-xl w-full text-left"
            onClick={() => navigate('/teaportal/counsellor/supervision')}
          >
            Log supervision session
          </button>
        </div>
      </div>

      {/* New referral form */}
      {showForm && (
        <div className="card mb-5" style={{ border: '2px solid #9fbd84' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>New referral — {selectedSchool?.name}</h2>
            <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#6a655f' }} /></button>
          </div>
          {/* Row 1: identity */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="label">Initials (e.g. A.B.)</label>
              <input className="input" placeholder="A.B." value={newInitials} onChange={e => setNewInitials(e.target.value)} />
            </div>
            <div>
              <label className="label">Year group</label>
              <select className="input" value={newYear} onChange={e => setNewYear(e.target.value)}>
                {YEARS.map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Age</label>
              <input className="input" type="number" min={4} max={18} placeholder="9" value={newAge} onChange={e => setNewAge(e.target.value)} />
            </div>
          </div>

          {/* Row 2: presenting issues */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="label">Primary presenting issue</label>
              <select className="input" value={newIssue} onChange={e => setNewIssue(e.target.value)}>
                {ISSUES.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Additional presenting issues (free text)</label>
              <input className="input" placeholder="e.g. Sleep difficulties, school refusal" value={newAdditional} onChange={e => setNewAdditional(e.target.value)} />
            </div>
          </div>

          {/* Row 3: SEND, Consent, Status */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="label">SEND</label>
              <select className="input" value={newSend} onChange={e => setNewSend(e.target.value)}>
                {['Yes', 'No', 'Unknown'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Parental / carer consent</label>
              <select className="input" value={newConsent} onChange={e => setNewConsent(e.target.value)}>
                {['Yes', 'No', 'Pending'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Initial status</label>
              <select className="input" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="active">Active</option>
                <option value="on hold">On hold</option>
                <option value="waiting">Waiting</option>
              </select>
            </div>
          </div>

          {/* Row 4: demographics */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="label">Gender</label>
              <select className="input" value={newGender} onChange={e => setNewGender(e.target.value)}>
                <option value="">Prefer not to say</option>
                {['Boy', 'Girl', 'Non-binary', 'Other'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Ethnicity</label>
              <select className="input" value={newEthnicity} onChange={e => setNewEthnicity(e.target.value)}>
                <option value="">Prefer not to say</option>
                {['White British','White Irish','White Other','Mixed White & Black Caribbean','Mixed White & Black African','Mixed White & Asian','Mixed Other','Asian or Asian British – Indian','Asian or Asian British – Pakistani','Asian or Asian British – Bangladeshi','Asian or Asian British – Chinese','Asian or Asian British – Other','Black or Black British – Caribbean','Black or Black British – African','Black or Black British – Other','Arab','Other ethnic group'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <label className="label">Pupil Premium</label>
              <select className="input" value={newPupilPremium} onChange={e => setNewPupilPremium(e.target.value)}>
                {['Yes', 'No', 'Unknown'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Looked After Child</label>
              <select className="input" value={newLookedAfter} onChange={e => setNewLookedAfter(e.target.value)}>
                {['Yes', 'No', 'Unknown'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Young Carer</label>
              <select className="input" value={newYoungCarer} onChange={e => setNewYoungCarer(e.target.value)}>
                {['Yes', 'No', 'Unknown'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>

          {/* Row 5: sessions + referral */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="label">Sessions allocated</label>
              <select className="input" value={newSessions} onChange={e => setNewSessions(e.target.value)}>
                {['6','8','10','12'].map(n => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Referred by</label>
              <input className="input" placeholder="Class teacher" value={newReferred} onChange={e => setNewReferred(e.target.value)} />
            </div>
          </div>
          {/* Referral notes */}
          <div className="mb-4">
            <label className="label">Referral notes (background, context, school's observations)</label>
            <textarea
              className="input resize-y"
              rows={4}
              placeholder="e.g. Child has been showing signs of anxiety since September. Teacher reports they are struggling to settle after the Christmas break. Parents are aware and supportive of the referral…"
              value={newReferralNotes}
              onChange={e => setNewReferralNotes(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={addReferral}>Add to caseload</button>
            <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Caseload heading + search */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
          My caseload
        </h2>
        <div className="relative max-w-xs w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#a0998f' }} />
          <input
            className="input pl-10"
            placeholder="Search by code, issue or year…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(child => {
          const sc = STATUS_STYLES[child.status] || STATUS_STYLES.active
          const pct = child.total > 0 ? Math.round((child.session / child.total) * 100) : 0
          const signedOff = sessionLog[child.code]
          return (
            <div key={child.code} className="card flex flex-col gap-0">
              {/* Click area → profile */}
              <button
                className="text-left flex-1"
                onClick={() => navigate(`/teaportal/counsellor/caseload/${child.code}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-xs font-medium mb-0.5" style={{ color: '#87aa6a' }}>{child.code}</div>
                    <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>{child.initials}</div>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: sc.bg, color: sc.text }}>
                    {sc.label}
                  </span>
                </div>
                <div className="text-sm mb-1" style={{ color: '#6a655f' }}>{child.year} · Age {child.age}</div>
                <div className="text-sm font-medium mb-3" style={{ color: '#3a3a3a' }}>{child.issue}</div>
                <div className="score-bar mb-1">
                  <div className="score-bar-fill" style={{ width: pct + '%', background: '#87aa6a' }} />
                </div>
                <div className="text-xs mb-3" style={{ color: '#a0998f' }}>Session {child.session} of {child.total}</div>
              </button>

              {/* Session sign-off */}
              <div className="pt-3 border-t mb-2" style={{ borderColor: '#e8e3dd' }}>
                <div className="text-xs font-medium mb-1.5" style={{ color: '#6a655f' }}>Sign off today's session</div>
                <div className="flex gap-1.5 mb-2">
                  <button
                    onClick={() => signOff(child.code, 'attended')}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all"
                    style={signedOff === 'attended'
                      ? { background: '#2d3d26', color: '#fff' }
                      : { background: '#eef4e8', color: '#2d3d26' }
                    }
                  >
                    <CheckCircle size={11} /> Attended
                  </button>
                  <button
                    onClick={() => signOff(child.code, 'missed')}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all"
                    style={signedOff === 'missed'
                      ? { background: '#c0392b', color: '#fff' }
                      : { background: '#fef2f2', color: '#c0392b' }
                    }
                  >
                    <XCircle size={11} /> Missed
                  </button>
                </div>
              </div>

              {/* Status buttons + notes toggle */}
              <div>
                <div className="flex gap-1.5 mb-2">
                  {['active', 'on hold', 'closed'].map(s => (
                    <button
                      key={s}
                      onClick={() => changeStatus(child.code, s)}
                      className="flex-1 py-1 rounded-lg text-xs font-medium capitalize transition-all"
                      style={child.status === s
                        ? { background: '#2d3d26', color: '#fff' }
                        : { background: '#f3f4f6', color: '#6a655f' }
                      }
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => noteOpen === child.code ? setNoteOpen(null) : openNote(child.code)}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{ background: noteOpen === child.code ? '#eef4e8' : '#f9f6f2', color: '#2d3d26' }}
                >
                  <FileText size={11} />
                  Session notes {(notes[child.code]?.length || 0) > 0 && `(${notes[child.code].length})`}
                </button>

                {/* Inline notes panel */}
                {noteOpen === child.code && (
                  <div className="mt-2 rounded-xl p-3" style={{ background: '#f3f8f0', border: '1px solid #c6d9b5' }}>
                    <textarea
                      className="w-full text-xs rounded-lg p-2.5 resize-y"
                      style={{ border: '1px solid #c6d9b5', background: 'white', color: '#3a3a3a', minHeight: 160 }}
                      placeholder="Session notes — confidential, code only…"
                      value={noteDraft}
                      onChange={e => setNoteDraft(e.target.value)}
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => saveNote(child.code)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-semibold"
                        style={{ background: '#2d3d26', color: '#fff' }}
                      >
                        Save note
                      </button>
                      <button
                        onClick={() => setNoteOpen(null)}
                        className="flex-1 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: '#f3f4f6', color: '#6a655f' }}
                      >
                        Cancel
                      </button>
                    </div>
                    {(notes[child.code]?.length || 0) > 0 && (
                      <div className="mt-3 space-y-2">
                        {notes[child.code].map((n, i) => (
                          <div key={i} className="rounded-lg px-3 py-2 text-xs" style={{ background: 'white', border: '1px solid #e8e3dd' }}>
                            <div className="font-medium mb-0.5" style={{ color: '#87aa6a' }}>{n.date}</div>
                            <div style={{ color: '#3a3a3a' }}>{n.text}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="card mt-4 text-center py-8">
          <p className="text-sm" style={{ color: '#a0998f' }}>No children found for this school.</p>
        </div>
      )}

      <div className="mt-6 card-cream text-sm" style={{ color: '#6a655f' }}>
        Code and initials only. No full names, addresses or contact details are stored.
      </div>
    </div>
  )
}
