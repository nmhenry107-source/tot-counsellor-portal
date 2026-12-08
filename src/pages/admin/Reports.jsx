const KPI_BLOCKS = [
  {
    label: 'Children seen (all schools)',
    value: '19',
    sub: 'this term',
  },
  {
    label: 'Sessions completed',
    value: '62',
    sub: 'this term',
  },
  {
    label: 'Avg attendance rate',
    value: '89%',
    sub: 'counselling sessions',
  },
  {
    label: 'Avg wellbeing change',
    value: '+2.4',
    sub: 'opening → closing',
    highlight: true,
  },
  {
    label: 'School attendance improvement',
    value: '+2.9%',
    sub: 'half-term before vs after',
    highlight: true,
  },
  {
    label: 'Behaviour incidents reduction',
    value: '−2.0',
    sub: 'per pupil per term avg',
    highlight: true,
  },
]

const SCHOOL_BREAKDOWN = [
  { school: 'Greenwood Primary', children: 8, sessions: 24, wellbeing: '+2.6', attendance: '+3.2%' },
  { school: 'St Mary\'s C of E', children: 7, sessions: 21, wellbeing: '+2.1', attendance: '+2.5%' },
  { school: 'Riverside Academy', children: 4, sessions: 17, wellbeing: '+2.5', attendance: '+3.0%' },
]

export default function AdminReports() {
  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Impact reports</h1>
          <p className="page-subtitle">Aggregate outcomes across all schools · Autumn term 2024</p>
        </div>
        <button className="btn-dark text-sm px-4 py-2 rounded-xl">Download PDF</button>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {KPI_BLOCKS.map(k => (
          <div
            key={k.label}
            className="kpi-tile"
            style={k.highlight ? { background: '#c6d9b5' } : {}}
          >
            <div
              style={{ fontSize: 36, fontWeight: 700, fontFamily: 'Playfair Display, serif', color: '#2d3d26' }}
            >
              {k.value}
            </div>
            <div className="text-xs font-semibold mt-1" style={{ color: '#3a3a3a' }}>{k.label}</div>
            <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Per-school breakdown */}
      <div className="card">
        <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>Per-school breakdown</h2>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd' }}>
              {['School', 'Children', 'Sessions', 'Avg wellbeing change', 'Avg attendance improvement'].map(h => (
                <th key={h} className="pb-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCHOOL_BREAKDOWN.map((s, i) => (
              <tr key={s.school} style={{ borderBottom: i < SCHOOL_BREAKDOWN.length - 1 ? '1px solid #e8e3dd' : 'none' }}>
                <td className="py-3 font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.school}</td>
                <td className="py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.children}</td>
                <td className="py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.sessions}</td>
                <td className="py-3 text-xs font-semibold" style={{ color: '#3a7d44' }}>{s.wellbeing}</td>
                <td className="py-3 text-xs font-semibold" style={{ color: '#3a7d44' }}>{s.attendance}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs mt-4 pt-3 border-t" style={{ color: '#6a655f', borderColor: '#e8e3dd' }}>
          Averages across closed cases only. School attendance and behaviour data provided by schools at closing evaluation. Children are always identified by code — no names are stored.
        </p>
      </div>
    </div>
  )
}
