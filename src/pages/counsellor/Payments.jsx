import React from 'react'
import Layout from '../../components/layout/Layout'
import { PoundSterling, TrendingUp, Calendar, ShieldCheck } from 'lucide-react'
import { MOCK_COUNSELLOR_PAYMENTS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function CounsellorPayments() {
  const { user } = useAuth()
  const counsellorId = user?.counsellor_id || 'c-1'
  const myPayments = MOCK_COUNSELLOR_PAYMENTS
    .filter(p => p.counsellor_id === counsellorId)
    .sort((a, b) => b.month - a.month)

  const totalEarned = myPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.net_pay, 0)
  const totalSessions = myPayments.reduce((s, p) => s + p.sessions_delivered, 0)
  const pending = myPayments.find(p => p.status === 'pending')

  return (
    <Layout title="My Payments" subtitle="Monthly earnings — sessions × £35">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5 flex items-center gap-3">
          <div className="w-10 h-10 bg-tot-mist rounded-xl flex items-center justify-center flex-shrink-0">
            <PoundSterling size={20} className="text-tot-green" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Earned (YTD)</p>
            <p className="text-2xl font-bold text-tot-green">£{totalEarned.toLocaleString()}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <TrendingUp size={20} className="text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Sessions</p>
            <p className="text-2xl font-bold text-blue-600">{totalSessions}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Calendar size={20} className="text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Pending</p>
            <p className="text-2xl font-bold text-amber-600">
              {pending ? `£${pending.net_pay.toLocaleString()}` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* TOT benefits banner */}
      <div className="card p-4 mb-6 bg-tot-mist border-tot-light flex items-start gap-3">
        <ShieldCheck size={18} className="text-tot-green flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-tot-mid">Supervision & Insurance Provided by TOT</p>
          <p className="text-gray-600 text-xs mt-0.5">Your monthly supervision and professional insurance are covered by Tea of Therapy. These are <strong>not deducted</strong> from your pay. Your net pay equals your gross pay.</p>
        </div>
      </div>

      <div className="space-y-4">
        {myPayments.map(p => (
          <div key={p.id} className="card p-5">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-semibold text-gray-800">{MONTHS[p.month]} {p.year}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Monthly pay summary</p>
              </div>
              <span className={p.status === 'paid' ? 'badge-green' : 'badge-amber'}>
                {p.status === 'paid' ? 'Paid' : 'Pending Payment'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-800">{p.sessions_delivered}</p>
                <p className="text-xs font-medium text-gray-500 mt-1">Sessions</p>
                <p className="text-xs text-gray-400">× £35 each</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gray-800">£{p.gross_pay.toLocaleString()}</p>
                <p className="text-xs font-medium text-gray-500 mt-1">Gross Pay</p>
                <p className="text-xs text-gray-400">before tax</p>
              </div>
              <div className="bg-tot-mist rounded-xl p-4 text-center col-span-2 sm:col-span-1">
                <p className="text-2xl font-bold text-tot-green">£{p.net_pay.toLocaleString()}</p>
                <p className="text-xs font-medium text-gray-600 mt-1">Net Pay</p>
                <p className="text-xs text-gray-400">supervision included</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-gray-50 rounded-xl p-5 text-xs text-gray-600">
        <p className="font-semibold text-gray-800 mb-2 text-sm">Pay Information</p>
        <ul className="space-y-1.5">
          <li>• £35.00 per 50-minute session delivered</li>
          <li>• Supervision provided by TOT — not deducted from your pay</li>
          <li>• Professional insurance provided by TOT — included in your contract</li>
          <li>• You are self-employed — please register for self-assessment with HMRC</li>
          <li>• Payments processed at end of each calendar month</li>
        </ul>
      </div>
    </Layout>
  )
}
