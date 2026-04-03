import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import StatCard from '../../components/ui/StatCard'
import CreditBar from '../../components/ui/CreditBar'
import { statusBadge, urgencyBadge } from '../../components/ui/Badge'
import {
  CreditCard, Users, FileText, TrendingUp,
  Plus, ArrowRight, Download, Star,
} from 'lucide-react'
import {
  MOCK_SCHOOLS, MOCK_REFERRALS, MOCK_WELLBEING_AUDITS,
  MOCK_MONTHLY_REPORTS, MOCK_REVIEWS,
} from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

export default function SchoolDashboard() {
  const { user } = useAuth()
  const school = MOCK_SCHOOLS.find(s => s.id === user?.school_id) || MOCK_SCHOOLS[0]
  const referrals = MOCK_REFERRALS.filter(r => r.school_id === school.id)
  const activeReferrals = referrals.filter(r => r.status === 'active' || r.status === 'at_review')
  const report = MOCK_MONTHLY_REPORTS.find(r => r.school_id === school.id && r.month === 11)
  const reviews = MOCK_REVIEWS.filter(r =>
    referrals.some(ref => ref.id === r.referral_id) && r.visible_to_school
  )
  const audits = MOCK_WELLBEING_AUDITS.filter(a =>
    referrals.some(r => r.id === a.referral_id)
  )

  // Build before/after pairs
  // Build before/after pairs — handle multi-tool audits
  const auditPairs = []
  audits.filter(a => a.type === 'before').forEach(b => {
    const after = audits.find(a => a.type === 'after' && a.referral_id === b.referral_id) || null
    auditPairs.push({ before: b, after })
  })

  return (
    <Layout
      title={school.name}
      subtitle={`${school.pack_type} pack · Contact: ${school.contact_name}`}
    >
      {/* Credit overview */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className="font-semibold text-gray-800">Credit Balance</h2>
            <p className="text-xs text-gray-500 mt-0.5">Academic year 2024–25 · 1 credit = 1 session (50 mins)</p>
          </div>
          <Link to="/school/topup" className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={15} /> Top Up Credits
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            { label: 'Allocated', value: school.credits_allocated, color: 'text-gray-800' },
            { label: 'Used', value: school.credits_used, color: 'text-tot-green' },
            { label: 'Remaining', value: school.credits_remaining, color: school.credits_remaining < 12 ? 'text-red-500' : 'text-gray-800' },
          ].map(item => (
            <div key={item.label} className="text-center">
              <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
              <p className="text-xs text-gray-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>

        <CreditBar
          allocated={school.credits_allocated}
          used={school.credits_used}
          remaining={school.credits_remaining}
        />

        {school.credits_remaining < 12 && (
          <div className="mt-4 bg-red-50 border border-red-100 rounded-lg px-4 py-3 flex items-center justify-between">
            <p className="text-sm text-red-700 font-medium">⚠ You have fewer than 12 credits remaining. Consider topping up to continue supporting students.</p>
            <Link to="/school/topup" className="text-red-600 hover:text-red-700 text-xs font-semibold ml-4 whitespace-nowrap">
              Top up →
            </Link>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Students" value={activeReferrals.length} icon={Users} color="green" />
        <StatCard label="Credits This Month" value={report?.credits_used || 0} sub="Nov 2024" icon={CreditCard} color="blue" />
        <StatCard label="Pending Referrals" value={referrals.filter(r => r.status === 'pending').length} icon={FileText} color="amber" />
        <StatCard label="Closed Cases" value={referrals.filter(r => r.status === 'closed').length} icon={TrendingUp} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Active referrals */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">Current Students</h3>
            <Link to="/school/referrals" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {referrals.length === 0 ? (
              <p className="px-5 py-8 text-sm text-gray-400 text-center">No referrals yet.</p>
            ) : (
              referrals.slice(0, 4).map(r => (
                <div key={r.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-gray-800">{r.initials}</span>
                      <span className="text-xs text-gray-400">{r.year_group}</span>
                      {urgencyBadge(r.urgency)}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 capitalize">
                      {r.presenting_concern.replace('_', ' ')} ·{' '}
                      {r.sessions_completed}/{r.sessions_allocated} sessions
                    </p>
                  </div>
                  {statusBadge(r.status)}
                </div>
              ))
            )}
          </div>
          <div className="px-5 py-4 border-t border-gray-50">
            <Link to="/school/referrals/new" className="btn-primary text-sm w-full flex items-center justify-center gap-2">
              <Plus size={15} /> New Referral
            </Link>
          </div>
        </div>

        {/* Current themes */}
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">This Month's Themes</h3>
            <p className="text-xs text-gray-500 mt-0.5">Anonymised — from November 2024 report</p>
          </div>
          <div className="px-5 py-4">
            {report?.themes.length ? (
              <div className="flex flex-wrap gap-2 mb-4">
                {report.themes.map(t => (
                  <span key={t} className="badge-green capitalize px-3 py-1.5 text-sm">{t}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No themes recorded yet.</p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-tot-mist rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-tot-green">{report?.students_active || 0}</p>
                <p className="text-xs text-gray-600 mt-0.5">Students Active</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-blue-600">{report?.credits_used || 0}</p>
                <p className="text-xs text-gray-600 mt-0.5">Credits Used</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wellbeing audits */}
      <div className="card mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <div>
            <h3 className="font-semibold text-gray-800">Wellbeing Audit Scores</h3>
            <p className="text-xs text-gray-500 mt-0.5">Before & after comparison — anonymised</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tools</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">SDQ Before</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">SDQ After</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">RCADS Before</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">RCADS After</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {auditPairs.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-6 text-center text-gray-400 text-sm">No audit data yet.</td></tr>
              ) : (
                auditPairs.map(({ before: b, after: a }) => {
                  const sdqImproved = a && b.sdq_score != null && a.sdq_score != null && a.sdq_score < b.sdq_score
                  const rcadsImproved = a && b.rcads_score != null && a.rcads_score != null && a.rcads_score < b.rcads_score
                  return (
                    <tr key={b.id}>
                      <td className="px-5 py-3.5 font-medium">{b.initials}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1 flex-wrap">
                          {b.tools_used?.map(t => <span key={t} className="badge-gray text-xs">{t}</span>)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">{b.sdq_score ?? <span className="text-gray-300">—</span>}</td>
                      <td className="px-5 py-3.5 text-center">
                        {a?.sdq_score != null
                          ? <span className={`font-medium ${sdqImproved ? 'text-tot-green' : 'text-amber-500'}`}>{a.sdq_score} {sdqImproved ? '↓' : '↑'}</span>
                          : <span className="text-gray-300">—</span>}
                      </td>
                      <td className="px-5 py-3.5 text-center">{b.rcads_score ?? <span className="text-gray-300">—</span>}</td>
                      <td className="px-5 py-3.5 text-center">
                        {a?.rcads_score != null
                          ? <span className={`font-medium ${rcadsImproved ? 'text-tot-green' : 'text-amber-500'}`}>{a.rcads_score} {rcadsImproved ? '↓' : '↑'}</span>
                          : <span className="text-gray-300">—</span>}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reviews */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-gray-800">Reviews & Closing Notes</h3>
          <Link to="/school/reports" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
            All reports <ArrowRight size={12} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {reviews.length === 0 ? (
            <p className="px-5 py-6 text-sm text-gray-400 text-center">No reviews available yet.</p>
          ) : (
            reviews.map(r => (
              <div key={r.id} className="px-5 py-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-sm text-gray-800">{r.initials}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${r.type === 'half_term' ? 'bg-blue-50 text-blue-600' : 'bg-tot-mist text-tot-green'}`}>
                    {r.type === 'half_term' ? 'Half-Term Review' : 'Closing Notes'}
                  </span>
                  <span className="text-xs text-gray-400 ml-auto">{r.created_at}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{r.content}</p>
                <button className="mt-3 flex items-center gap-1.5 text-xs text-tot-green hover:underline font-medium">
                  <Download size={12} /> Download PDF
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  )
}
