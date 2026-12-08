import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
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

const STATUS_STYLES = {
  'active':  { bg: '#eef4e8', text: '#2d3d26', label: 'Active' },
  'on hold': { bg: '#fef3c7', text: '#78350f', label: 'On hold' },
  'closed':  { bg: '#f3f4f6', text: '#6a655f', label: 'Closed' },
}

const ISSUES = ['Anxiety', 'Friendships', 'Family', 'Bullying', 'Bereavement', 'Self-esteem', 'Anger', 'Low mood', 'Other']
const YEARS  = ['Year 1','Year 2','Year 3','Year 4','Year 5','Year 6','Year 7','Year 8','Year 9','Year 10','Year 11']

export default function Caseload() {
  const navigate = useNavigate()
  const { selectedSchool, selectedSchoolId } = useCounsellorSchool()

  const [search, setSearch]     = useState('')
  const [children, setChildren] = useState(ALL_CHILDREN)
  const [showForm, setShowForm] = useState(false)

  // New referral form state
  const [newInitials, setNewInitials] = useState('')
  const [newYear, setNewYear]         = useState('Year 3')
  const [newAge, setNewAge]           = useState('')
  const [newIssue, setNewIssue]       = useState('Anxiety')
  const [newSessions, setNewSessions] = useState('8')
  const [newReferred, setNewReferred] = useState('')

  const filtered = children.filter(c => {
    if (c.schoolId !== selectedSchoolId) return false
    if (!search) return true
    return (
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.issue.toLowerCase().includes(search.toLowerCase()) ||
      c.year.toLowerCase().includes(search.toLowerCase())
    )
  })

  const changeStatus = (code, newStatus) => {
    setChildren(prev => prev.map(c => c.code === code ? { ...c, status: newStatus } : c))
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
      status: 'active',
      schoolId: selectedSchoolId,
    }
    setChildren(prev => [newChild, ...prev])
    setShowForm(false)
    setNewInitials(''); setNewAge(''); setNewReferred('')
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="page-title">My caseload</h1>
          <p className="page-subtitle">{selectedSchool?.name} · Spring term 2026</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl" onClick={() => setShowForm(true)}>
          + New referral
        </button>
      </div>

      {/* New referral form */}
      {showForm && (
        <div className="card mb-5" style={{ border: '2px solid #9fbd84' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>New referral — {selectedSchool?.name}</h2>
            <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#6a655f' }} /></button>
          </div>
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
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <label className="label">Presenting issue</label>
              <select className="input" value={newIssue} onChange={e => setNewIssue(e.target.value)}>
                {ISSUES.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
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
          <div className="flex gap-3">
            <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={addReferral}>Add to caseload</button>
            <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#a0998f' }} />
        <input
          className="input pl-10"
          placeholder="Search by code, issue or year…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(child => {
          const sc = STATUS_STYLES[child.status] || STATUS_STYLES.active
          const pct = child.total > 0 ? Math.round((child.session / child.total) * 100) : 0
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

              {/* Status buttons */}
              <div className="flex gap-1.5 pt-3 border-t" style={{ borderColor: '#e8e3dd' }}>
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
