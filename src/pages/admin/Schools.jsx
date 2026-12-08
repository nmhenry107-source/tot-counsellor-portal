import { useState } from 'react'

const SCHOOLS = [
  {
    id: 1,
    name: 'Greenwood Primary',
    type: 'Primary',
    package: 'Full · 8 children',
    counsellor: 'Nicole B.',
    activeChildren: 5,
    waitingChildren: 2,
    nextSession: 'Tue 10 Dec',
    lastReport: '5 Nov',
    questionnaire: 'SDQ + GBO',
    status: 'Active',
    portalLink: 'https://portal.teaoftherapy.com/teaportal/school/overview',
  },
  {
    id: 2,
    name: 'St Mary\'s C of E',
    type: 'Primary',
    package: 'Half · 4 children',
    counsellor: 'Nicole B.',
    activeChildren: 3,
    waitingChildren: 1,
    nextSession: 'Thu 12 Dec',
    lastReport: '12 Nov',
    questionnaire: 'GBO',
    status: 'Active',
    portalLink: 'https://portal.teaoftherapy.com/teaportal/school/overview',
  },
  {
    id: 3,
    name: 'Riverside Academy',
    type: 'Secondary',
    package: 'Full · 8 children',
    counsellor: 'TBC',
    activeChildren: 0,
    waitingChildren: 0,
    nextSession: '—',
    lastReport: '—',
    questionnaire: 'YP-CORE + GBO',
    status: 'Onboarding',
    portalLink: null,
  },
]

export default function AdminSchools() {
  const [copied, setCopied] = useState(null)

  const copyLink = (id, link) => {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Schools</h1>
          <p className="page-subtitle">All active and onboarding schools</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl">+ Add school</button>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
              {['School', 'Package', 'Counsellor', 'Children', 'Next session', 'Questionnaire', 'Status', 'Portal link'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCHOOLS.map((s, i) => (
              <tr
                key={s.id}
                style={{ borderBottom: i < SCHOOLS.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                className="hover:bg-tot-mist transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{s.type}</div>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.package}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.counsellor}</td>
                <td className="px-4 py-3 text-xs">
                  <span style={{ color: '#3a3a3a' }}>{s.activeChildren} active</span>
                  {s.waitingChildren > 0 && (
                    <span className="ml-1" style={{ color: '#e8683c' }}>· {s.waitingChildren} waiting</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.nextSession}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.questionnaire}</td>
                <td className="px-4 py-3">
                  <span className={s.status === 'Active' ? 'badge-green' : 'badge-amber'}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {s.portalLink ? (
                    <button
                      onClick={() => copyLink(s.id, s.portalLink)}
                      className="text-xs font-medium transition-colors"
                      style={{ color: copied === s.id ? '#3a7d44' : '#e8683c' }}
                    >
                      {copied === s.id ? 'Copied!' : 'Copy link'}
                    </button>
                  ) : (
                    <span className="text-xs" style={{ color: '#6a655f' }}>Not yet set up</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
