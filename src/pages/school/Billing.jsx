import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import { Download, CheckCircle, Clock, FileText, AlertCircle } from 'lucide-react'
import { MOCK_INVOICES, SUPERVISION_RATES } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

const TYPE_LABELS = {
  credit_pack:        { label: 'Credit Pack',        color: 'bg-tot-mist text-tot-mid' },
  top_up:             { label: 'Top-Up',              color: 'bg-blue-50 text-blue-600' },
  supervision_autumn: { label: 'Supervision — Autumn', color: 'bg-amber-50 text-amber-700' },
  supervision_spring: { label: 'Supervision — Spring', color: 'bg-amber-50 text-amber-700' },
  supervision_summer: { label: 'Supervision — Summer', color: 'bg-amber-50 text-amber-700' },
}

export default function SchoolBilling() {
  const { user } = useAuth()
  const schoolId = user?.school_id || 'school-1'
  const invoices = MOCK_INVOICES.filter(i => i.school_id === schoolId)

  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0)
  const totalOutstanding = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amount, 0)
  const creditInvoices = invoices.filter(i => i.type === 'credit_pack' || i.type === 'top_up')
  const supervisionInvoices = invoices.filter(i => i.type.startsWith('supervision'))

  return (
    <Layout title="Billing & Invoices" subtitle="Credit pack invoices and termly supervision charges">
      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Total Invoiced</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">£{invoices.reduce((s, i) => s + i.amount, 0).toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-0.5">Academic year 2024–25</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Paid</p>
          <p className="text-2xl font-bold text-tot-green mt-1">£{totalPaid.toLocaleString()}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Outstanding</p>
          <p className={`text-2xl font-bold mt-1 ${totalOutstanding > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
            £{totalOutstanding.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Outstanding alert */}
      {totalOutstanding > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700">
            You have <strong>£{totalOutstanding.toLocaleString()}</strong> in outstanding invoices. Please contact your TOT account manager to arrange payment.
          </p>
        </div>
      )}

      {/* Credit invoices */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Credit Pack & Top-Up Invoices</h3>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Due</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {creditInvoices.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-6 text-center text-gray-400 text-sm">No credit invoices yet.</td></tr>
              ) : creditInvoices.map(inv => (
                <InvoiceRow key={inv.id} inv={inv} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supervision invoices */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Supervision Invoices</h3>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Invoiced termly · £70/counsellor/month × 11 months</span>
        </div>
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Term</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Counsellors</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Due</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {supervisionInvoices.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-6 text-center text-gray-400 text-sm">No supervision invoices yet.</td></tr>
              ) : supervisionInvoices.map(inv => (
                <InvoiceRow key={inv.id} inv={inv} showCounsellors />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supervision explainer */}
      <div className="card p-5 bg-tot-mist border-tot-light">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">About Supervision Charges</h3>
        <p className="text-xs text-gray-600 mb-3">
          TOT provides monthly clinical supervision to all counsellors assigned to your school. This is charged termly at <strong>£70 per counsellor per month</strong> (11 months, August excluded).
        </p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { term: 'Autumn', period: 'Sep – Dec', rate: '£280', months: '4 months' },
            { term: 'Spring', period: 'Jan – Apr', rate: '£280', months: '4 months' },
            { term: 'Summer', period: 'May – Jul', rate: '£210', months: '3 months' },
          ].map(t => (
            <div key={t.term} className="bg-white/70 rounded-lg p-3 text-center">
              <p className="text-sm font-semibold text-gray-800">{t.term}</p>
              <p className="text-xs text-gray-500">{t.period}</p>
              <p className="text-tot-orange font-bold mt-1">{t.rate}</p>
              <p className="text-xs text-gray-400">{t.months} · per counsellor</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

function InvoiceRow({ inv, showCounsellors = false }) {
  const typeInfo = TYPE_LABELS[inv.type] || { label: inv.type, color: 'bg-gray-100 text-gray-600' }
  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      <td className="px-5 py-3.5 font-medium text-gray-800">{inv.description}</td>
      {showCounsellors ? (
        <td className="px-5 py-3.5 text-gray-500">{inv.term}</td>
      ) : (
        <td className="px-5 py-3.5">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeInfo.color}`}>{typeInfo.label}</span>
        </td>
      )}
      {showCounsellors && (
        <td className="px-5 py-3.5 text-center text-gray-600">{inv.counsellors_covered}</td>
      )}
      <td className="px-5 py-3.5 text-right font-semibold">£{inv.amount.toLocaleString()}</td>
      <td className="px-5 py-3.5 text-gray-500 text-xs">{inv.due_date}</td>
      <td className="px-5 py-3.5 text-center">
        {inv.status === 'paid'
          ? <span className="badge-green flex items-center gap-1 justify-center"><CheckCircle size={11} /> Paid</span>
          : inv.status === 'sent'
          ? <span className="badge-amber flex items-center gap-1 justify-center"><Clock size={11} /> Outstanding</span>
          : <span className="badge-gray">Draft</span>}
      </td>
      <td className="px-5 py-3.5">
        {inv.status !== 'draft' && (
          <button className="text-xs text-tot-green hover:underline font-medium flex items-center gap-1">
            <Download size={11} /> PDF
          </button>
        )}
      </td>
    </tr>
  )
}
