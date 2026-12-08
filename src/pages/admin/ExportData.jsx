import { useState } from 'react'

const EXPORT_TYPES = [
  { id: 'kpi', label: 'KPI summary', desc: 'Aggregate outcomes across all schools — suitable for stakeholder reports' },
  { id: 'sessions', label: 'Session log', desc: 'Attendance, dates and types. No session notes or child disclosures.' },
  { id: 'wellbeing', label: 'Wellbeing scores', desc: 'Opening and closing scores by child code. Schools can be filtered.' },
  { id: 'school-data', label: 'School data', desc: 'Attendance and behaviour impact data provided by schools at closing.' },
  { id: 'supervision', label: 'Supervision log', desc: 'Counsellor supervision dates, hours and cases discussed.' },
  { id: 'feedback', label: 'School feedback', desc: 'DSL and teacher feedback responses received via the feedback form link.' },
]

const SCHOOLS = ['All schools', 'Greenwood Primary', "St Mary's C of E", 'Riverside Academy']

export default function ExportData() {
  const [selected, setSelected] = useState('kpi')
  const [school, setSchool] = useState('All schools')
  const [from, setFrom] = useState('2024-09-01')
  const [to, setTo] = useState('2024-12-20')
  const [exporting, setExporting] = useState(false)
  const [done, setDone] = useState(false)

  const handleExport = () => {
    setExporting(true)
    setTimeout(() => {
      setExporting(false)
      setDone(true)
      setTimeout(() => setDone(false), 3000)
    }, 1200)
  }

  return (
    <div>
      <h1 className="page-title">Export data</h1>
      <p className="page-subtitle">Download anonymised, code-only data for reporting and analysis</p>

      <div className="grid grid-cols-5 gap-6 mt-6">
        {/* Export type selector */}
        <div className="col-span-3">
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>What to export</h2>
            <div className="space-y-2">
              {EXPORT_TYPES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelected(t.id)}
                  className="w-full text-left p-3 rounded-xl transition-all"
                  style={selected === t.id
                    ? { background: '#c6d9b5', border: '1.5px solid #9fbd84' }
                    : { background: '#faf6f0', border: '1.5px solid #e8e3dd' }
                  }
                >
                  <div className="text-sm font-semibold" style={{ color: '#2d3d26' }}>{t.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Options + download */}
        <div className="col-span-2 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>Filters</h2>
            <div className="space-y-3">
              <div>
                <label className="label">School</label>
                <select
                  className="input"
                  value={school}
                  onChange={e => setSchool(e.target.value)}
                >
                  {SCHOOLS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date from</label>
                <input
                  type="date"
                  className="input"
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Date to</label>
                <input
                  type="date"
                  className="input"
                  value={to}
                  onChange={e => setTo(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-sm mb-2" style={{ color: '#2d3d26' }}>Format</h2>
            <p className="text-xs mb-4" style={{ color: '#6a655f' }}>Exports download as CSV. Open in Excel, Google Sheets or Numbers.</p>

            <button
              onClick={handleExport}
              disabled={exporting || done}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
              style={done
                ? { background: '#3a7d44', color: '#fff' }
                : exporting
                ? { background: '#c6d9b5', color: '#2d3d26' }
                : { background: '#2d3d26', color: '#fff' }
              }
            >
              {done ? '✓ Download ready' : exporting ? 'Preparing…' : 'Download CSV'}
            </button>

            <p className="text-xs mt-3" style={{ color: '#6a655f' }}>
              Exports contain codes only — no child names, staff names or school addresses. Session notes and disclosure text are never exported.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
