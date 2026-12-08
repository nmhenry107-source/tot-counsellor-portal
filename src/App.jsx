import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Layout from './components/layout/Layout'

// Auth
import Login from './pages/auth/Login'

// Counsellor
import CounsellorDashboard  from './pages/counsellor/Dashboard'
import Caseload             from './pages/counsellor/Caseload'
import ChildProfile         from './pages/counsellor/ChildProfile'
import Session              from './pages/counsellor/Session'
import DisclosureList       from './pages/counsellor/DisclosureList'
import Disclosure           from './pages/counsellor/Disclosure'
import Assessments          from './pages/counsellor/Assessments'
import AssessmentResults    from './pages/counsellor/AssessmentResults'
import Supervision          from './pages/counsellor/Supervision'

// Admin
import AdminDashboard   from './pages/admin/Dashboard'
import Recruitment      from './pages/admin/Recruitment'
import AdminSchools     from './pages/admin/Schools'
import AdminCounsellors from './pages/admin/Counsellors'
import AdminDisclosures from './pages/admin/Disclosures'
import AdminReports     from './pages/admin/Reports'
import ExportData       from './pages/admin/ExportData'

// School
import SchoolOverview     from './pages/school/Overview'
import SchoolReferrals    from './pages/school/Referrals'
import SchoolSafeguarding from './pages/school/Safeguarding'
import SchoolReports      from './pages/school/Reports'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf6f0' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/teaportal/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/teaportal/admin/overview" replace />
    if (user.role === 'school') return <Navigate to="/teaportal/school/overview" replace />
    return <Navigate to="/teaportal/counsellor/today" replace />
  }

  return children
}

function PortalRoot() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf6f0' }}>
        <div className="spinner" />
      </div>
    )
  }
  if (!user) return <Navigate to="/teaportal/login" replace />
  if (user.role === 'admin')  return <Navigate to="/teaportal/admin/overview" replace />
  if (user.role === 'school') return <Navigate to="/teaportal/school/overview" replace />
  return <Navigate to="/teaportal/counsellor/today" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/teaportal" replace />} />
      <Route path="/teaportal" element={<PortalRoot />} />
      <Route path="/teaportal/" element={<PortalRoot />} />

      {/* Auth */}
      <Route path="/teaportal/login" element={<Login />} />

      {/* Counsellor */}
      <Route path="/teaportal/counsellor/*" element={
        <ProtectedRoute roles={['counsellor', 'admin']}>
          <Layout>
            <Routes>
              <Route path="today"                     element={<CounsellorDashboard />} />
              <Route path="caseload"                  element={<Caseload />} />
              <Route path="caseload/:code"            element={<ChildProfile />} />
              <Route path="session/:code"             element={<Session />} />
              <Route path="disclosures"               element={<DisclosureList />} />
              <Route path="disclosure"                element={<Disclosure />} />
              <Route path="assessments"               element={<Assessments />} />
              <Route path="assessments/:code/results" element={<AssessmentResults />} />
              <Route path="supervision"               element={<Supervision />} />
              <Route path="*"                         element={<Navigate to="/teaportal/counsellor/today" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Admin */}
      <Route path="/teaportal/admin/*" element={
        <ProtectedRoute roles={['admin']}>
          <Layout>
            <Routes>
              <Route path="overview"    element={<AdminDashboard />} />
              <Route path="schools"     element={<AdminSchools />} />
              <Route path="counsellors" element={<AdminCounsellors />} />
              <Route path="recruitment" element={<Recruitment />} />
              <Route path="disclosures" element={<AdminDisclosures />} />
              <Route path="reports"     element={<AdminReports />} />
              <Route path="export"      element={<ExportData />} />
              <Route path="*"           element={<Navigate to="/teaportal/admin/overview" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* School */}
      <Route path="/teaportal/school/*" element={
        <ProtectedRoute roles={['school', 'admin']}>
          <Layout>
            <Routes>
              <Route path="overview"      element={<SchoolOverview />} />
              <Route path="referrals"    element={<SchoolReferrals />} />
              <Route path="safeguarding" element={<SchoolSafeguarding />} />
              <Route path="reports"      element={<SchoolReports />} />
              <Route path="*"            element={<Navigate to="/teaportal/school/overview" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/teaportal" replace />} />
    </Routes>
  )
}
