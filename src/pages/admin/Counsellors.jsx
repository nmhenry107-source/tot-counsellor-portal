import { useState } from 'react'

const COUNSELLORS = [
  {
    id: 1,
    name: 'Nicole Browne',
    initials: 'NB',
    email: 'nmbrowne@hotmail.co.uk',
    qualification: 'BA (Hons) Integrative Counselling',
    membership: 'BACP',
    membershipNo: 'BACP-123456',
    schools: ['Greenwood Primary', 'St Mary\'s C of E'],
    activeCaseload: 8,
    lastSupervision: '5 Jan 2025',
    nextSupervision: '2 Feb 2025',
    supervisionHours: 1.5,
    dbsExpiry: 'Mar 2026',
    status: 'Active',
    checks: { dbs: true, insurance: true, references: true, qualification: true, membership: true },
  },
  {
    id: 2,
    name: 'Jordan Mills',
    initials: 'JM',
    email: 'jordan.mills@email.com',
    qualification: 'MA Counselling & Psychotherapy',
    membership: 'BACP',
    membershipNo: 'BACP-789012',
    schools: [],
    activeCaseload: 0,
    lastSupervision: '—',
    nextSupervision: '—',
    supervisionHours: 0,
    dbsExpiry: 'Oct 2026',
    status: 'Interview',
    checks: { dbs: true, insurance: false, references: false, qualification: true, membership: true },
  },
]

const CHECK_LABELS = {
  dbs: 'DBS check', insurance: 'Professional insurance', references: 'References',
  qualification: 'Qualification verified', membership: 'Professional membership',
}

export default function AdminCounsellors() {
  const [expanded, setExpanded] = useState(null)

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Counsellors</h1>
          <p className="page-subtitle">Active and pipeline counsellors</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl">+ Invite counsellor</button>
      </div>

      <div className="space-y-4">
        {COUNSELLORS.map(c => (
          <div key={c.id} className="card">
            {/* Header row */}
            <div className="flex items-start gap-4">
              <div
                className="rounded-full flex items-center justify-center shrink-0 font-bold text-sm"
                style={{ width: 44, height: 44, background: '#c6d9b5', color: '#2d3d26' }}
              >
                {c.initials}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{c.name}</span>
                  <span className={c.status === 'Active' ? 'badge-green' : 'badge-amber'}>{c.status}</span>
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{c.email} · {c.membership} · {c.qualification}</div>
                {c.schools.length > 0 && (
                  <div className="text-xs mt-1" style={{ color: '#3a3a3a' }}>
                    Schools: {c.schools.join(', ')}
                  </div>
                )}
              </div>
              <button
                onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                className="text-xs font-medium transition-colors"
                style={{ color: '#e8683c' }}
              >
                {expanded === c.id ? 'Close ↑' : 'View ↓'}
              </button>
            </div>

            {expanded === c.id && (
              <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-6" style={{ borderColor: '#e8e3dd' }}>
                {/* Supervision */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Supervision</div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Active caseload', `${c.activeCaseload} children`],
                      ['Last supervision', c.lastSupervision],
                      ['Next due', c.nextSupervision],
                      ['Hours this term', `${c.supervisionHours}h`],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-1 border-b" style={{ borderColor: '#e8e3dd' }}>
                        <span style={{ color: '#6a655f' }}>{label}</span>
                        <span style={{ color: '#3a3a3a' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compliance */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Compliance checks</div>
                  <div className="space-y-1.5">
                    {Object.entries(c.checks).map(([key, passed]) => (
                      <div key={key} className="check-item" style={{ padding: '6px 8px' }}>
                        <span
                          className="text-xs font-bold mr-2"
                          style={{ color: passed ? '#3a7d44' : '#c0392b' }}
                        >
                          {passed ? '✓' : '✗'}
                        </span>
                        <span className="text-xs" style={{ color: '#3a3a3a' }}>{CHECK_LABELS[key]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick info */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Details</div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Membership No.', c.membershipNo],
                      ['DBS expiry', c.dbsExpiry],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-1 border-b" style={{ borderColor: '#e8e3dd' }}>
                        <span style={{ color: '#6a655f' }}>{label}</span>
                        <span style={{ color: '#3a3a3a' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
