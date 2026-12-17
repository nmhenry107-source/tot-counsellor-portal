import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'
import { getDisclosures, updateDisclosure } from '../../lib/children'

const STATUS_STYLES = {
  'open':      { bg: '#fee2e2', text: '#991b1b', label: 'Open' },
  'follow-up': { bg: '#fef3c7', text: '#78350f', label: 'Follow-up' },
  'closed':    { bg: '#eef4e8', text: '#2d3d26', label: 'Closed' },
}

export default function DisclosureList() {
  const navigate = useNavigate()
  const { selectedSchoolId } = useCounsellorSchool()
  const [disclosures, setDisclosures] = useState([])

  useEffect(() => {
    if (!selectedSchoolId) return
    getDisclosures(selectedSchoolId).then(setDisclosures)
  }, [selectedSchoolId])

  const filtered = [...disclosures].reverse()

  const changeStatus = async (id, newStatus) => {
    await updateDisclosure(id, { status: newStatus })
    setDisclosures(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Disclosures</h1>
          <p className="page-subtitle">All safeguarding records for your caseload</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/counsellorportal/counsellor/disclosure')}>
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
              const sc = STATUS_STYLES[d.status] || STATUS_STYLES['open']
              const isOpen = d.status === 'open'
              return (
                <button
                  key={d._idx}
                  className="w-full flex items-center gap-4 rounded-xl px-5 py-4 text-left transition-all hover:brightness-95"
                  style={{ background: isOpen ? '#fef2f2' : '#faf6f0' }}
                  onClick={() => navigate(`/counsellorportal/counsellor/disclosure?id=${d.id}`)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold" style={{ color: isOpen ? '#991b1b' : '#2d3d26' }}>
                      {d.childCode || 'No child linked'} · {d.category}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>
                      {d.date}{d.time ? ` · ${d.time}` : ''}
                      {d.dsl ? ` · DSL: ${d.dsl}` : ''}
                    </div>
                    {d.words && (
                      <div className="text-xs mt-1 truncate" style={{ color: '#a0998f' }}>
                        "{d.words.slice(0, 80)}{d.words.length > 80 ? '…' : ''}"
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="text-xs font-medium px-3 py-1 rounded-full"
                      style={{ background: sc.bg, color: sc.text }}>
                      {sc.label}
                    </span>
                    {d.followUp === 'waiting' && (
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#fef3c7', color: '#78350f' }}>
                        Awaiting follow-up
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
