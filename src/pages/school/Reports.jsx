import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import { Download, FileText, BarChart2, Calendar } from 'lucide-react'
import { MOCK_MONTHLY_REPORTS, MOCK_REVIEWS, MOCK_REFERRALS, MOCK_WELLBEING_AUDITS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

const MONTHS = [
  '', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function SchoolReports() {
  const { user } = useAuth()
  const schoolId = user?.school_id || 'school-1'
  const reports = MOCK_MONTHLY_REPORTS.filter(r => r.school_id === schoolId)
  const referrals = MOCK_REFERRALS.filter(r => r.school_id === schoolId)
  const audits = MOCK_WELLBEING_AUDITS.filter(a => referrals.some(r => r.id === a.referral_id))
  const reviews = MOCK_REVIEWS.filter(r =>
    referrals.some(ref => ref.id === r.referral_id) && r.visible_to_school
  )
  const [activeReport, setActiveReport] = useState(reports[0] || null)

  // Wellbeing improvement stats — SDQ + RCADS (lower = better for both)
  const beforeAfterPairs = []
  audits.filter(a => a.type === 'before').forEach(b => {
    const after = audits.find(a => a.type === 'after' && a.referral_id === b.referral_id) || null
    beforeAfterPairs.push({ b, after })
  })

  // Avg improvement uses SDQ where available, falls back to RCADS
  const scoredPairs = beforeAfterPairs.filter(({ b, after }) =>
    after && (
      (b.sdq_score != null && after.sdq_score != null) ||
      (b.rcads_score != null && after.rcads_score != null)
    )
  )
  const avgImprovement = scoredPairs.length > 0
    ? scoredPairs.reduce((sum, { b, after }) => {
        const imp = b.sdq_score != null && after.sdq_score != null
          ? b.sdq_score - after.sdq_score
          : b.rcads_score - after.rcads_score
        return sum + imp
      }, 0) / scoredPairs.length
    : null

  return (
    <Layout title="Reports" subtitle="Monthly summaries, reviews & wellbeing data">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report list */}
        <div className="lg:col-span-1">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Monthly Reports</h3>
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className="card p-5 text-sm text-gray-400 text-center">No reports generated yet.</div>
            ) : (
              reports.map(r => (
                <button
                  key={r.id}
                  onClick={() => setActiveReport(r)}
                  className={`w-full card p-4 text-left hover:border-tot-sage transition-all ${
                    activeReport?.id === r.id ? 'border-tot-green ring-1 ring-tot-green' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-tot-mist rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar size={16} className="text-tot-green" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{MONTHS[r.month]} {r.year}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{r.credits_used} credits · {r.students_active} students</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Reviews */}
          <h3 className="text-sm font-semibold text-gray-700 mt-6 mb-3">Reviews & Closing Notes</h3>
          <div className="space-y-2">
            {reviews.length === 0 ? (
              <div className="card p-5 text-sm text-gray-400 text-center">No reviews yet.</div>
            ) : (
              reviews.map(r => (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{r.initials}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      r.type === 'half_term' ? 'bg-blue-50 text-blue-600' : 'bg-tot-mist text-tot-green'
                    }`}>
                      {r.type === 'half_term' ? 'Half-Term' : 'Closing'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{r.created_at}</p>
                  <button className="mt-2 flex items-center gap-1 text-xs text-tot-green hover:underline font-medium">
                    <Download size={11} /> Download PDF
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Report detail */}
        <div className="lg:col-span-2">
          {activeReport ? (
            <div className="space-y-5">
              <div className="card p-6">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">{MONTHS[activeReport.month]} {activeReport.year} — Monthly Report</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Generated {activeReport.generated_at}</p>
                  </div>
                  <button className="btn-secondary flex items-center gap-2 text-sm">
                    <Download size={14} /> Download PDF
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-tot-mist rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-tot-green">{activeReport.credits_used}</p>
                    <p className="text-xs text-gray-600 mt-1">Credits Used</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-blue-600">{activeReport.students_active}</p>
                    <p className="text-xs text-gray-600 mt-1">Students Active</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-purple-600">{activeReport.themes.length}</p>
                    <p className="text-xs text-gray-600 mt-1">Presenting Themes</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Presenting Themes This Month</h3>
                  <div className="flex flex-wrap gap-2">
                    {activeReport.themes.map(t => (
                      <span key={t} className="badge-green capitalize px-3 py-1 text-sm">{t}</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Themes are anonymised — no student identifiable information.</p>
                </div>
              </div>

              {/* Wellbeing outcomes */}
              {avgImprovement !== null && (
                <div className="card p-6">
                  <h3 className="font-semibold text-gray-800 mb-4">Wellbeing Outcomes</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-tot-mist rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold text-tot-green">{beforeAfterPairs.length}</p>
                      <p className="text-xs text-gray-600 mt-1">Completed Programmes</p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-4 text-center">
                      <p className="text-3xl font-bold text-green-600">{avgImprovement.toFixed(1)}</p>
                      <p className="text-xs text-gray-600 mt-1">Avg. Score Improvement</p>
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                        <th className="text-left py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tools</th>
                        <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">SDQ Before</th>
                        <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">SDQ After</th>
                        <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">RCADS Before</th>
                        <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">RCADS After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {beforeAfterPairs.map(({ b, after }) => {
                        const sdqImproved = after && b.sdq_score != null && after.sdq_score != null && after.sdq_score < b.sdq_score
                        const rcadsImproved = after && b.rcads_score != null && after.rcads_score != null && after.rcads_score < b.rcads_score
                        return (
                          <tr key={b.id}>
                            <td className="py-2.5 font-medium">{b.initials}</td>
                            <td className="py-2.5 text-gray-500">{b.tools_used?.join(', ')}</td>
                            <td className="py-2.5 text-center">{b.sdq_score ?? <span className="text-gray-300">—</span>}</td>
                            <td className="py-2.5 text-center">
                              {after?.sdq_score != null
                                ? <span className={`font-medium ${sdqImproved ? 'text-tot-green' : 'text-amber-500'}`}>{after.sdq_score} {sdqImproved ? '↓' : '↑'}</span>
                                : <span className="text-gray-300">{after ? '—' : 'Pending'}</span>}
                            </td>
                            <td className="py-2.5 text-center">{b.rcads_score ?? <span className="text-gray-300">—</span>}</td>
                            <td className="py-2.5 text-center">
                              {after?.rcads_score != null
                                ? <span className={`font-medium ${rcadsImproved ? 'text-tot-green' : 'text-amber-500'}`}>{after.rcads_score} {rcadsImproved ? '↓' : '↑'}</span>
                                : <span className="text-gray-300">{after ? '—' : 'Pending'}</span>}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <BarChart2 size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">Select a report to view details</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
