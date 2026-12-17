import { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'

const SCHOOL_NAV = [
  { label: 'Caseload',    to: '/counsellorportal/counsellor/caseload' },
  { label: 'Disclosures', to: '/counsellorportal/counsellor/disclosures' },
  { label: 'Assessments', to: '/counsellorportal/counsellor/assessments' },
  { label: 'Evaluations', to: '/counsellorportal/counsellor/evaluations' },
]

const ADMIN_NAV = [
  { label: 'Overview',       to: '/counsellorportal/admin/overview' },
  { label: 'Schools',        to: '/counsellorportal/admin/schools' },
  { label: 'Counsellors',    to: '/counsellorportal/admin/counsellors' },
  { label: 'Recruitment',    to: '/counsellorportal/admin/recruitment' },
  { label: 'Disclosures',    to: '/counsellorportal/admin/disclosures' },
  { label: 'Supervision',    to: '/counsellorportal/admin/supervision' },
  { label: 'Impact reports', to: '/counsellorportal/admin/reports' },
  { label: 'Child feedback', to: '/counsellorportal/admin/feedback' },
  { label: 'Export data',    to: '/counsellorportal/admin/export' },
]

const ACTIVE_STYLE  = { background: '#c6d9b5', color: '#2d3d26' }

function ChevronIcon({ open }) {
  return (
    <svg
      width="12" height="12" viewBox="0 0 12 12" fill="none"
      style={{
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 0.2s',
        flexShrink: 0,
      }}
    >
      <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { selectedSchoolId, setSelectedSchoolId, schools } = useCounsellorSchool()

  const isAdmin = user?.role === 'admin'

  const [openSchools, setOpenSchools] = useState(() =>
    Object.fromEntries((schools || []).map(s => [s.id, true]))
  )

  const toggleSchool = (id) =>
    setOpenSchools(prev => ({ ...prev, [id]: !prev[id] }))

  const handleSignOut = async () => {
    await signOut()
    navigate('/counsellorportal/login')
  }

  const displayName = user?.name
    ? user.name.split(' ').map((n, i) => i === 0 ? n : n[0] + '.').join(' ')
    : '—'

  return (
    <aside
      className="flex flex-col shrink-0 h-full overflow-y-auto"
      style={{ width: 210, background: '#2d3d26' }}
    >
      {/* Logo */}
      <div className="p-4 pb-4 shrink-0">
        <div
          className="rounded-2xl overflow-hidden flex items-center justify-center"
          style={{ width: 174, height: 108, background: '#faf6f0' }}
        >
          <img
            src="/counsellorportal/tot-logo-sofa.webp"
            alt="Tea of Therapy"
            style={{ width: 160, height: 100, objectFit: 'contain' }}
            onError={e => { e.target.style.display = 'none' }}
          />
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 pb-2">
        {isAdmin ? (
          <div className="space-y-0.5">
            {ADMIN_NAV.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive ? 'font-semibold' : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`
                }
                style={({ isActive }) => isActive ? ACTIVE_STYLE : {}}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {schools.length === 0 && (
              <p className="px-4 py-3 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                No school assigned yet
              </p>
            )}

            {schools.map(school => {
              const isOpen = openSchools[school.id] !== false
              return (
                <div key={school.id}>
                  {/* School section header */}
                  <button
                    onClick={() => toggleSchool(school.id)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all hover:bg-white/10"
                  >
                    <span
                      className="text-xs font-bold uppercase tracking-wider truncate"
                      style={{ color: 'rgba(255,255,255,0.55)' }}
                    >
                      {school.name}
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.4)' }}>
                      <ChevronIcon open={isOpen} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="ml-2 mt-0.5 mb-1 space-y-0.5">
                      {SCHOOL_NAV.map(item => {
                        const isActiveHere =
                          location.pathname === item.to && selectedSchoolId === school.id
                        return (
                          <button
                            key={item.to + school.id}
                            onClick={() => {
                              setSelectedSchoolId(school.id)
                              navigate(item.to)
                            }}
                            className="w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition-all"
                            style={isActiveHere ? ACTIVE_STYLE : { color: 'rgba(255,255,255,0.75)' }}
                            onMouseEnter={e => {
                              if (!isActiveHere) {
                                e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
                                e.currentTarget.style.color = 'white'
                              }
                            }}
                            onMouseLeave={e => {
                              if (!isActiveHere) {
                                e.currentTarget.style.background = 'transparent'
                                e.currentTarget.style.color = 'rgba(255,255,255,0.75)'
                              }
                            }}
                          >
                            {item.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}

            {/* Supervision — shared across all schools */}
            {schools.length > 0 && (
              <div className="pt-1 mt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <NavLink
                  to="/counsellorportal/counsellor/supervision"
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive ? 'font-semibold' : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`
                  }
                  style={({ isActive }) => isActive ? ACTIVE_STYLE : {}}
                >
                  Supervision log
                </NavLink>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* User + sign out */}
      <div className="p-4 border-t shrink-0" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="text-sm font-semibold text-white leading-tight">{displayName}</div>
        <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>
          {isAdmin ? 'Admin' : 'Counsellor'}
        </div>
        <button
          onClick={handleSignOut}
          className="mt-3 text-xs font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.45)' }}
          onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.8)'}
          onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.45)'}
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
