import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'

function getSessions() {
  try { return JSON.parse(localStorage.getItem('tot_supervision') || '[]') } catch { return [] }
}
function saveSessions(list) {
  localStorage.setItem('tot_supervision', JSON.stringify(list))
}
function getChildren() {
  try { return JSON.parse(localStorage.getItem('tot_children') || '[]') } catch { return [] }
}

export default function Supervision() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [date, setDate]         = useState('')
  const [length, setLength]     = useState('60 minutes')
  const [supervisor, setSupervisor] = useState('')
  const [cases, setCases]       = useState('')
  const [agreed, setAgreed]     = useState('')
  const [saved, setSaved]       = useState(false)

  const caseloadChildren = getChildren().filter(c => c.status !== 'closed')

  useEffect(() => {
    const all = getSessions()
    // Show only sessions belonging to this counsellor's email
    const mine = user?.email
      ? all.filter(s => !s.counsellorEmail || s.counsellorEmail === user.email)
      : all
    setSessions(mine)
  }, [user])

  const handleSave = () => {
    if (!date.trim()) return
    const record = {
      date: date.trim(),
      duration: length,
      supervisor: supervisor.trim(),
      cases: cases.trim(),
      agreed: agreed.trim(),
      counsellorEmail: user?.email || null,
      savedAt: new Date().toISOString(),
    }
    const all = getSessions()
    all.push(record)
    saveSessions(all)

    const mine = user?.email
      ? all.filter(s => !s.counsellorEmail || s.counsellorEmail === user.email)
      : all
    setSessions(mine)

    setSaved(true)
    setDate('')
    setSupervisor('')
    setCases('')
    setAgreed('')
    setTimeout(() => setSaved(false), 2500)
  }

  const sortedSessions = [...sessions].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
  const lastSession = sortedSessions[0]

  const totalMinutes = sessions.reduce((sum, s) => {
    const match = s.duration?.match(/(\d+)/)
    return sum + (match ? parseInt(match[1]) : 0)
  }, 0)
  const hoursDisplay = totalMinutes >= 60
    ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60 > 0 ? `${totalMinutes % 60}m` : ''}`.trim()
    : totalMinutes > 0 ? `${totalMinutes}m` : '—'

  return (
    <div>
      <h1 className="page-title">Supervision log</h1>
      <p className="page-subtitle">Monthly clinical supervision · Children are only ever named by their code</p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stat-tile">
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Last supervision</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>{lastSession?.date || '—'}</div>
        </div>
        <div className="stat-tile" style={{ background: '#eef4e8' }}>
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Sessions logged</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>{sessions.length}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Total hours</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>{hoursDisplay}</div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* Past sessions */}
        <div className="col-span-3 card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Past sessions
          </h2>
          {sortedSessions.length === 0 ? (
            <div className="rounded-xl p-6 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
              <p className="text-sm" style={{ color: '#a0998f' }}>No supervision sessions logged yet. Add your first one.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedSessions.map((s, i) => (
                <div key={i} className="card-cream">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-sm font-semibold" style={{ color: '#2d3d26' }}>
                      {s.date} · {s.duration}
                    </span>
                    {s.supervisor && <span className="text-xs" style={{ color: '#a0998f' }}>{s.supervisor}</span>}
                  </div>
                  {s.cases && (
                    <div className="text-xs mb-0.5" style={{ color: '#6a655f' }}>
                      Cases discussed: {s.cases}
                    </div>
                  )}
                  {s.agreed && (
                    <div className="text-xs" style={{ color: '#6a655f' }}>
                      Agreed: {s.agreed}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add a session */}
        <div className="col-span-2 card space-y-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Add a session
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input className="input" placeholder="e.g. 5 Jan" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Length</label>
              <select className="input" value={length} onChange={e => setLength(e.target.value)}>
                <option>30 minutes</option>
                <option>45 minutes</option>
                <option>60 minutes</option>
                <option>90 minutes</option>
                <option>120 minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Supervisor</label>
            <input className="input" placeholder="Supervisor name" value={supervisor} onChange={e => setSupervisor(e.target.value)} />
          </div>

          <div>
            <label className="label">Cases discussed</label>
            {caseloadChildren.length > 0 ? (
              <select className="input" value={cases} onChange={e => setCases(e.target.value)}>
                <option value="">Choose from your caseload</option>
                {caseloadChildren.map(c => (
                  <option key={c.code} value={c.code}>{c.code}{c.initials ? ` · ${c.initials}` : ''}</option>
                ))}
              </select>
            ) : (
              <input className="input" placeholder="e.g. STJ-AJ, GRN-04" value={cases} onChange={e => setCases(e.target.value)} />
            )}
          </div>

          <div>
            <label className="label">What was agreed</label>
            <textarea
              className="textarea"
              rows={6}
              value={agreed}
              onChange={e => setAgreed(e.target.value)}
              placeholder="Notes from the session…"
            />
          </div>

          <button
            className="btn-dark w-full py-3"
            onClick={handleSave}
            disabled={!date.trim()}
            style={!date.trim() ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
          >
            {saved ? '✓ Supervision saved' : 'Save supervision'}
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Children are only ever identified by their code — never their full name.
          </p>
        </div>
      </div>
    </div>
  )
}
