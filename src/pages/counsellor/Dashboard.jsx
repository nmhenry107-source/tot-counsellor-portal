import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const TODAY_SESSIONS = [
  { time: '9:00',  code: 'GRN-014', year: 'Year 5', session: 4, total: 8, type: 'normal',   room: null },
  { time: '10:00', code: 'GRN-021', year: 'Year 3', session: 1, total: 8, type: 'opening',  room: null },
  { time: '11:15', code: 'GRN-009', year: 'Year 6', session: 8, total: 8, type: 'closing',  room: null },
  { time: '13:30', code: 'GRN-017', year: 'Year 4', session: 2, total: 8, type: 'normal',   room: 'Willow' },
  { time: '14:30', code: 'GRN-012', year: 'Year 6', session: 6, total: 8, type: 'normal',   room: 'Willow' },
  { time: '15:30', code: null,      year: null,     session: null, total: null, type: 'liaison', room: null },
]

const TODO_ITEMS = [
  { type: 'urgent', title: 'Disclosure follow-up', desc: 'GRN-017 · check what action the DSL took (logged Thursday)' },
  { type: 'normal', title: 'Session notes',         desc: 'GRN-012 and GRN-005 from last week' },
  { type: 'normal', title: 'Get attendance data',   desc: 'GRN-021 before first session (ask the attendance officer)' },
  { type: 'normal', title: 'Half-term progress notes', desc: 'Due Friday 12 February for all 9 children' },
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function CounsellorDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || 'Counsellor'

  const today = new Date()
  const dayName  = today.toLocaleDateString('en-GB', { weekday: 'long' })
  const dateStr  = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })

  return (
    <div>
      {/* Header row */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">{getGreeting()}, {firstName}</h1>
          <p className="text-sm italic mt-0.5" style={{ color: '#87aa6a' }}>
            Thank you for turning up with patience, warmth and hope. It shows.
          </p>
          <p className="text-sm mt-1" style={{ color: '#6a655f' }}>
            Greenfield Primary · Full day · {dayName} {dateStr}
          </p>
        </div>
        <button
          className="btn-primary shrink-0"
          onClick={() => navigate('/teaportal/counsellor/disclosure')}
        >
          Record a disclosure
        </button>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="stat-tile">
          <div className="stat-number">5</div>
          <div className="stat-label">sessions today</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number">1</div>
          <div className="stat-label">new referral to meet</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number">2</div>
          <div className="stat-label">session notes due</div>
        </div>
        <div className="stat-tile">
          <div className="stat-number urgent">1</div>
          <div className="stat-label">disclosure follow-up</div>
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="grid grid-cols-5 gap-5">
        {/* Today's sessions — wider */}
        <div className="col-span-3 card">
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Today's sessions
          </h2>
          <div className="space-y-2">
            {TODAY_SESSIONS.map((s, i) => {
              if (s.type === 'liaison') {
                return (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-xl px-5 py-4"
                    style={{ border: '2px dashed #c6d9b5' }}
                  >
                    <span className="text-sm font-semibold w-12 shrink-0" style={{ color: '#6a655f' }}>{s.time}</span>
                    <span className="flex-1 text-sm" style={{ color: '#a0998f' }}>Staff liaison and notes time</span>
                  </div>
                )
              }
              return (
                <div key={i} className="session-row">
                  <span className="session-time">{s.time}</span>
                  <span className="session-info">
                    <span className="font-semibold">{s.code}</span>
                    {' · '}{s.year}{' · '}Session {s.session} of {s.total}
                  </span>
                  {s.type === 'opening' && (
                    <span className="badge-green shrink-0">Opening assessment</span>
                  )}
                  {s.type === 'closing' && (
                    <span className="badge-amber shrink-0">Closing evaluation</span>
                  )}
                  {s.type === 'normal' && s.room && (
                    <span className="text-sm shrink-0" style={{ color: '#a0998f' }}>Room: {s.room}</span>
                  )}
                  {s.type === 'normal' && !s.room && (
                    <button
                      className="btn-dark shrink-0 text-xs py-2 px-4"
                      onClick={() => navigate(`/teaportal/counsellor/session/${s.code}`)}
                    >
                      Start session
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* To do — narrower */}
        <div className="col-span-2 card">
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            To do
          </h2>
          <div className="space-y-3">
            {TODO_ITEMS.map((item, i) => (
              <div key={i} className={`todo-item ${item.type}`}>
                <div className="todo-title">{item.title}</div>
                <div className="todo-desc">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
