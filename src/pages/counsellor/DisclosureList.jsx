import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'

const INITIAL_DISCLOSURES = [
  { id: 1, code: 'GRN-017', date: 'Thu 7 Jan',  category: 'Emotional', status: 'Follow-up', schoolId: 'school-1' },
  { id: 2, code: 'GRN-009', date: 'Mon 2 Nov',  category: 'Physical',  status: 'Closed',    schoolId: 'school-1' },
  { id: 3, code: 'STM-007', date: 'Fri 15 Nov', category: 'Neglect',   status: 'Open',      schoolId: 'school-2' },
]

const STATUS_STYLES = {
  'Open':      { bg: '#fee2e2', text: '#991b1b' },
  'Follow-up': { bg: '#fef3c7', text: '#78350f' },
  'Closed':    { bg: '#eef4e8', text: '#2d3d26' },
}

const STATUSES = ['Open', 'Follow-up', 'Closed']

export default function DisclosureList() {
  const navigate = useNavigate()
  const { selectedSchoolId } = useCounsellorSchool()
  const [disclosures, setDisclosures] = useState(INITIAL_DISCLOSURES)
  const [openMenu, setOpenMenu] = useState(null)

  const filtered = disclosures.filter(d => d.schoolId === selectedSchoolId)

  const changeStatus = (id, newStatus) => {
    setDisclosures(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d))
    setOpenMenu(null)
  }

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
        {filtered.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: '#a0998f' }}>
            No disclosures recorded yet for this school.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map(d => {
              const sc = STATUS_STYLES[d.status] || STATUS_STYLES['Open']
              const isOpen = openMenu === d.id
              return (
                <div
                  key={d.id}
                  className="flex items-center gap-4 rounded-xl px-5 py-4"
                  style={{ background: d.status === 'Open' ? '#fef2f2' : '#faf6f0' }}
                >
                  {/* Info — click to open record */}
                  <button
                    className="flex-1 text-left"
                    onClick={() => navigate('/teaportal/counsellor/disclosure')}
                  >
                    <div className="text-sm font-semibold" style={{ color: d.status === 'Open' ? '#c0392b' : '#2d3d26' }}>
                      {d.code}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>
                      {d.date} · {d.category}
                    </div>
                  </button>

                  {/* Status badge + change menu */}
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenu(isOpen ? null : d.id)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-all"
                      style={{ background: sc.bg, color: sc.text }}
                    >
                      {d.status}
                      <span style={{ opacity: 0.6 }}>▾</span>
                    </button>

                    {isOpen && (
                      <div
                        className="absolute right-0 top-9 z-10 rounded-xl shadow-lg overflow-hidden"
                        style={{ background: '#fff', border: '1px solid #e8e3dd', minWidth: 130 }}
                      >
                        {STATUSES.map(s => (
                          <button
                            key={s}
                            onClick={() => changeStatus(d.id, s)}
                            className="w-full text-left px-4 py-2 text-xs font-medium hover:bg-tot-mist transition-colors"
                            style={{ color: d.status === s ? '#2d3d26' : '#6a655f', fontWeight: d.status === s ? 700 : 500 }}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
