import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

function getLocalSessions() {
  try { return JSON.parse(localStorage.getItem('tot_supervision') || '[]') } catch { return [] }
}

const DURATIONS = [
  '5 minutes', '10 minutes', '15 minutes', '20 minutes', '25 minutes',
  '30 minutes', '45 minutes', '60 minutes', '75 minutes', '90 minutes',
  '105 minutes', '120 minutes',
]

export default function Supervision() {
  const { user } = useAuth()
  const [sessions, setSessions]     = useState([])
  const [month, setMonth]           = useState('')
  const [length, setLength]         = useState('60 minutes')
  const [supervisor, setSupervisor] = useState('')
  const [notes, setNotes]           = useState('')
  const [saved, setSaved]           = useState(false)

  useEffect(() => {
    if (!user?.email) return
    if (!supabase) {
      const all = getLocalSessions()
      setSessions(all.filter(s => !s.counsellorEmail || s.counsellorEmail === user.email))
      return
    }
    supabase.from('supervision_sessions')
      .select('*')
      .eq('counsellor_email', user.email)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setSessions((data || []).map(r => ({
          date: r.date, duration: r.duration, supervisor: r.supervisor,
          notes: r.notes, counsellorEmail: r.counsellor_email, savedAt: r.created_at,
        })))
      })
  }, [user?.email])

  const handleSave = async () => {
    if (!month.trim()) return
    const record = {
      date: month.trim(), duration: length,
      supervisor: supervisor.trim(), notes: notes.trim(),
      counsellorEmail: user?.email || null, savedAt: new Date().toISOString(),
    }
    if (supabase) {
      await supabase.from('supervision_sessions').insert({
        counsellor_email: user?.email || null,
        date: record.date, duration: record.duration,
        supervisor: record.supervisor, notes: record.notes,
      })
    } else {
      const all = getLocalSessions()
      all.push(record)
      localStorage.setItem('tot_supervision', JSON.stringify(all))
    }
    setSessions(prev => [record, ...prev])
    setSaved(true)
    setMonth('')
    setSupervisor('')
    setNotes('')
    setTimeout(() => setSaved(false), 2500)
  }

  const sortedSessions = [...sessions].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
  const lastSession = sortedSessions[0]

  const totalMinutes = sessions.reduce((sum, s) => {
    const match = s.duration?.match(/(\d+)/)
    return sum + (match ? parseInt(match[1]) : 0)
  }, 0)
  const hoursDisplay = totalMinutes >= 60
    ? `${Math.floor(totalMinutes / 60)}h${totalMinutes % 60 > 0 ? ` ${totalMinutes % 60}m` : ''}`.trim()
    : totalMinutes > 0 ? `${totalMinutes}m` : '—'

  return (
    <div>
      <h1 className="page-title">Supervision log</h1>
      <p className="page-subtitle">Clinical supervision · Children are only ever identified by their code</p>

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
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-semibold" style={{ color: '#2d3d26' }}>
                      Supervision — {s.date} · {s.duration}
                    </span>
                    {s.supervisor && <span className="text-xs" style={{ color: '#a0998f' }}>{s.supervisor}</span>}
                  </div>
                  {s.notes && (
                    <p className="text-xs whitespace-pre-wrap" style={{ color: '#6a655f', lineHeight: 1.65 }}>
                      {s.notes}
                    </p>
                  )}
                  {/* Legacy support for old format */}
                  {!s.notes && s.cases && (
                    <p className="text-xs" style={{ color: '#6a655f' }}>Cases: {s.cases}</p>
                  )}
                  {!s.notes && s.agreed && (
                    <p className="text-xs mt-0.5" style={{ color: '#6a655f' }}>Agreed: {s.agreed}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add a session */}
        <div className="col-span-2 card space-y-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Log a session
          </h2>

          <div>
            <label className="label">Month / date</label>
            <input className="input" placeholder="e.g. December, or 5 Jan" value={month} onChange={e => setMonth(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Duration</label>
              <select className="input" value={length} onChange={e => setLength(e.target.value)}>
                {DURATIONS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Supervisor</label>
              <input className="input" placeholder="Name" value={supervisor} onChange={e => setSupervisor(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Session notes</label>
            <p className="text-xs mb-2" style={{ color: '#a0998f' }}>
              Record all cases discussed in one entry — use codes only. Include what was raised, what was agreed, and any actions.
            </p>
            <textarea
              className="textarea"
              rows={10}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder={`STJ-AJ — anxiety around friendships, explored coping strategies. Plan: continue creative work next session.\n\nGRN-04 — disclosure follow-up, DSL feedback received. Plan: closing assessment due in 2 sessions.\n\nOLV-12 — presenting with low mood, discussed referral to CAMHS. Action: counsellor to inform referring teacher.`}
            />
          </div>

          <button
            className="btn-dark w-full py-3"
            onClick={handleSave}
            disabled={!month.trim()}
            style={!month.trim() ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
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
