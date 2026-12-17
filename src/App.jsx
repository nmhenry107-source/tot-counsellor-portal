import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import { CounsellorProvider } from './contexts/CounsellorContext'
import Layout from './components/layout/Layout'

// Auth
import Login              from './pages/auth/Login'
import MFAChallenge       from './pages/auth/MFAChallenge'
import MFASetup           from './pages/auth/MFASetup'
import StudentEvaluation  from './pages/StudentEvaluation'

// Counsellor
import Caseload             from './pages/counsellor/Caseload'
import ChildProfile         from './pages/counsellor/ChildProfile'
import Session              from './pages/counsellor/Session'
import DisclosureList       from './pages/counsellor/DisclosureList'
import Disclosure           from './pages/counsellor/Disclosure'
import Assessments          from './pages/counsellor/Assessments'
import AssessmentForm       from './pages/counsellor/AssessmentForm'
import AssessmentResults    from './pages/counsellor/AssessmentResults'
import Supervision          from './pages/counsellor/Supervision'
import Evaluations          from './pages/counsellor/Evaluations'

// Admin
import AdminDashboard   from './pages/admin/Dashboard'
import Recruitment      from './pages/admin/Recruitment'
import AdminSchools     from './pages/admin/Schools'
import AdminCounsellors  from './pages/admin/Counsellors'
import AdminDisclosures  from './pages/admin/Disclosures'
import AdminReports      from './pages/admin/Reports'
import ExportData        from './pages/admin/ExportData'
import ChildFeedback     from './pages/admin/ChildFeedback'
import AdminSupervision  from './pages/admin/Supervision'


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
    return <Navigate to="/counsellorportal/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/counsellorportal/admin/overview" replace />
    return <Navigate to="/counsellorportal/counsellor/caseload" replace />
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
  if (!user) return <Navigate to="/counsellorportal/login" replace />
  if (user.role === 'admin') return <Navigate to="/counsellorportal/admin/overview" replace />
  return <Navigate to="/counsellorportal/counsellor/caseload" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/teaportal" replace />} />
      <Route path="/teaportal" element={<PortalRoot />} />
      <Route path="/counsellorportal/" element={<PortalRoot />} />

      {/* Auth */}
      <Route path="/counsellorportal/login"              element={<Login />} />
      <Route path="/counsellorportal/mfa-challenge"      element={<MFAChallenge />} />
      <Route path="/counsellorportal/mfa-setup"          element={<MFASetup />} />
      <Route path="/counsellorportal/student-evaluation" element={<StudentEvaluation />} />

      {/* Counsellor */}
      <Route path="/counsellorportal/counsellor/*" element={
        <ProtectedRoute roles={['counsellor', 'admin']}>
          <CounsellorProvider>
          <Layout>
            <Routes>
              <Route path="caseload"                  element={<Caseload />} />
              <Route path="caseload/:code"            element={<ChildProfile />} />
              <Route path="session/:code"             element={<Session />} />
              <Route path="disclosures"               element={<DisclosureList />} />
              <Route path="disclosure"                element={<Disclosure />} />
              <Route path="assessments"                        element={<Assessments />} />
              <Route path="assessments/:code/questions"       element={<AssessmentForm />} />
              <Route path="assessments/:code/results"         element={<AssessmentResults />} />
              <Route path="supervision"               element={<Supervision />} />
              <Route path="evaluations"               element={<Evaluations />} />
              <Route path="*"                         element={<Navigate to="/counsellorportal/counsellor/caseload" replace />} />
            </Routes>
          </Layout>
          </CounsellorProvider>
        </ProtectedRoute>
      } />

      {/* Admin */}
      <Route path="/counsellorportal/admin/*" element={
        <ProtectedRoute roles={['admin']}>
          <Layout>
            <Routes>
              <Route path="overview"    element={<AdminDashboard />} />
              <Route path="schools"     element={<AdminSchools />} />
              <Route path="counsellors" element={<AdminCounsellors />} />
              <Route path="recruitment" element={<Recruitment />} />
              <Route path="disclosures"  element={<AdminDisclosures />} />
              <Route path="supervision"  element={<AdminSupervision />} />
              <Route path="reports"      element={<AdminReports />} />
              <Route path="export"      element={<ExportData />} />
              <Route path="feedback"    element={<ChildFeedback />} />
              <Route path="*"           element={<Navigate to="/counsellorportal/admin/overview" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

<Route path="*" element={<Navigate to="/teaportal" replace />} />
    </Routes>
  )
}
