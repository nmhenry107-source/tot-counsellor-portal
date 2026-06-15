import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// Auth
import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// School
import SchoolDashboard from './pages/school/Dashboard'
import SchoolReferrals from './pages/school/Referrals'
import NewReferral from './pages/school/NewReferral'
import SchoolReports from './pages/school/Reports'
import SchoolBilling from './pages/school/Billing'
import TopUp from './pages/school/TopUp'

// Admin
import AdminDashboard from './pages/admin/Dashboard'
import AdminSchools from './pages/admin/Schools'
import AdminCounsellors from './pages/admin/Counsellors'
import AdminReferrals from './pages/admin/Referrals'
import AdminPayments from './pages/admin/Payments'
import AdminInvoices from './pages/admin/Invoices'
import AdminReports from './pages/admin/Reports'
import AdminSecurity from './pages/admin/Security'
import AdminEarlyWarnings from './pages/admin/EarlyWarnings'
import AdminIntegrations from './pages/admin/Integrations'

// Counsellor
import CounsellorDashboard from './pages/counsellor/Dashboard'
import CounsellorStudents from './pages/counsellor/Students'
import CounsellorSessions from './pages/counsellor/Sessions'
import CounsellorPayments from './pages/counsellor/Payments'
import CounsellorWEMWBS from './pages/counsellor/WEMWBS'
import CounsellorCore10 from './pages/counsellor/Core10'
import CounsellorEndOfClient from './pages/counsellor/EndOfClientReport'

// Shared
import Profile from './pages/shared/Profile'

// School (additional)
import WaitingRoom from './pages/school/WaitingRoom'
import SchoolSafeguarding from './pages/school/Safeguarding'

// Counsellor (additional)
import CounsellorSafeguarding from './pages/counsellor/Safeguarding'

function ProtectedRoute({ children, allowedRoles, headOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tot-cream">
        <div className="text-center">
          <div className="text-4xl mb-3">🍵</div>
          <p className="text-tot-green font-medium">Loading…</p>
        </div>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    if (user.role === 'school') return <Navigate to="/school/waiting-room" replace />
    if (user.role === 'counsellor') return <Navigate to="/counsellor" replace />
  }
  // Teacher accounts can only access the waiting room
  if (user.role === 'school' && user.sub_role === 'teacher' && headOnly) {
    return <Navigate to="/school/waiting-room" replace />
  }
  return children
}

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  // Teachers go straight to the check-in kiosk
  if (user.role === 'school') {
    return user.sub_role === 'teacher'
      ? <Navigate to="/school/waiting-room" replace />
      : <Navigate to="/school" replace />
  }
  if (user.role === 'counsellor') return <Navigate to="/counsellor" replace />
  return <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<RootRedirect />} />

      {/* School routes — School Contact */}
      <Route path="/school" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <SchoolDashboard />
        </ProtectedRoute>
      } />
      <Route path="/school/referrals" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <SchoolReferrals />
        </ProtectedRoute>
      } />
      <Route path="/school/referrals/new" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <NewReferral />
        </ProtectedRoute>
      } />
      <Route path="/school/reports" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <SchoolReports />
        </ProtectedRoute>
      } />
      <Route path="/school/billing" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <SchoolBilling />
        </ProtectedRoute>
      } />
      <Route path="/school/topup" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <TopUp />
        </ProtectedRoute>
      } />
      <Route path="/school/early-warnings" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <AdminEarlyWarnings schoolView />
        </ProtectedRoute>
      } />
      <Route path="/school/safeguarding" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <SchoolSafeguarding />
        </ProtectedRoute>
      } />
      <Route path="/school/profile" element={
        <ProtectedRoute allowedRoles={['school']} headOnly>
          <Profile />
        </ProtectedRoute>
      } />
      {/* School routes — all school users (including teachers) */}
      <Route path="/school/waiting-room" element={
        <ProtectedRoute allowedRoles={['school']}>
          <WaitingRoom />
        </ProtectedRoute>
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/schools" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminSchools />
        </ProtectedRoute>
      } />
      <Route path="/admin/counsellors" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminCounsellors />
        </ProtectedRoute>
      } />
      <Route path="/admin/referrals" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminReferrals />
        </ProtectedRoute>
      } />
      <Route path="/admin/invoices" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminInvoices />
        </ProtectedRoute>
      } />
      <Route path="/admin/payments" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminPayments />
        </ProtectedRoute>
      } />
      <Route path="/admin/reports" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminReports />
        </ProtectedRoute>
      } />
      <Route path="/admin/security" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminSecurity />
        </ProtectedRoute>
      } />
      <Route path="/admin/early-warnings" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminEarlyWarnings />
        </ProtectedRoute>
      } />
      <Route path="/admin/integrations" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminIntegrations />
        </ProtectedRoute>
      } />

      {/* Counsellor routes */}
      <Route path="/counsellor" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorDashboard />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/students" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorStudents />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/sessions" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorSessions />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/payments" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorPayments />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/wemwbs" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorWEMWBS />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/core10" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorCore10 />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/end-of-client" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorEndOfClient />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/safeguarding" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <CounsellorSafeguarding />
        </ProtectedRoute>
      } />
      <Route path="/counsellor/profile" element={
        <ProtectedRoute allowedRoles={['counsellor']}>
          <Profile />
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
