import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminSupervision() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterEmail, setFilterEmail] = useState('')

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase
      .from('supervision_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setRows(data || [])
        setLoading(false)
      })
  }, [])

  const counsellors = [...new Set(rows.map(r => r.counsellor_email).filter(Boolean))]

  const filtered = filterEmail
    ? rows.filter(r => r.counsellor_email === filterEmail)
    : rows

  // Per-counsellor summary
  const summary = counsellors.map(email => {
    const mine = rows.filter(r => r.counsellor_email === email)
    const totalMins = mine.reduce((sum, s) => {
      const m = s.duration?.match(/(\d+)/); return sum + (m ? parseInt(m[1]) : 0)
    }, 0)
    const hrs = totalMins >= 60
      ? `${Math.floor(totalMins / 60)}h${totalMins % 60 > 0 ? ` ${totalMins % 60}m` : ''}`
      : totalMins > 0 ? `${totalMins}m` : '—'
    const last = mine[0]?.date || '—'
    return { email, count: mine.length, hrs, last }
  })

  return (
    <div>
      <h1 className="page-title">Supervision overview</h1>
      <p className="page-subtitle">Clinical supervision logs across all counsellors</p>

      {/* Summary tiles */}
      {summary.length > 0 && (
        <div className="grid grid-cols-4 gap-3 mb-6">
          {summary.map(s => (
            <button
              key={s.email}
              onClick={() => setFilterEmail(f => f === s.email ? '' : s.email)}
              className="text-left stat-tile transition-all"
              style={filterEmail === s.email ? { outline: '2px solid #87aa6a', outlineOffset: '2px' } : {}}
            >
              <div className="text-xs font-medium mb-1 truncate" style={{ color: '#87aa6a' }}>
                {s.email.split('@')[0]}
              </div>
              <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>{s.count} sessions</div>
              <div className="text-xs mt-1" style={{ color: '#6a655f' }}>
                {s.hrs} total · last: {s.last}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Filter label */}
      {filterEmail && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm" style={{ color: '#6a655f' }}>Showing: {filterEmail}</span>
          <button
            onClick={() => setFilterEmail('')}
            className="text-xs underline"
            style={{ color: '#e8683c' }}
          >
            Clear filter
          </button>
        </div>
      )}

      {/* Sessions table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b" style={{ borderColor: '#e8e3dd' }}>
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            All supervision sessions
          </h2>
        </div>

        {loading ? (
          <div className="px-5 py-8 text-sm text-center" style={{ color: '#a0998f' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-8 text-sm text-center" style={{ color: '#a0998f' }}>
            No supervision sessions logged yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: '#faf6f0', borderBottom: '1px solid #e8e3dd' }}>
                {['Counsellor', 'Date', 'Duration', 'Supervisor', 'Notes'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr
                  key={s.id}
                  style={{ borderBottom: i < filtered.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-sm" style={{ color: '#2d3d26' }}>
                      {s.counsellor_email?.split('@')[0] || '—'}
                    </div>
                    <div className="text-xs" style={{ color: '#a0998f' }}>{s.counsellor_email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#6a655f' }}>{s.date}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#6a655f' }}>{s.duration}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#6a655f' }}>{s.supervisor || '—'}</td>
                  <td className="px-4 py-3 text-xs max-w-xs" style={{ color: '#6a655f' }}>
                    <span className="line-clamp-2 whitespace-pre-wrap">{s.notes || '—'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
