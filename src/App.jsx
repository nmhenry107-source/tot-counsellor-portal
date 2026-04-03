import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// Auth
import Login from './pages/auth/Login'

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

// Counsellor
import CounsellorDashboard from './pages/counsellor/Dashboard'
import CounsellorStudents from './pages/counsellor/Students'
import CounsellorSessions from './pages/counsellor/Sessions'
import CounsellorPayments from './pages/counsellor/Payments'

function ProtectedRoute({ children, allowedRoles }) {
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
    // Redirect to appropriate portal
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    if (user.role === 'school') return <Navigate to="/school" replace />
    if (user.role === 'counsellor') return <Navigate to="/counsellor" replace />
  }
  return children
}

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role === 'school') return <Navigate to="/school" replace />
  if (user.role === 'counsellor') return <Navigate to="/counsellor" replace />
  return <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RootRedirect />} />

      {/* School routes */}
      <Route path="/school" element={
        <ProtectedRoute allowedRoles={['school']}>
          <SchoolDashboard />
        </ProtectedRoute>
      } />
      <Route path="/school/referrals" element={
        <ProtectedRoute allowedRoles={['school']}>
          <SchoolReferrals />
        </ProtectedRoute>
      } />
      <Route path="/school/referrals/new" element={
        <ProtectedRoute allowedRoles={['school']}>
          <NewReferral />
        </ProtectedRoute>
      } />
      <Route path="/school/reports" element={
        <ProtectedRoute allowedRoles={['school']}>
          <SchoolReports />
        </ProtectedRoute>
      } />
      <Route path="/school/billing" element={
        <ProtectedRoute allowedRoles={['school']}>
          <SchoolBilling />
        </ProtectedRoute>
      } />
      <Route path="/school/topup" element={
        <ProtectedRoute allowedRoles={['school']}>
          <TopUp />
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

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
