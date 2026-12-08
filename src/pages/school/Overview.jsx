import { useAuth } from '../../contexts/AuthContext'

const STATS = [
  { label: 'Children currently seen', value: '8', note: 'this term' },
  { label: 'Sessions completed', value: '24', note: 'this term' },
  { label: 'Attendance rate', value: '89%', note: 'counselling sessions' },
  { label: 'Avg wellbeing change', value: '+1.4', note: 'opening → closing score', highlight: true },
]

const RECENT_REFERRALS = [
  { code: 'GRN-021', year: 'Year 4', date: '2 Dec', status: 'Waiting', statusClass: 'badge-amber' },
  { code: 'GRN-019', year: 'Year 7', date: '18 Nov', status: 'Active', statusClass: 'badge-green' },
  { code: 'GRN-016', year: 'Year 3', date: '10 Nov', status: 'Active', statusClass: 'badge-green' },
]

export default function SchoolOverview() {
  const { user } = useAuth()

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Your counselling service</h1>
          <p className="page-subtitle">Term overview · Spring 2025</p>
        </div>
        <a
          href="/teaportal/school/referrals"
          className="btn-primary text-sm px-4 py-2 rounded-xl inline-block"
        >
          + New referral
        </a>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {STATS.map(s => (
          <div
            key={s.label}
            className="kpi-tile"
            style={s.highlight ? { background: '#c6d9b5' } : {}}
          >
            <div className="stat-number" style={{ fontSize: 32, fontWeight: 700, fontFamily: 'Playfair Display, serif', color: '#2d3d26' }}>
              {s.value}
            </div>
            <div className="text-xs font-semibold mt-1" style={{ color: '#3a3a3a' }}>{s.label}</div>
            <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{s.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Counsellor card */}
        <div className="col-span-2">
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>Your counsellor</h2>
            <div className="flex items-start gap-3 mb-4">
              <div
                className="rounded-full flex items-center justify-center shrink-0 font-bold text-sm"
                style={{ width: 44, height: 44, background: '#c6d9b5', color: '#2d3d26' }}
              >
                NB
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: '#3a3a3a' }}>Nicole Browne</div>
                <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>Integrative counsellor · BACP member</div>
              </div>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Days on site', value: 'Tuesdays' },
                { label: 'Session length', value: '50 minutes' },
                { label: 'Children per week', value: 'Up to 6' },
                { label: 'Next supervision', value: '2 Feb' },
              ].map(r => (
                <div key={r.label} className="flex justify-between text-xs py-1.5 border-b last:border-0" style={{ borderColor: '#e8e3dd' }}>
                  <span style={{ color: '#6a655f' }}>{r.label}</span>
                  <span className="font-medium" style={{ color: '#3a3a3a' }}>{r.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl text-xs" style={{ background: '#eef4e8', color: '#2d3d26' }}>
              Any questions? Contact Nicole directly or email hello@teaoftherapy.com
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-3 space-y-5">
          {/* Recent referrals */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>Recent referrals</h2>
              <a href="/teaportal/school/referrals" className="text-xs font-medium" style={{ color: '#e8683c' }}>View all</a>
            </div>
            <div className="space-y-2">
              {RECENT_REFERRALS.map(r => (
                <div key={r.code} className="session-row">
                  <div className="flex items-center gap-2 flex-1">
                    <span className="font-mono font-bold text-sm" style={{ color: '#2d3d26' }}>{r.code}</span>
                    <span className="text-xs" style={{ color: '#6a655f' }}>{r.year}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs" style={{ color: '#6a655f' }}>Referred {r.date}</span>
                    <span className={`badge-${r.statusClass === 'badge-green' ? 'green' : 'amber'}`}>{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* School data */}
          <div className="card">
            <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>School data · before &amp; after</h2>
            <p className="text-xs mb-4" style={{ color: '#6a655f' }}>Half-term before counselling vs half-term after. Collected at closing evaluation.</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl" style={{ background: '#faf6f0', border: '1px solid #e8e3dd' }}>
                <div className="text-xs font-semibold mb-1" style={{ color: '#6a655f' }}>Attendance</div>
                <div className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2d3d26' }}>+3.2%</div>
                <div className="text-xs mt-1" style={{ color: '#6a655f' }}>average improvement</div>
              </div>
              <div className="p-4 rounded-xl" style={{ background: '#faf6f0', border: '1px solid #e8e3dd' }}>
                <div className="text-xs font-semibold mb-1" style={{ color: '#6a655f' }}>Behaviour incidents</div>
                <div className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2d3d26' }}>−2.1</div>
                <div className="text-xs mt-1" style={{ color: '#6a655f' }}>per pupil per term</div>
              </div>
            </div>
            <p className="text-xs mt-3" style={{ color: '#6a655f' }}>Data updates when counsellor completes a closing evaluation. Codes only — no names stored.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
