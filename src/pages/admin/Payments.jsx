import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import { CheckCircle, Download } from 'lucide-react'
import { MOCK_COUNSELLOR_PAYMENTS } from '../../lib/mockData'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function AdminPayments() {
  const [payments, setPayments] = useState(MOCK_COUNSELLOR_PAYMENTS)
  const [month, setMonth] = useState(11)
  const [year] = useState(2024)

  const monthPayments = payments.filter(p => p.month === month && p.year === year)
  const totalNet = monthPayments.reduce((s, p) => s + p.net_pay, 0)
  const pendingCount = monthPayments.filter(p => p.status === 'pending').length

  const markPaid = (id) => setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'paid' } : p))
  const markAllPaid = () => setPayments(prev => prev.map(p =>
    (p.month === month && p.year === year) ? { ...p, status: 'paid' } : p
  ))

  return (
    <Layout title="Counsellor Payments" subtitle="Monthly pay summaries — sessions × £35 = net pay">
      <div className="flex items-center gap-3 mb-6">
        <select className="input w-36" value={month} onChange={e => setMonth(Number(e.target.value))}>
          {[10, 11].map(m => <option key={m} value={m}>{MONTHS[m]} {year}</option>)}
        </select>
        <span className="text-sm text-gray-500">{monthPayments.length} counsellors</span>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Sessions</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {monthPayments.reduce((s, p) => s + p.sessions_delivered, 0)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Payroll</p>
          <p className="text-2xl font-bold text-tot-green mt-1">£{totalNet.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-0.5">sessions × £35 · supervision covered by TOT</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Pending</p>
          <p className="text-2xl font-bold text-amber-500 mt-1">{pendingCount}</p>
        </div>
      </div>

      {pendingCount > 0 && (
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-amber-600 font-medium">{pendingCount} payment(s) awaiting approval</p>
          <div className="flex gap-3">
            <button className="btn-secondary flex items-center gap-2 text-sm">
              <Download size={14} /> Export CSV
            </button>
            <button onClick={markAllPaid} className="btn-primary flex items-center gap-2 text-sm">
              <CheckCircle size={14} /> Mark All Paid
            </button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/50">
            <tr>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Counsellor</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Pay (£35/session)</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {monthPayments.map(p => (
              <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-tot-orange flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {p.counsellor_name.charAt(0)}
                    </div>
                    <span className="font-medium">{p.counsellor_name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-center font-medium">{p.sessions_delivered}</td>
                <td className="px-5 py-4 text-right font-bold text-tot-green">£{p.net_pay.toLocaleString()}</td>
                <td className="px-5 py-4 text-center">
                  <span className={p.status === 'paid' ? 'badge-green' : 'badge-amber'}>{p.status}</span>
                </td>
                <td className="px-5 py-4">
                  {p.status === 'pending'
                    ? <button onClick={() => markPaid(p.id)} className="text-xs text-tot-green font-medium hover:underline">Mark Paid</button>
                    : <CheckCircle size={15} className="text-tot-green mx-auto" />}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-gray-200 bg-gray-50/50">
            <tr>
              <td className="px-5 py-3 font-semibold text-gray-700">Total</td>
              <td className="px-5 py-3 text-center font-semibold">{monthPayments.reduce((s, p) => s + p.sessions_delivered, 0)}</td>
              <td className="px-5 py-3 text-right font-bold text-tot-green text-base">£{totalNet.toLocaleString()}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-4 bg-tot-mist rounded-xl p-4 text-xs text-gray-600">
        <p className="font-semibold text-gray-700 mb-1">Pay Notes</p>
        <p>All counsellors paid £35 per 50-minute session delivered. Supervision and insurance are provided by TOT — these are <strong>not deducted</strong> from counsellor pay. Counsellors are self-employed and responsible for their own HMRC self-assessment.</p>
      </div>
    </Layout>
  )
}
