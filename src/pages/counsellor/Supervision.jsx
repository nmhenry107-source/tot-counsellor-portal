import { useState } from 'react'

const PAST_SESSIONS = [
  {
    date: '5 January',
    duration: '90 minutes',
    supervisor: '[Supervisor name]',
    cases: 'GRN-017, GRN-009, GRN-014',
    agreed: 'Follow up GRN-017 disclosure with DSL; plan ending for GRN-009',
  },
  {
    date: '1 December',
    duration: '60 minutes',
    supervisor: '[Supervisor name]',
    cases: 'GRN-012, GRN-005',
    agreed: 'Try creative work with GRN-012; review in January',
  },
  {
    date: '3 November',
    duration: '60 minutes',
    supervisor: '[Supervisor name]',
    cases: 'GRN-014, GRN-009',
    agreed: 'Start friendship mapping with GRN-014',
  },
]

const CASELOAD_CODES = ['GRN-014', 'GRN-021', 'GRN-009', 'GRN-017', 'GRN-012', 'GRN-005']

export default function Supervision() {
  const [date, setDate]     = useState('2 Feb')
  const [length, setLength] = useState('60 minutes')
  const [cases, setCases]   = useState('')
  const [agreed, setAgreed] = useState('')
  const [saved, setSaved]   = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div>
      <h1 className="page-title">Supervision log</h1>
      <p className="page-subtitle">Monthly clinical supervision · Children are only ever named by their code</p>

      {/* Summary tiles */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="stat-tile">
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Last supervision</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>5 January</div>
        </div>
        <div className="stat-tile" style={{ background: '#eef4e8' }}>
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Next due</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>2 February</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label text-xs uppercase tracking-wide font-medium mb-1" style={{ color: '#87aa6a' }}>Hours this term</div>
          <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>1.5 hours</div>
        </div>
      </div>

      {/* Two column */}
      <div className="grid grid-cols-5 gap-5">
        {/* Past sessions */}
        <div className="col-span-3 card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Past sessions
          </h2>
          <div className="space-y-3">
            {PAST_SESSIONS.map((s, i) => (
              <div key={i} className="card-cream">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-sm font-semibold" style={{ color: '#2d3d26' }}>
                    {s.date} · {s.duration}
                  </span>
                  <span className="text-xs" style={{ color: '#a0998f' }}>{s.supervisor}</span>
                </div>
                <div className="text-xs mb-0.5" style={{ color: '#6a655f' }}>
                  Cases discussed: {s.cases}
                </div>
                <div className="text-xs" style={{ color: '#6a655f' }}>
                  Agreed: {s.agreed}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add a session */}
        <div className="col-span-2 card space-y-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Add a session
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input className="input" value={date} onChange={e => setDate(e.target.value)} />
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
            <label className="label">Cases discussed</label>
            <select className="input" value={cases} onChange={e => setCases(e.target.value)}>
              <option value="">Choose from your caseload</option>
              {CASELOAD_CODES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">What was agreed</label>
            <textarea
              className="textarea"
              rows={8}
              value={agreed}
              onChange={e => setAgreed(e.target.value)}
              placeholder="Notes from the session…"
            />
          </div>

          <button
            className="btn-dark w-full py-3"
            onClick={handleSave}
          >
            {saved ? '✓ Supervision saved' : 'Save supervision'}
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Nicole sees every counsellor's log. If supervision is more than a month overdue, she gets an alert.
          </p>
        </div>
      </div>
    </div>
  )
}
