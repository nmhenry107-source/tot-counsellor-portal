import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import { Download, RefreshCw, BarChart2 } from 'lucide-react'
import {
  MOCK_MONTHLY_REPORTS, MOCK_SCHOOLS, MOCK_REFERRALS,
  MOCK_WELLBEING_AUDITS,
} from '../../lib/mockData'

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

export default function AdminReports() {
  const [selectedSchool, setSelectedSchool] = useState('school-1')
  const [selectedMonth, setSelectedMonth] = useState(11)
  const [generated, setGenerated] = useState(false)
  const [generating, setGenerating] = useState(false)

  const school = MOCK_SCHOOLS.find(s => s.id === selectedSchool)
  const existingReport = MOCK_MONTHLY_REPORTS.find(
    r => r.school_id === selectedSchool && r.month === selectedMonth
  )
  const [activeReport, setActiveReport] = useState(existingReport || null)

  const referrals = MOCK_REFERRALS.filter(r => r.school_id === selectedSchool)
  const audits = MOCK_WELLBEING_AUDITS.filter(a => referrals.some(r => r.id === a.referral_id))

  const handleGenerate = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 1200))
    const r = existingReport || {
      id: `mr-new-${Date.now()}`,
      school_id: selectedSchool,
      school_name: school?.name,
      month: selectedMonth,
      year: 2024,
      credits_used: referrals.filter(r => r.status !== 'pending').length * 4,
      students_active: referrals.filter(r => r.status === 'active' || r.status === 'at_review').length,
      themes: [...new Set(referrals.map(r => r.presenting_concern.replace('_', ' ')))],
      generated_at: new Date().toISOString().split('T')[0],
    }
    setActiveReport(r)
    setGenerated(true)
    setGenerating(false)
  }

  return (
    <Layout title="Reports" subtitle="Generate and manage school monthly reports">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Generator panel */}
        <div className="lg:col-span-1">
          <div className="card p-5 mb-4">
            <h3 className="font-semibold text-gray-800 mb-4">Generate Report</h3>
            <div className="space-y-3">
              <div>
                <label className="label">School</label>
                <select
                  className="input"
                  value={selectedSchool}
                  onChange={e => { setSelectedSchool(e.target.value); setActiveReport(null); setGenerated(false) }}
                >
                  {MOCK_SCHOOLS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Month</label>
                <select
                  className="input"
                  value={selectedMonth}
                  onChange={e => { setSelectedMonth(Number(e.target.value)); setActiveReport(null); setGenerated(false) }}
                >
                  {[9, 10, 11].map(m => <option key={m} value={m}>{MONTHS[m]} 2024</option>)}
                </select>
              </div>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {generating ? (
                  <><RefreshCw size={14} className="animate-spin" /> Generating…</>
                ) : (
                  <><BarChart2 size={14} /> Generate Report</>
                )}
              </button>
            </div>
          </div>

          {/* Existing reports list */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-800 mb-3 text-sm">All Reports</h3>
            <div className="space-y-2">
              {MOCK_MONTHLY_REPORTS.map(r => (
                <button
                  key={r.id}
                  onClick={() => setActiveReport(r)}
                  className={`w-full text-left p-3 rounded-lg text-xs transition-colors ${
                    activeReport?.id === r.id ? 'bg-tot-mist text-tot-green' : 'bg-gray-50 hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  <p className="font-semibold">{r.school_name}</p>
                  <p className="mt-0.5">{MONTHS[r.month]} {r.year} · {r.credits_used} credits</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Report preview */}
        <div className="lg:col-span-2">
          {activeReport ? (
            <div className="card">
              <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-800">{activeReport.school_name}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">{MONTHS[activeReport.month]} {activeReport.year} Monthly Report</p>
                  {generated && (
                    <span className="badge-green mt-1">Just generated</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary flex items-center gap-2 text-sm">
                    <Download size={14} /> PDF
                  </button>
                  <button className="btn-ghost text-sm">Email to School</button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Credits Used', value: activeReport.credits_used, color: 'bg-tot-mist text-tot-green' },
                    { label: 'Students Active', value: activeReport.students_active, color: 'bg-blue-50 text-blue-600' },
                    { label: 'Themes', value: activeReport.themes.length, color: 'bg-purple-50 text-purple-600' },
                  ].map(s => (
                    <div key={s.label} className={`rounded-xl p-4 text-center ${s.color}`}>
                      <p className="text-3xl font-bold">{s.value}</p>
                      <p className="text-xs mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Themes */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Presenting Themes</h3>
                  <div className="flex flex-wrap gap-2">
                    {activeReport.themes.map(t => (
                      <span key={t} className="badge-green capitalize px-3 py-1 text-sm">{t}</span>
                    ))}
                  </div>
                </div>

                {/* Wellbeing data */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Wellbeing Audit Data</h3>
                  <div className="overflow-hidden rounded-lg border border-gray-100">
                    <table className="w-full text-xs">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left px-3 py-2 font-semibold text-gray-500">Student</th>
                          <th className="text-left px-3 py-2 font-semibold text-gray-500">Tools</th>
                          <th className="text-center px-3 py-2 font-semibold text-gray-500">SDQ Before</th>
                          <th className="text-center px-3 py-2 font-semibold text-gray-500">SDQ After</th>
                          <th className="text-center px-3 py-2 font-semibold text-gray-500">RCADS Before</th>
                          <th className="text-center px-3 py-2 font-semibold text-gray-500">RCADS After</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {audits.filter(a => a.type === 'before').map(b => {
                          const after = audits.find(a => a.type === 'after' && a.referral_id === b.referral_id)
                          const sdqImproved = after && b.sdq_score != null && after.sdq_score != null && after.sdq_score < b.sdq_score
                          const rcadsImproved = after && b.rcads_score != null && after.rcads_score != null && after.rcads_score < b.rcads_score
                          return (
                            <tr key={b.id}>
                              <td className="px-3 py-2.5 font-medium">{b.initials}</td>
                              <td className="px-3 py-2.5 text-gray-500">{b.tools_used?.join(', ')}</td>
                              <td className="px-3 py-2.5 text-center">{b.sdq_score ?? <span className="text-gray-300">—</span>}</td>
                              <td className="px-3 py-2.5 text-center">
                                {after?.sdq_score != null
                                  ? <span className={`font-medium ${sdqImproved ? 'text-tot-green' : 'text-amber-500'}`}>{after.sdq_score} {sdqImproved ? '↓' : '↑'}</span>
                                  : <span className="text-gray-300">{after ? '—' : 'Pending'}</span>}
                              </td>
                              <td className="px-3 py-2.5 text-center">{b.rcads_score ?? <span className="text-gray-300">—</span>}</td>
                              <td className="px-3 py-2.5 text-center">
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
                </div>

                <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500">
                  <p className="font-semibold text-gray-700 mb-1">Report Notes</p>
                  <p>This report is generated from anonymised data. No student identifying information is included.
                  Session notes and full clinical records are held by individual counsellors.
                  Data is retained for 5 years in line with safeguarding requirements.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-16 text-center">
              <BarChart2 size={48} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">Select a school and month, then click Generate Report</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}
