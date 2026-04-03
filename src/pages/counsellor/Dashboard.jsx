import React from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import StatCard from '../../components/ui/StatCard'
import { statusBadge, urgencyBadge } from '../../components/ui/Badge'
import { Users, BookOpen, PoundSterling, ArrowRight, AlertCircle } from 'lucide-react'
import {
  MOCK_REFERRALS, MOCK_SESSIONS, MOCK_COUNSELLOR_PAYMENTS, MOCK_COUNSELLORS,
} from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

export default function CounsellorDashboard() {
  const { user } = useAuth()
  const counsellorId = user?.counsellor_id || 'c-1'
  const counsellor = MOCK_COUNSELLORS.find(c => c.id === counsellorId)
  const myReferrals = MOCK_REFERRALS.filter(r => r.counsellor_id === counsellorId)
  const mySessions = MOCK_SESSIONS.filter(s => s.counsellor_id === counsellorId)
  const payment = MOCK_COUNSELLOR_PAYMENTS.find(p => p.counsellor_id === counsellorId && p.month === 11)

  // Sessions reaching review (session 6)
  const atReview = myReferrals.filter(r => r.sessions_completed === 6 && r.status === 'at_review')

  return (
    <Layout
      title={`Welcome, ${counsellor?.name?.split(' ')[0] || 'Counsellor'}`}
      subtitle="Tea of Therapy — Counsellor Portal"
    >
      {/* Review alert */}
      {atReview.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <AlertCircle size={16} className="text-blue-500 flex-shrink-0" />
          <p className="text-sm text-blue-700">
            <strong>{atReview.length} student(s)</strong> have reached session 6 and require a half-term review.
            Please complete the review form before proceeding.
          </p>
          <Link to="/counsellor/students" className="text-blue-700 text-xs font-semibold hover:underline ml-auto whitespace-nowrap">
            Review now →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="My Students" value={myReferrals.filter(r => r.status === 'active' || r.status === 'at_review').length} icon={Users} color="green" />
        <StatCard label="Sessions (Nov)" value={counsellor?.sessions_this_month || 0} sub="of 8–10 recommended" icon={BookOpen} color="blue" />
        <StatCard label="Gross Pay (Nov)" value={`£${payment ? payment.gross_pay.toLocaleString() : '—'}`} icon={PoundSterling} color="purple" />
        <StatCard label="Net Pay (Nov)" value={`£${payment ? payment.net_pay.toLocaleString() : '—'}`} sub="after supervision" icon={PoundSterling} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My students */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">My Active Students</h3>
            <Link to="/counsellor/students" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {myReferrals.filter(r => r.status !== 'closed').map(r => (
              <div key={r.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{r.initials}</span>
                      <span className="text-xs text-gray-400">{r.year_group} · {r.school_name}</span>
                      {urgencyBadge(r.urgency)}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-gray-500 capitalize">{r.presenting_concern.replace('_', ' ')}</p>
                      <div className="flex items-center gap-1.5">
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-tot-light rounded-full"
                            style={{ width: `${(r.sessions_completed / r.sessions_allocated) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{r.sessions_completed}/{r.sessions_allocated}</span>
                      </div>
                    </div>
                  </div>
                  {statusBadge(r.status)}
                </div>
              </div>
            ))}
            {myReferrals.filter(r => r.status !== 'closed').length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No active students assigned.</p>
            )}
          </div>
        </div>

        {/* Recent sessions */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">Recent Sessions</h3>
            <Link to="/counsellor/sessions" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
              All sessions <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {mySessions.slice(-5).reverse().map(s => {
              const referral = myReferrals.find(r => r.id === s.referral_id)
              return (
                <div key={s.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{referral?.initials}</span>
                        <span className="text-xs text-gray-400">Session {s.session_number}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{s.date}</p>
                    </div>
                    <span className="badge-green text-xs">Delivered</span>
                  </div>
                </div>
              )
            })}
            {mySessions.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No sessions logged yet.</p>
            )}
          </div>
          <div className="px-5 py-4 border-t border-gray-50">
            <Link to="/counsellor/sessions" className="btn-primary text-sm w-full flex items-center justify-center gap-2">
              + Log New Session
            </Link>
          </div>
        </div>
      </div>

      {/* Pay preview */}
      {payment && (
        <div className="card p-5 mt-6">
          <h3 className="font-semibold text-gray-800 mb-4">November 2024 — Pay Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Sessions', value: payment.sessions_delivered },
              { label: 'Pay (×£35)', value: `£${payment.gross_pay.toLocaleString()}` },
              { label: 'Net Pay', value: `£${payment.net_pay.toLocaleString()}` },
            ].map(s => (
              <div key={s.label} className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-xl font-bold text-gray-800">{s.value}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-gray-400">£35 per session · supervision & insurance provided by TOT</p>
            <span className={payment.status === 'paid' ? 'badge-green' : 'badge-amber'}>{payment.status}</span>
          </div>
        </div>
      )}
    </Layout>
  )
}
