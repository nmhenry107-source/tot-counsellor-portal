import { useNavigate } from 'react-router-dom'

const KPI_TILES = [
  { label: 'Children supported',       value: '[00]',   highlight: false },
  { label: 'Sessions delivered',        value: '[000]',  highlight: false },
  { label: 'Session attendance',        value: '[00%]',  highlight: false },
  { label: 'Average wait',             value: '[0] days', highlight: false },
  { label: 'Wellbeing score change',   value: '[+0]',   highlight: true  },
  { label: 'School attendance change', value: '[+0%]',  highlight: true  },
]

const SCHOOLS = [
  { name: 'Riverside Primary',    pkg: 'One day',  counsellor: 'Amara J.', q: '4 of 6 replied' },
  { name: 'Oakfield Academy',     pkg: 'Two days', counsellor: 'Daniel O.', q: 'Not sent yet' },
  { name: "St Mark's C of E Primary", pkg: 'Half day', counsellor: 'Amara J.', q: '2 of 3 replied' },
]

const ATTENTION = [
  { text: 'Disclosure follow-up overdue', sub: 'RIV-017 · Riverside Primary · Amara J.', urgent: true },
  { text: 'Session notes overdue',         sub: '3 sessions · Oakfield Academy',           urgent: false },
  { text: 'Supervision due',              sub: 'Daniel O. · last session 5 weeks ago',    urgent: false },
  { text: 'Closing data missing',          sub: 'Attendance for 2 closed cases',           urgent: false },
]

export default function AdminDashboard() {
  const navigate = useNavigate()

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Spring term overview</h1>
          <p className="page-subtitle">All schools · Sample data for the mockup</p>
        </div>
        <button className="btn-dark shrink-0">Export KPI data</button>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {KPI_TILES.map(k => (
          <div key={k.label} className={`kpi-tile ${k.highlight ? 'highlight' : ''}`}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div className="grid grid-cols-5 gap-5">
        {/* Schools table */}
        <div className="col-span-3 card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Schools
          </h2>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #e8e0d4' }}>
                {['School', 'Package', 'Counsellor', 'Questionnaire', 'School link'].map(h => (
                  <th key={h} className="pb-3 text-left font-semibold text-xs" style={{ color: '#6a655f' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {SCHOOLS.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f0ebe4' }}>
                  <td className="py-3">
                    <button
                      className="text-sm font-medium underline"
                      style={{ color: '#2d3d26' }}
                      onClick={() => navigate('/teaportal/admin/schools')}
                    >
                      {s.name}
                    </button>
                  </td>
                  <td className="py-3 text-sm" style={{ color: '#6a655f' }}>{s.pkg}</td>
                  <td className="py-3 text-sm" style={{ color: '#6a655f' }}>{s.counsellor}</td>
                  <td className="py-3 text-sm" style={{ color: '#6a655f' }}>{s.q}</td>
                  <td className="py-3">
                    <button className="btn-outline text-xs py-1.5 px-3">Copy link</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Needs your attention */}
        <div className="col-span-2 card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Needs your attention
          </h2>
          <div className="space-y-3">
            {ATTENTION.map((a, i) => (
              <div key={i} className={`attention-item ${a.urgent ? 'urgent' : ''}`}>
                <div className="att-title">{a.text}</div>
                <div className="att-desc">{a.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
