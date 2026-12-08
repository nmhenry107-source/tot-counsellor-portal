import { useNavigate } from 'react-router-dom'

const DISCLOSURES = [
  { code: 'GRN-017', date: 'Thu 7 Jan', category: 'Emotional', status: 'Follow-up needed', urgent: true },
  { code: 'GRN-009', date: 'Mon 2 Nov', category: 'Physical',  status: 'Closed',           urgent: false },
]

export default function DisclosureList() {
  const navigate = useNavigate()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Disclosures</h1>
          <p className="page-subtitle">All safeguarding records for your caseload</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => navigate('/teaportal/counsellor/disclosure')}
        >
          Record a disclosure
        </button>
      </div>

      <div className="card">
        {DISCLOSURES.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: '#a0998f' }}>
            No disclosures recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {DISCLOSURES.map((d, i) => (
              <div
                key={i}
                className={`flex items-center gap-4 rounded-xl px-5 py-4 cursor-pointer hover:shadow-sm transition-shadow ${
                  d.urgent ? '' : ''
                }`}
                style={{ background: d.urgent ? '#fef2f2' : '#faf6f0' }}
                onClick={() => navigate('/teaportal/counsellor/disclosure')}
              >
                <div className="flex-1">
                  <div
                    className="text-sm font-semibold"
                    style={{ color: d.urgent ? '#c0392b' : '#2d3d26' }}
                  >
                    {d.code}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>
                    {d.date} · {d.category}
                  </div>
                </div>
                <span
                  className="text-xs font-medium px-3 py-1 rounded-full"
                  style={{
                    background: d.urgent ? '#fee2e2' : '#eef4e8',
                    color: d.urgent ? '#991b1b' : '#2d3d26',
                  }}
                >
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
