import React from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import Layout from '../../components/layout/Layout'
import StatCard from '../../components/ui/StatCard'
import CreditBar from '../../components/ui/CreditBar'
import { urgencyBadge } from '../../components/ui/Badge'
import {
  School, ClipboardList, AlertTriangle,
  PoundSterling, ArrowRight, UserCheck, Download,
} from 'lucide-react'
import {
  MOCK_SCHOOLS, MOCK_REFERRALS, MOCK_COUNSELLORS,
  MOCK_COUNSELLOR_PAYMENTS, MOCK_WELLBEING_AUDITS,
} from '../../lib/mockData'

export default function AdminDashboard() {
  const pending = MOCK_REFERRALS.filter(r => r.status === 'pending')
  const active  = MOCK_REFERRALS.filter(r => r.status === 'active' || r.status === 'at_review')
  const lowCredit = MOCK_SCHOOLS.filter(s => s.credits_remaining < 12)
  const activeMonthPayments = MOCK_COUNSELLOR_PAYMENTS.filter(p => p.month === 11 && p.year === 2024)
  const totalMonthRevenue = activeMonthPayments.reduce((s, p) => s + p.gross_pay, 0)
  const activeCounsellors = MOCK_COUNSELLORS.filter(c => c.status === 'active')

  // ── KPI calculations ──────────────────────────────────────────
  const totalSessions = MOCK_REFERRALS.reduce((s, r) => s + r.sessions_completed, 0)

  const auditPairs = []
  MOCK_WELLBEING_AUDITS.filter(a => a.type === 'before').forEach(b => {
    const after = MOCK_WELLBEING_AUDITS.find(a => a.type === 'after' && a.referral_id === b.referral_id)
    if (after) auditPairs.push({ before: b, after })
  })
  const improvedCount = auditPairs.filter(({ before: b, after: a }) =>
    (b.sdq_score != null && a.sdq_score != null && a.sdq_score < b.sdq_score) ||
    (b.rcads_score != null && a.rcads_score != null && a.rcads_score < b.rcads_score)
  ).length
  const improvementRate = auditPairs.length > 0
    ? Math.round((improvedCount / auditPairs.length) * 100)
    : 0

  const sdqPairs = auditPairs.filter(({ before: b, after: a }) => b.sdq_score != null && a.sdq_score != null)
  const avgSdqImprovement = sdqPairs.length > 0
    ? (sdqPairs.reduce((s, { before: b, after: a }) => s + (b.sdq_score - a.sdq_score), 0) / sdqPairs.length).toFixed(1)
    : null

  // ── Equity indicators ─────────────────────────────────────────
  const total = MOCK_REFERRALS.length
  const camhsWaiting  = MOCK_REFERRALS.filter(r => r.camhs_waiting_list === 'yes').length
  const sendStudents  = MOCK_REFERRALS.filter(r => r.send_status === 'yes').length
  const fsmStudents   = MOCK_REFERRALS.filter(r => r.fsm_eligible === 'yes').length
  const lacStudents   = MOCK_REFERRALS.filter(r => r.lac_status === 'yes').length
  const ealStudents   = MOCK_REFERRALS.filter(r => r.eal === 'yes').length
  const prevCamhs     = MOCK_REFERRALS.filter(r => r.previous_camhs === 'yes').length

  // Ethnicity bar chart data
  const ethnicityMap = MOCK_REFERRALS.reduce((acc, r) => {
    const key = r.ethnicity_label || 'Not stated'
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
  const ethnicityData = Object.entries(ethnicityMap)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }))

  const equityCards = [
    { label: 'SEND',          value: sendStudents, color: '#9fbd84' },
    { label: 'FSM Eligible',  value: fsmStudents,  color: '#f28c52' },
    { label: 'LAC',           value: lacStudents,  color: '#d8b46a' },
    { label: 'EAL',           value: ealStudents,  color: '#87aa6a' },
    { label: 'CAMHS Waiting', value: camhsWaiting, color: '#e8a87c' },
    { label: 'Prev. CAMHS',   value: prevCamhs,    color: '#c6d9b5' },
  ]

  // ── PDF Impact Report ─────────────────────────────────────────
  const exportPDF = async () => {
    const { default: jsPDF } = await import('jspdf')
    const doc = new jsPDF()
    const today = new Date().toLocaleDateString('en-GB')

    // Header band
    doc.setFillColor(159, 189, 132)
    doc.rect(0, 0, 210, 32, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('Tea of Therapy LTD', 15, 14)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    doc.text('Impact Report — Academic Year 2024–25', 15, 24)

    doc.setTextColor(90, 90, 90)
    doc.setFontSize(8)
    doc.text(`Generated: ${today}  |  Confidential — for grant applications and school governors`, 15, 40)

    // ── KPIs ──
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('Key Impact Metrics', 15, 52)

    const kpis = [
      ['Total students supported', total],
      ['Currently active', active.length],
      ['Total sessions delivered', totalSessions],
      ['Improvement rate (audit)', `${improvementRate}%`],
      ['Avg. SDQ improvement', avgSdqImprovement ? `${avgSdqImprovement} pts` : 'N/A'],
      ['Schools served', MOCK_SCHOOLS.filter(s => s.status === 'active').length],
      ['Active counsellors', activeCounsellors.length],
      ['On CAMHS waiting list', camhsWaiting],
    ]
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    kpis.forEach(([label, value], i) => {
      const col = i % 2 === 0 ? 15 : 110
      const row = 62 + Math.floor(i / 2) * 10
      doc.setTextColor(120, 120, 120)
      doc.text(String(label), col, row)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(40, 40, 40)
      doc.text(String(value), col + 65, row)
      doc.setFont('helvetica', 'normal')
    })

    // ── Equity ──
    const eqY = 114
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('Equity & Inclusion', 15, eqY)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const equity = [
      ['SEND students', `${sendStudents}/${total} (${Math.round(sendStudents / total * 100)}%)`],
      ['FSM eligible', `${fsmStudents}/${total} (${Math.round(fsmStudents / total * 100)}%)`],
      ['Looked After Child (LAC)', `${lacStudents}/${total} (${Math.round(lacStudents / total * 100)}%)`],
      ['English as Additional Language', `${ealStudents}/${total} (${Math.round(ealStudents / total * 100)}%)`],
      ['On CAMHS waiting list', `${camhsWaiting}/${total} (${Math.round(camhsWaiting / total * 100)}%)`],
      ['Previous CAMHS referral', `${prevCamhs}/${total} (${Math.round(prevCamhs / total * 100)}%)`],
    ]
    equity.forEach(([label, value], i) => {
      const row = eqY + 10 + i * 8
      doc.setTextColor(120, 120, 120)
      doc.text(label, 15, row)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(40, 40, 40)
      doc.text(value, 110, row)
      doc.setFont('helvetica', 'normal')
    })

    // ── Ethnicity ──
    const ethY = eqY + 70
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.text('Ethnicity Breakdown', 15, ethY)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    ethnicityData.forEach(({ name, count }, i) => {
      doc.setTextColor(120, 120, 120)
      doc.text(name, 15, ethY + 10 + i * 8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(40, 40, 40)
      doc.text(String(count), 160, ethY + 10 + i * 8)
      doc.setFont('helvetica', 'normal')
    })

    // Footer
    doc.setFontSize(8)
    doc.setTextColor(160, 160, 160)
    doc.text('Tea of Therapy LTD  ·  Confidential  ·  Data anonymised in line with GDPR UK', 15, 282)
    doc.text('For grant applications and school governors only — not for public distribution', 15, 288)

    doc.save('TOT-Impact-Report-2024-25.pdf')
  }

  return (
    <Layout title="Admin Dashboard" subtitle="Tea of Therapy LTD — Admin Portal Overview">
      {/* Top stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Schools"     value={MOCK_SCHOOLS.filter(s => s.status === 'active').length} icon={School}      color="green" />
        <StatCard label="Active Counsellors" value={activeCounsellors.length}                               icon={UserCheck}   color="blue" />
        <StatCard label="Pending Referrals"  value={pending.length}                                         icon={ClipboardList} color="amber" />
        <StatCard label="Monthly Payroll"    value={`£${totalMonthRevenue.toLocaleString()}`} sub="Nov 2024 — gross" icon={PoundSterling} color="purple" />
      </div>

      {/* Alerts */}
      {(lowCredit.length > 0 || pending.length > 0) && (
        <div className="space-y-3 mb-6">
          {lowCredit.map(s => (
            <div key={s.id} className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle size={16} className="text-red-500 flex-shrink-0" />
                <span className="text-sm text-red-700">
                  <strong>{s.name}</strong> has only <strong>{s.credits_remaining} credits</strong> remaining. Contact them about renewal.
                </span>
              </div>
              <Link to="/admin/schools" className="text-red-600 text-xs font-semibold hover:underline whitespace-nowrap ml-4">View school →</Link>
            </div>
          ))}
          {pending.length > 0 && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ClipboardList size={16} className="text-amber-600 flex-shrink-0" />
                <span className="text-sm text-amber-700">
                  <strong>{pending.length} referral{pending.length > 1 ? 's' : ''}</strong> awaiting counsellor assignment.
                </span>
              </div>
              <Link to="/admin/referrals" className="text-amber-700 text-xs font-semibold hover:underline whitespace-nowrap ml-4">Assign now →</Link>
            </div>
          )}
        </div>
      )}

      {/* ── KPI Impact Panel ─────────────────────────── */}
      <div className="card mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <div>
            <h3 className="font-semibold text-gray-800">Impact Overview — 2024–25</h3>
            <p className="text-xs text-gray-500 mt-0.5">Auto-calculated from all referrals, sessions & wellbeing audits</p>
          </div>
          <button onClick={exportPDF} className="btn-secondary flex items-center gap-2 text-sm">
            <Download size={14} /> Export Impact Report (PDF)
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-y divide-gray-50">
          {[
            { label: 'Students Supported', value: total,                                               color: 'text-tot-green' },
            { label: 'Active Now',          value: active.length,                                      color: 'text-blue-600'  },
            { label: 'Sessions Delivered',  value: totalSessions,                                      color: 'text-gray-800'  },
            { label: 'Improvement Rate',    value: `${improvementRate}%`,                              color: 'text-tot-green' },
            { label: 'Avg SDQ Improvement', value: avgSdqImprovement ? `${avgSdqImprovement} pts` : '—', color: 'text-tot-green' },
            { label: 'CAMHS Waiting',       value: camhsWaiting,                                       color: 'text-amber-600' },
          ].map(k => (
            <div key={k.label} className="p-4 text-center">
              <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
              <p className="text-xs text-gray-500 mt-1 leading-tight">{k.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Equity & Inclusion Breakdown ─────────────── */}
      <div className="card mb-6">
        <div className="px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-gray-800">Equity & Inclusion Breakdown</h3>
          <p className="text-xs text-gray-500 mt-0.5">Students supported across protected characteristic groups — anonymised</p>
        </div>
        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Equity indicator cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {equityCards.map(c => (
              <div key={c.label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{c.label}</p>
                <p className="text-2xl font-bold mt-1" style={{ color: c.color }}>{c.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{Math.round(c.value / total * 100)}% of students</p>
                <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(c.value / total) * 100}%`, backgroundColor: c.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Ethnicity bar chart */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Ethnicity Distribution</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ethnicityData} layout="vertical" margin={{ left: 0, right: 24, top: 0, bottom: 0 }}>
                <XAxis type="number" tick={{ fontSize: 10 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={140} />
                <Tooltip formatter={v => [v, 'Students']} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {ethnicityData.map((_, i) => (
                    <Cell key={i} fill={i % 2 === 0 ? '#9fbd84' : '#c6d9b5'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── School Performance Panel ──────────────────── */}
      <div className="card mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-gray-800">School Performance</h3>
          <Link to="/admin/schools" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
            Manage <ArrowRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">School</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Utilisation</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Credits Left</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Active</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Pending</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {MOCK_SCHOOLS.filter(s => s.status === 'active').map(s => {
                const utilPct = Math.round((s.credits_used / s.credits_allocated) * 100)
                const refs = MOCK_REFERRALS.filter(r => r.school_id === s.id)
                const activeCount  = refs.filter(r => r.status === 'active' || r.status === 'at_review').length
                const pendingCount = refs.filter(r => r.status === 'pending').length
                return (
                  <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.pack_type}</p>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`font-semibold text-sm ${utilPct >= 80 ? 'text-amber-600' : 'text-gray-700'}`}>{utilPct}%</span>
                      <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden w-16 mx-auto">
                        <div
                          className={`h-full rounded-full ${utilPct >= 80 ? 'bg-amber-400' : 'bg-tot-light'}`}
                          style={{ width: `${utilPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`font-semibold text-sm ${s.credits_remaining < 12 ? 'text-red-500' : 'text-gray-700'}`}>
                        {s.credits_remaining}
                      </span>
                      {s.credits_remaining < 12 && <p className="text-xs text-red-400">Low</p>}
                    </td>
                    <td className="px-5 py-3.5 text-center font-semibold text-gray-700">{activeCount}</td>
                    <td className="px-5 py-3.5 text-center">
                      {pendingCount > 0
                        ? <span className="badge-amber">{pendingCount}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      {utilPct >= 80
                        ? <span className="badge-green">Renewal likely</span>
                        : <span className="text-xs text-gray-400">Monitoring</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pending referrals */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">Pending Referrals</h3>
            <Link to="/admin/referrals" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {pending.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="w-10 h-10 bg-tot-mist rounded-full flex items-center justify-center mx-auto mb-2">
                <ClipboardList size={18} className="text-tot-green" />
              </div>
              <p className="text-sm text-gray-500">All referrals assigned</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {pending.map(r => (
                <div key={r.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{r.initials}</span>
                        <span className="text-xs text-gray-400">{r.year_group}</span>
                        {urgencyBadge(r.urgency)}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{r.school_name} · {r.presenting_concern.replace('_', ' ')}</p>
                    </div>
                    <Link to="/admin/referrals" className="text-xs text-tot-green font-medium hover:underline whitespace-nowrap">Assign</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Counsellors this month */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h3 className="font-semibold text-gray-800">Counsellors This Month</h3>
            <Link to="/admin/counsellors" className="text-tot-green text-xs font-medium hover:underline flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {activeCounsellors.map(c => (
              <div key={c.id} className="px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-tot-orange flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {c.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.sessions_this_month} sessions this month</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-tot-green">£{(c.sessions_this_month * 35).toLocaleString()}</p>
                  <p className="text-xs text-gray-400">net pay</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payroll summary */}
      <div className="card p-5">
        <h3 className="font-semibold text-gray-800 mb-4">November 2024 — Payroll Summary</h3>
        <div className="space-y-3">
          {activeMonthPayments.map(p => (
            <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50">
              <div>
                <p className="text-sm font-medium">{p.counsellor_name}</p>
                <p className="text-xs text-gray-500">{p.sessions_delivered} sessions × £35</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">£{p.net_pay.toLocaleString()}</p>
                <span className={p.status === 'paid' ? 'badge-green' : 'badge-amber'}>{p.status}</span>
              </div>
            </div>
          ))}
          <div className="flex justify-between pt-2">
            <span className="text-sm font-semibold text-gray-700">Total Payroll</span>
            <span className="text-sm font-bold text-tot-green">
              £{activeMonthPayments.reduce((s, p) => s + p.net_pay, 0).toLocaleString()}
            </span>
          </div>
        </div>
        <Link to="/admin/payments" className="btn-secondary w-full text-center text-sm mt-4 block py-2">
          Manage Payments →
        </Link>
      </div>
    </Layout>
  )
}
