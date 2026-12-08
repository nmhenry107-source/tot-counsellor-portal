import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const REFERRALS = [
  {
    code: 'GRN-021', year: 'Year 4', age: 9, referredBy: 'Class teacher',
    date: '2 Dec 2024', presenting: ['Anxiety', 'Friendships'], status: 'Waiting',
    waitDays: 6,
  },
  {
    code: 'GRN-019', year: 'Year 7', age: 12, referredBy: 'DSL',
    date: '18 Nov 2024', presenting: ['Family', 'Self-esteem'], status: 'Active',
    sessionN: 3, totalSessions: 8,
  },
  {
    code: 'GRN-016', year: 'Year 3', age: 8, referredBy: 'SENCO',
    date: '10 Nov 2024', presenting: ['Bereavement'], status: 'Active',
    sessionN: 5, totalSessions: 8,
  },
  {
    code: 'GRN-012', year: 'Year 9', age: 14, referredBy: 'Class teacher',
    date: '5 Oct 2024', presenting: ['Low mood', 'Self-harm risk'], status: 'Closed',
    closedDate: '15 Nov 2024',
  },
  {
    code: 'GRN-009', year: 'Year 6', age: 11, referredBy: 'DSL',
    date: '12 Sep 2024', presenting: ['Bullying', 'Anxiety'], status: 'Closed',
    closedDate: '28 Oct 2024',
  },
]

const STATUS_COLOURS = {
  Waiting: 'badge-amber',
  Active: 'badge-green',
  Closed: 'badge-outline',
}

export default function SchoolReferrals() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  const visible = filter === 'all' ? REFERRALS : REFERRALS.filter(r => r.status.toLowerCase() === filter)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Referrals</h1>
          <p className="page-subtitle">Children referred for counselling this academic year</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl">
          + New referral
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {['all', 'waiting', 'active', 'closed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all"
            style={filter === f
              ? { background: '#2d3d26', color: '#fff' }
              : { background: '#e8e3dd', color: '#6a655f' }
            }
          >
            {f === 'all' ? `All (${REFERRALS.length})` : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Referral list */}
      <div className="card p-0 overflow-hidden">
        {visible.map((r, i) => (
          <div
            key={r.code}
            className="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-tot-mist transition-colors"
            style={{ borderBottom: i < visible.length - 1 ? '1px solid #e8e3dd' : 'none' }}
          >
            {/* Code + year */}
            <div className="w-28">
              <div className="font-mono font-bold text-sm" style={{ color: '#2d3d26' }}>{r.code}</div>
              <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{r.year} · Age {r.age}</div>
            </div>

            {/* Presenting issues */}
            <div className="flex-1">
              <div className="flex flex-wrap gap-1.5">
                {r.presenting.map(p => (
                  <span key={p} className="theme-pill active">{p}</span>
                ))}
              </div>
            </div>

            {/* Referred by + date */}
            <div className="text-xs text-right" style={{ color: '#6a655f', minWidth: 120 }}>
              <div>Referred by {r.referredBy}</div>
              <div>{r.date}</div>
            </div>

            {/* Progress / status */}
            <div className="text-xs text-right" style={{ minWidth: 100 }}>
              {r.status === 'Active' && (
                <div className="mb-1">Session {r.sessionN} of {r.totalSessions}</div>
              )}
              {r.status === 'Waiting' && (
                <div className="mb-1" style={{ color: '#e8683c' }}>Waiting {r.waitDays} days</div>
              )}
              {r.status === 'Closed' && (
                <div className="mb-1" style={{ color: '#6a655f' }}>Closed {r.closedDate}</div>
              )}
              <span className={STATUS_COLOURS[r.status]}>{r.status}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs mt-4" style={{ color: '#6a655f' }}>
        Child codes only are shown. No names, addresses or contact details are stored here.
      </p>
    </div>
  )
}
