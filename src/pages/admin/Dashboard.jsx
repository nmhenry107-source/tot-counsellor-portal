import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { getAllChildren } from '../../lib/children'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [schools,     setSchools]     = useState([])
  const [counsellors, setCounsellors] = useState([])
  const [totalChildren, setTotalChildren] = useState(0)

  useEffect(() => {
    if (!supabase) return
    supabase.from('schools').select('*, counsellors(name, email)').order('name')
      .then(({ data }) => {
        setSchools((data || []).map(s => ({
          ...s,
          type:   s.phase || s.school_type,
          package: s.pack_type || '',
          status: s.status ? (s.status.charAt(0).toUpperCase() + s.status.slice(1)) : 'Active',
          counsellorEmail: s.counsellor_email,
        })))
      })
    supabase.from('counsellor_invites').select('id, name').then(({ data }) => setCounsellors(data || []))
    getAllChildren().then(kids => setTotalChildren(kids.filter(c => c.status !== 'closed').length))
  }, [])

  const counsellorForSchool = (s) => {
    const c = s.counsellors?.[0]
    return c?.name || '—'
  }

  const activeSchools = schools.filter(s => s.status === 'Active' || s.status === 'active').length
  const totalSchools  = schools.length

  const kpis = [
    { label: 'Schools on programme', value: totalSchools || '—' },
    { label: 'Active schools',        value: activeSchools || '—' },
    { label: 'Children supported',    value: totalChildren || '—' },
    { label: 'Counsellors',           value: counsellors.length || '—' },
    { label: 'Wellbeing score change',  value: '—', highlight: true },
    { label: 'School attendance change', value: '—', highlight: true },
  ]

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="page-subtitle">All schools · current term</p>
        </div>
        <button className="btn-dark shrink-0">Export KPI data</button>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {kpis.map(k => (
          <div key={k.label} className={`kpi-tile ${k.highlight ? 'highlight' : ''}`}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div className="grid grid-cols-5 gap-5">
        {/* Schools table */}
        <div className="col-span-3 card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b" style={{ borderColor: '#e8e3dd' }}>
            <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Schools
            </h2>
          </div>
          {schools.length === 0 ? (
            <div className="px-5 py-8 text-sm text-center" style={{ color: '#a0998f' }}>
              No schools yet. <button className="underline" style={{ color: '#e8683c' }} onClick={() => navigate('/counsellorportal/admin/schools')}>Add a school →</button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#faf6f0', borderBottom: '1px solid #e8e3dd' }}>
                  {['School', 'Package', 'Counsellor', 'Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schools.map((s, i) => (
                  <tr
                    key={s.id}
                    style={{ borderBottom: i < schools.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                    className="hover:bg-tot-mist transition-colors cursor-pointer"
                    onClick={() => navigate('/counsellorportal/admin/schools')}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.name}</div>
                      <div className="text-xs mt-0.5" style={{ color: '#a0998f' }}>{s.type}</div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6a655f' }}>{s.package}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: '#6a655f' }}>{counsellorForSchool(s)}</td>
                    <td className="px-4 py-3">
                      <span className={s.status === 'Active' ? 'badge-green' : s.status === 'Paused' ? 'badge-red' : 'badge-amber'}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Summary panel */}
        <div className="col-span-2 space-y-4">
          <div className="card">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Quick actions
            </h2>
            <div className="space-y-2">
              {[
                ['Add a new school',       '/counsellorportal/admin/schools'],
                ['Invite a counsellor',    '/counsellorportal/admin/counsellors'],
                ['View recruitment',       '/counsellorportal/admin/recruitment'],
                ['View disclosures',       '/counsellorportal/admin/disclosures'],
              ].map(([label, path]) => (
                <button
                  key={label}
                  onClick={() => navigate(path)}
                  className="w-full text-left text-sm px-4 py-2.5 rounded-xl transition-colors font-medium"
                  style={{ background: '#faf6f0', color: '#2d3d26', border: '1px solid #e8e3dd' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#eef4e8'}
                  onMouseLeave={e => e.currentTarget.style.background = '#faf6f0'}
                >
                  {label} →
                </button>
              ))}
            </div>
          </div>

          {schools.filter(s => !s.counsellor_email && !(s.counsellors?.length)).length > 0 && (
            <div className="card" style={{ border: '1px solid #f0c884' }}>
              <h3 className="text-sm font-semibold mb-2" style={{ color: '#92400e' }}>Needs attention</h3>
              <div className="space-y-1.5">
                {schools.filter(s => !s.counsellor_email && !(s.counsellors?.length)).map(s => (
                  <div key={s.id} className="text-xs" style={{ color: '#78350f' }}>
                    ⚠ {s.name} has no counsellor assigned
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
