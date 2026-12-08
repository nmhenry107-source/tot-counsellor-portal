const DISCLOSURES = [
  {
    id: 1,
    code: 'GRN-016',
    school: 'Greenwood Primary',
    counsellor: 'Nicole B.',
    date: '14 Nov 2024',
    category: 'Emotional abuse',
    dslNotified: true,
    followUp: 'Referred to social services',
    nextReview: '21 Nov 2024',
    closed: false,
    urgent: true,
  },
  {
    id: 2,
    code: 'GRN-012',
    school: 'Greenwood Primary',
    counsellor: 'Nicole B.',
    date: '28 Oct 2024',
    category: 'Self-harm risk',
    dslNotified: true,
    followUp: 'Parental meeting arranged. CAMHS referral made.',
    nextReview: null,
    closed: true,
    urgent: false,
  },
  {
    id: 3,
    code: 'STM-007',
    school: 'St Mary\'s C of E',
    counsellor: 'Nicole B.',
    date: '1 Oct 2024',
    category: 'Neglect',
    dslNotified: true,
    followUp: 'Early help assessment opened.',
    nextReview: null,
    closed: true,
    urgent: false,
  },
]

export default function AdminDisclosures() {
  return (
    <div>
      <h1 className="page-title">Disclosures</h1>
      <p className="page-subtitle">All safeguarding disclosures across all schools · confidential</p>

      <div className="safety-banner mt-4 mb-6">
        <strong>Restricted record.</strong> This page contains clinical safeguarding information. Access is limited to authorised Tea of Therapy administrators only.
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
              {['Code', 'School', 'Counsellor', 'Date', 'Category', 'DSL notified', 'Follow-up', 'Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DISCLOSURES.map((d, i) => (
              <tr
                key={d.id}
                style={{ borderBottom: i < DISCLOSURES.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                className="hover:bg-tot-mist transition-colors"
              >
                <td className="px-4 py-3">
                  <span className="font-mono font-bold text-sm" style={{ color: '#2d3d26' }}>{d.code}</span>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{d.school}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{d.counsellor}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{d.date}</td>
                <td className="px-4 py-3">
                  <span className="badge-red">{d.category}</span>
                </td>
                <td className="px-4 py-3 text-xs">
                  <span style={{ color: d.dslNotified ? '#3a7d44' : '#c0392b', fontWeight: 600 }}>
                    {d.dslNotified ? '✓ Yes' : '✗ No'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a', maxWidth: 200 }}>{d.followUp}</td>
                <td className="px-4 py-3">
                  <span className={d.closed ? 'badge-outline' : 'badge-amber'}>
                    {d.closed ? 'Closed' : 'Open'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
