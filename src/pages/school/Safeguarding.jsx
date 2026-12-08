const DISCLOSURES = [
  {
    id: 1,
    code: 'GRN-016',
    date: '14 Nov 2024',
    sharedBy: 'Nicole B.',
    category: 'Emotional abuse',
    dslNotified: true,
    dslTime: '14 Nov · 3:45pm',
    followUp: 'Referred to social services',
    nextReview: '21 Nov 2024',
    closed: false,
  },
  {
    id: 2,
    code: 'GRN-012',
    date: '28 Oct 2024',
    sharedBy: 'Nicole B.',
    category: 'Self-harm risk',
    dslNotified: true,
    dslTime: '28 Oct · 2:00pm',
    followUp: 'Parental meeting arranged. CAMHS referral made.',
    nextReview: null,
    closed: true,
  },
]

export default function SchoolSafeguarding() {
  return (
    <div>
      <h1 className="page-title">Safeguarding</h1>
      <p className="page-subtitle">Disclosures shared with the DSL · confidential clinical record</p>

      <div className="safety-banner mt-4 mb-6">
        <strong>This record is confidential.</strong> Disclosures shared by the counsellor must be handled according to your school's safeguarding policy. Do not share outside your designated safeguarding team.
      </div>

      {DISCLOSURES.length === 0 && (
        <div className="card">
          <p className="text-sm" style={{ color: '#6a655f' }}>No disclosures have been shared with your school yet.</p>
        </div>
      )}

      <div className="space-y-4">
        {DISCLOSURES.map(d => (
          <div key={d.id} className="card" style={d.closed ? { opacity: 0.75 } : {}}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono font-bold text-sm" style={{ color: '#2d3d26' }}>{d.code}</span>
                  <span className="badge-red">{d.category}</span>
                  {d.closed && <span className="badge-outline">Closed</span>}
                </div>
                <div className="text-xs" style={{ color: '#6a655f' }}>
                  Shared by {d.sharedBy} on {d.date}
                </div>
              </div>
              {!d.closed && (
                <span className="badge-amber">Open</span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>DSL notified</div>
                <div className="p-3 rounded-xl text-xs space-y-1" style={{ background: '#eef4e8' }}>
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#3a7d44' }}>✓</span>
                    <span style={{ color: '#3a3a3a' }}>DSL informed verbally</span>
                  </div>
                  <div style={{ color: '#6a655f' }}>{d.dslTime}</div>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Follow-up action</div>
                <div className="p-3 rounded-xl text-xs" style={{ background: '#faf6f0', border: '1px solid #e8e3dd' }}>
                  <p style={{ color: '#3a3a3a' }}>{d.followUp}</p>
                  {d.nextReview && (
                    <p className="mt-1" style={{ color: '#6a655f' }}>Next review: {d.nextReview}</p>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs mt-4" style={{ color: '#6a655f' }}>
              The counsellor's session notes and exact disclosure text are not visible here. The counsellor holds those records.
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
