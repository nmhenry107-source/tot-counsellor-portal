import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'

const COUNSELLOR_NAV = [
  { label: 'Today',          to: '/teaportal/counsellor/today' },
  { label: 'My caseload',    to: '/teaportal/counsellor/caseload' },
  { label: 'Disclosures',    to: '/teaportal/counsellor/disclosures' },
  { label: 'Assessments',    to: '/teaportal/counsellor/assessments' },
  { label: 'Supervision log',to: '/teaportal/counsellor/supervision' },
]

const ADMIN_NAV = [
  { label: 'Overview',       to: '/teaportal/admin/overview' },
  { label: 'Schools',        to: '/teaportal/admin/schools' },
  { label: 'Counsellors',    to: '/teaportal/admin/counsellors' },
  { label: 'Recruitment',    to: '/teaportal/admin/recruitment' },
  { label: 'Disclosures',    to: '/teaportal/admin/disclosures' },
  { label: 'Impact reports', to: '/teaportal/admin/reports' },
  { label: 'Export data',    to: '/teaportal/admin/export' },
]

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { selectedSchool, setSelectedSchoolId, schools } = useCounsellorSchool()

  const isAdmin = user?.role === 'admin'
  const nav = isAdmin ? ADMIN_NAV : COUNSELLOR_NAV

  const handleSignOut = async () => {
    await signOut()
    navigate('/teaportal/login')
  }

  const displayName = user?.name
    ? user.name.split(' ').map((n, i) => i === 0 ? n : n[0] + '.').join(' ')
    : '—'

  const roleLabel = isAdmin ? 'Admin' : 'Counsellor'

  return (
    <aside
      className="flex flex-col shrink-0 h-full"
      style={{ width: 210, background: '#2d3d26' }}
    >
      {/* Logo */}
      <div className="p-4 pb-4">
        <div
          className="rounded-2xl overflow-hidden flex items-center justify-center"
          style={{ width: 174, height: 108, background: '#faf6f0' }}
        >
          <img
            src={`${import.meta.env.BASE_URL}tot-logo.png`}
            alt="Tea of Therapy"
            style={{ width: 150, height: 90, objectFit: 'contain' }}
            onError={e => {
              e.target.style.display = 'none'
              e.target.parentNode.innerHTML = '<div style="font-size:11px;color:#2d3d26;font-weight:700;text-align:center;padding:8px;line-height:1.3">Tea of<br/>Therapy</div>'
            }}
          />
        </div>
      </div>

      {/* School switcher — counsellors only, only when multiple schools */}
      {!isAdmin && schools.length > 1 && (
        <div className="px-3 pb-3">
          <div className="text-xs font-semibold mb-1.5 px-1" style={{ color: 'rgba(255,255,255,0.4)' }}>School</div>
          <div className="space-y-1">
            {schools.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedSchoolId(s.id)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all"
                style={selectedSchool?.id === s.id
                  ? { background: '#c6d9b5', color: '#2d3d26' }
                  : { color: 'rgba(255,255,255,0.65)', background: 'transparent' }
                }
              >
                {s.name}
              </button>
            ))}
          </div>
          <div className="mt-2 mx-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5">
        {nav.map(item => {
          // Supervision shows for all schools — mark it specially
          const isSupervision = item.to.includes('supervision')
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'text-tot-forest font-semibold'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`
              }
              style={({ isActive }) =>
                isActive ? { background: '#c6d9b5', color: '#2d3d26' } : {}
              }
            >
              <span>{item.label}</span>
              {isSupervision && !isAdmin && schools.length > 1 && (
                <span className="ml-1.5 text-xs opacity-50">(all schools)</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User + sign out */}
      <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <div className="text-sm font-semibold text-white leading-tight">{displayName}</div>
        <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>{roleLabel}</div>
        {!isAdmin && selectedSchool && schools.length === 1 && (
          <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{selectedSchool.name}</div>
        )}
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
