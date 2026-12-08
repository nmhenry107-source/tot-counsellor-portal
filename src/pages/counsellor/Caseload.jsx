import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

const CASELOAD = [
  { code: 'GRN-014', initials: 'A.B.', year: 'Year 5', issue: 'Friendships', session: 4, total: 8, status: 'open', age: 9 },
  { code: 'GRN-021', initials: 'M.T.', year: 'Year 3', issue: 'Anxiety',     session: 1, total: 8, status: 'open', age: 8 },
  { code: 'GRN-009', initials: 'E.K.', year: 'Year 6', issue: 'Bereavement', session: 8, total: 8, status: 'closing', age: 10 },
  { code: 'GRN-017', initials: 'J.P.', year: 'Year 4', issue: 'Family',      session: 2, total: 8, status: 'open', age: 9 },
  { code: 'GRN-012', initials: 'S.H.', year: 'Year 6', issue: 'Self-esteem', session: 6, total: 8, status: 'open', age: 11 },
  { code: 'GRN-005', initials: 'C.R.', year: 'Year 2', issue: 'Anger',       session: 3, total: 6, status: 'open', age: 7 },
]

const STATUS_COLORS = {
  open:    { bg: '#eef4e8', text: '#2d3d26' },
  closing: { bg: '#fde68a', text: '#78350f' },
  closed:  { bg: '#f3f4f6', text: '#6a655f' },
}

export default function Caseload() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const filtered = CASELOAD.filter(c =>
    !search ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.issue.toLowerCase().includes(search.toLowerCase()) ||
    c.year.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <h1 className="page-title">My caseload</h1>
      <p className="page-subtitle">Greenfield Primary School · Spring term 2026</p>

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
          const sc = STATUS_COLORS[child.status] || STATUS_COLORS.open
          const pct = Math.round((child.session / child.total) * 100)
          return (
            <button
              key={child.code}
              className="card text-left hover:shadow-md transition-shadow"
              onClick={() => navigate(`/teaportal/counsellor/caseload/${child.code}`)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-xs font-medium mb-0.5" style={{ color: '#87aa6a' }}>{child.code}</div>
                  <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>{child.initials}</div>
                </div>
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ background: sc.bg, color: sc.text }}
                >
                  {child.status === 'closing' ? 'Closing' : child.session + ' of ' + child.total}
                </span>
              </div>

              <div className="text-sm mb-1" style={{ color: '#6a655f' }}>
                {child.year} · Age {child.age}
              </div>
              <div className="text-sm font-medium mb-3" style={{ color: '#3a3a3a' }}>
                {child.issue}
              </div>

              {/* Progress bar */}
              <div className="score-bar">
                <div
                  className="score-bar-fill"
                  style={{ width: pct + '%', background: '#87aa6a' }}
                />
              </div>
              <div className="text-xs mt-1" style={{ color: '#a0998f' }}>
                Session {child.session} of {child.total}
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-6 card-cream text-sm" style={{ color: '#6a655f' }}>
        Code and initials only. No full names, addresses or contact details are stored.
      </div>
    </div>
  )
}
