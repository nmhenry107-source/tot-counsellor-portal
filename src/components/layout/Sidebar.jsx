import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useSchool } from '../../hooks/useSchool'
import {
  LayoutDashboard, School, Users, ClipboardList, FileText,
  CreditCard, BarChart2, LogOut, UserCheck, BookOpen,
  Shield, AlertTriangle, Plug,
  FileBadge, Monitor, ShieldAlert, UserCircle,
} from 'lucide-react'

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/schools', label: 'Schools', icon: School },
  { to: '/admin/counsellors', label: 'Counsellors', icon: UserCheck },
  { to: '/admin/reports', label: 'Reports', icon: BarChart2 },
  { to: '/admin/invoices', label: 'Invoices', icon: FileText },
  { to: '/admin/integrations', label: 'MIS Integrations', icon: Plug },
  { to: '/admin/security', label: 'Security', icon: Shield },
]

// School Contact — full portal
const schoolHeadLinks = [
  { to: '/school',              label: 'Dashboard',        icon: LayoutDashboard, end: true },
  { to: '/school/referrals',   label: 'Referrals',        icon: ClipboardList },
  { to: '/school/reports',     label: 'Reports',          icon: FileText },
  { to: '/school/early-warnings', label: 'Early Warnings', icon: AlertTriangle },
  { to: '/school/safeguarding', label: 'Safeguarding',    icon: ShieldAlert },
  { to: '/school/billing',     label: 'Billing & Invoices', icon: BarChart2 },
  { to: '/school/topup',       label: 'Top Up Credits',   icon: CreditCard },
  { to: '/school/waiting-room',label: 'Waiting Room',     icon: Monitor },
  { to: '/school/profile',     label: 'My Profile',       icon: UserCircle },
]

// Teacher — check-in kiosk only
const schoolTeacherLinks = [
  { to: '/school/waiting-room', label: 'Waiting Room Check-In', icon: Monitor, end: true },
]

const counsellorLinks = [
  { to: '/counsellor', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/counsellor/students', label: 'My Students', icon: Users },
  { to: '/counsellor/sessions', label: 'Sessions', icon: BookOpen },
  { to: '/counsellor/end-of-client', label: 'End of Client Report', icon: FileBadge },
  { divider: 'Safeguarding' },
  { to: '/counsellor/safeguarding', label: 'Log a Concern', icon: ShieldAlert },
  { divider: 'Account' },
  { to: '/counsellor/profile',  label: 'My Profile',       icon: UserCircle },
]

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { school: schoolData } = useSchool()

  const school  = user?.role === 'school' ? schoolData : null
  const isTrial = school?.is_trial === true

  const links = user?.role === 'admin'
    ? adminLinks
    : user?.role === 'school'
      ? user?.sub_role === 'teacher'
        ? schoolTeacherLinks
        : isTrial
          ? schoolHeadLinks.filter(l => l.to !== '/school/billing' && l.to !== '/school/topup')
          : schoolHeadLinks
      : counsellorLinks

  const roleLabel = user?.role === 'admin' ? 'TOT Admin'
    : user?.role === 'school'
      ? (user?.sub_role === 'teacher' ? `Teacher — ${user?.class_group || 'Class Portal'}` : 'School Portal')
      : 'Counsellor Portal'

  const handleSignOut = () => {
    signOut()
    navigate('/login')
  }

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-100 z-30 flex flex-col
        transition-transform duration-200 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100">
          <img
            src="/logo.png"
            alt="Tea of Therapy"
            className="h-9 w-auto flex-shrink-0"
            onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }}
          />
          <div className="w-9 h-9 bg-tot-mist rounded-xl items-center justify-center text-xl flex-shrink-0 hidden">
            🍵
          </div>
          <div className="min-w-0">
            <p className="font-bold text-tot-charcoal text-sm leading-tight">Tea of Therapy</p>
            <p className="text-xs text-tot-warmgray truncate">{roleLabel}</p>
          </div>
        </div>

        {/* User */}
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-tot-dark flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {user?.name?.charAt(0) || '?'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {links.map((link, i) => link.divider ? (
            <p key={`div-${i}`} className="text-xs font-semibold text-gray-400 uppercase tracking-widest px-3 pt-4 pb-1">
              {link.divider}
            </p>
          ) : (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <link.icon size={17} className="flex-shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleSignOut}
            className="nav-link w-full text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
