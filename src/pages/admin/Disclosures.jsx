import { useState, useEffect } from 'react'

function getDisclosures() {
  try { return JSON.parse(localStorage.getItem('tot_disclosures') || '[]') } catch { return [] }
}
function getSchools() {
  try { return JSON.parse(localStorage.getItem('tot_schools') || '[]') } catch { return [] }
}

export default function AdminDisclosures() {
  const [disclosures, setDisclosures] = useState([])
  const [schools, setSchools] = useState([])

  useEffect(() => {
    setDisclosures(getDisclosures())
    setSchools(getSchools())
  }, [])

  const schoolName = (id) => schools.find(s => s.id === id)?.name || '—'

  const STATUS_STYLE = {
    open:        { background: '#fee2e2', color: '#991b1b' },
    'follow-up': { background: '#fef3c7', color: '#78350f' },
    closed:      { background: '#eef4e8', color: '#2d3d26' },
  }

  return (
    <div>
      <h1 className="page-title">Disclosures</h1>
      <p className="page-subtitle">All safeguarding disclosures across all schools · confidential</p>

      <div className="safety-banner mt-4 mb-6">
        <strong>Restricted record.</strong> This page contains clinical safeguarding information. Access is limited to authorised Tea of Therapy administrators only.
      </div>

      {disclosures.length === 0 ? (
        <div className="card text-center py-10">
          <p className="text-sm" style={{ color: '#a0998f' }}>No disclosures recorded yet.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
                {['Code', 'School', 'Date', 'Category', 'DSL notified', 'Follow-up', 'Action steps', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...disclosures].reverse().map((d, i) => (
                <tr
                  key={d.id || i}
                  style={{ borderBottom: i < disclosures.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                  className="hover:bg-tot-mist transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-mono font-bold text-sm" style={{ color: '#2d3d26' }}>{d.childCode || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{schoolName(d.schoolId)}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{d.date || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="badge-red">{d.category || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span style={{ color: d.dsl ? '#3a7d44' : '#c0392b', fontWeight: 600 }}>
                      {d.dsl ? `✓ ${d.dsl}` : '✗ Not recorded'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>
                    {d.followUp === 'received' ? 'Feedback received' : d.followUp === 'waiting' ? '⏳ Awaiting' : d.followUp || '—'}
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: '#6a655f', maxWidth: 200 }}>
                    {d.actionSteps || d.action || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={STATUS_STYLE[d.status] || STATUS_STYLE.open}>
                      {d.status === 'follow-up' ? 'Follow-up' : d.status ? d.status.charAt(0).toUpperCase() + d.status.slice(1) : 'Open'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
