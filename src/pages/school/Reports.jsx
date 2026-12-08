const TERMS = [
  { label: 'Autumn 2024', current: true },
  { label: 'Summer 2024', current: false },
  { label: 'Spring 2024', current: false },
]

const MEASURES = [
  { label: 'Children seen', value: '8', change: null },
  { label: 'Sessions completed', value: '24', change: null },
  { label: 'Avg wellbeing (opening)', value: '3.2 / 10', change: null },
  { label: 'Avg wellbeing (closing)', value: '5.8 / 10', change: null },
  { label: 'Wellbeing change', value: '+2.6', change: 'positive' },
  { label: 'Attendance (before)', value: '86%', change: null },
  { label: 'Attendance (after)', value: '89%', change: 'positive' },
  { label: 'Behaviour incidents (before)', value: '4.1 avg', change: null },
  { label: 'Behaviour incidents (after)', value: '2.0 avg', change: 'positive' },
  { label: 'Goal achievement (GBO)', value: '72%', change: null },
  { label: 'Avg sessions used', value: '6.8 of 8', change: null },
  { label: 'Closings completed', value: '5', change: null },
]

const THEMES = [
  { label: 'Anxiety', pct: 50 },
  { label: 'Friendships', pct: 38 },
  { label: 'Family', pct: 25 },
  { label: 'Self-esteem', pct: 25 },
  { label: 'Bereavement', pct: 13 },
]

export default function SchoolReports() {
  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Impact reports</h1>
          <p className="page-subtitle">Term-by-term outcomes for your school · codes only, no names</p>
        </div>
        <button className="btn-dark text-sm px-4 py-2 rounded-xl">
          Download PDF
        </button>
      </div>

      {/* Term selector */}
      <div className="flex gap-2 mb-6">
        {TERMS.map(t => (
          <button
            key={t.label}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
            style={t.current
              ? { background: '#2d3d26', color: '#fff' }
              : { background: '#e8e3dd', color: '#6a655f' }
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Key metrics */}
        <div className="col-span-3">
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>Key metrics · Autumn 2024</h2>
            <div className="divide-y" style={{ borderColor: '#e8e3dd' }}>
              {MEASURES.map(m => (
                <div key={m.label} className="flex justify-between items-center py-2.5 text-xs">
                  <span style={{ color: '#6a655f' }}>{m.label}</span>
                  <span
                    className="font-semibold"
                    style={{ color: m.change === 'positive' ? '#3a7d44' : '#3a3a3a' }}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs mt-4 pt-3 border-t" style={{ color: '#6a655f', borderColor: '#e8e3dd' }}>
              Scores shown are averages across all closed cases. Data updates when a counsellor completes a closing evaluation. Children are always identified by code only.
            </p>
          </div>
        </div>

        {/* Theme breakdown */}
        <div className="col-span-2 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>Themes this term</h2>
            <p className="text-xs mb-4" style={{ color: '#6a655f' }}>% of sessions where this theme came up</p>
            <div className="space-y-3">
              {THEMES.map(t => (
                <div key={t.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: '#3a3a3a' }}>{t.label}</span>
                    <span style={{ color: '#6a655f' }}>{t.pct}%</span>
                  </div>
                  <div className="score-bar">
                    <div className="score-bar-fill" style={{ width: `${t.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ background: '#eef4e8' }}>
            <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>Privacy note</h2>
            <p className="text-xs" style={{ color: '#3a3a3a' }}>
              Schools only ever see totals and averages. No individual child's scores, session notes or answers to questionnaires are shared here. Counsellors hold the clinical record.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
