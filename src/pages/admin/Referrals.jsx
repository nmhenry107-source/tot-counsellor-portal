import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { statusBadge, urgencyBadge } from '../../components/ui/Badge'
import { Search, UserPlus, CheckCircle } from 'lucide-react'
import { MOCK_REFERRALS, MOCK_COUNSELLORS, MOCK_SCHOOLS } from '../../lib/mockData'

export default function AdminReferrals() {
  const [referrals, setReferrals] = useState(MOCK_REFERRALS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [assignCounsellor, setAssignCounsellor] = useState('')
  const [assigned, setAssigned] = useState(false)

  const activeCounsellors = MOCK_COUNSELLORS.filter(c => c.status === 'active')

  const filtered = referrals.filter(r => {
    const matchSearch = r.initials.toLowerCase().includes(search.toLowerCase())
      || r.school_name.toLowerCase().includes(search.toLowerCase())
      || r.presenting_concern.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleAssign = () => {
    if (!assignCounsellor || !selected) return
    const counsellor = activeCounsellors.find(c => c.id === assignCounsellor)
    setReferrals(prev => prev.map(r =>
      r.id === selected.id
        ? { ...r, counsellor_id: counsellor.id, counsellor_name: counsellor.name, status: 'active' }
        : r
    ))
    setAssigned(true)
  }

  return (
    <Layout title="Referrals" subtitle="Review all referrals and assign counsellors">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by student, school, concern…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input sm:w-44"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="at_review">At Review</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Pending callout */}
      {referrals.filter(r => r.status === 'pending').length > 0 && statusFilter !== 'closed' && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <UserPlus size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700 font-medium">
            {referrals.filter(r => r.status === 'pending').length} referral(s) need counsellor assignment
          </p>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">School</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Concern</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Urgency</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Counsellor</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-gray-400">No referrals found.</td></tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-medium">{r.initials}</td>
                    <td className="px-5 py-3.5 text-gray-600 text-xs">{r.school_name}</td>
                    <td className="px-5 py-3.5 text-gray-600 capitalize">{r.presenting_concern.replace('_', ' ')}</td>
                    <td className="px-5 py-3.5">{urgencyBadge(r.urgency)}</td>
                    <td className="px-5 py-3.5">
                      {r.counsellor_name
                        ? <span className="text-sm">{r.counsellor_name}</span>
                        : <span className="text-amber-500 text-xs font-medium">⚠ Unassigned</span>}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{r.sessions_completed}/{r.sessions_allocated}</td>
                    <td className="px-5 py-3.5">{statusBadge(r.status)}</td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => { setSelected(r); setAssignCounsellor(''); setAssigned(false) }}
                        className={`text-xs font-medium hover:underline ${r.status === 'pending' ? 'text-tot-green' : 'text-gray-400'}`}
                      >
                        {r.status === 'pending' ? 'Assign' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign / view modal */}
      <Modal open={!!selected} onClose={() => { setSelected(null); setAssigned(false) }} title={`Referral: ${selected?.initials}`} size="lg">
        {selected && (
          <div className="space-y-5">
            {assigned && (
              <div className="bg-tot-mist rounded-xl px-4 py-3 flex items-center gap-3">
                <CheckCircle size={16} className="text-tot-green" />
                <p className="text-sm text-tot-green font-medium">
                  Counsellor assigned successfully. They have been notified by email.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="label">School</p><p>{selected.school_name}</p></div>
              <div><p className="label">Year Group</p><p>{selected.year_group}</p></div>
              <div><p className="label">Urgency</p>{urgencyBadge(selected.urgency)}</div>
              <div><p className="label">Status</p>{statusBadge(referrals.find(r => r.id === selected.id)?.status || selected.status)}</div>
              <div><p className="label">Sessions Allocated</p><p>{selected.sessions_allocated}</p></div>
              <div><p className="label">Sessions Completed</p><p>{selected.sessions_completed}</p></div>
            </div>

            <div>
              <p className="label">Presenting Concern</p>
              <p className="text-sm capitalize font-medium">{selected.presenting_concern.replace('_', ' ')}</p>
              {selected.presenting_detail && (
                <p className="text-sm text-gray-600 mt-1">{selected.presenting_detail}</p>
              )}
            </div>

            {selected.status === 'pending' && !assigned && (
              <div className="border-t pt-4">
                <p className="label mb-2">Assign Counsellor</p>
                <select
                  className="input mb-3"
                  value={assignCounsellor}
                  onChange={e => setAssignCounsellor(e.target.value)}
                >
                  <option value="">Select an available counsellor…</option>
                  {activeCounsellors.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.tier} · {c.sessions_this_month} sessions this month
                    </option>
                  ))}
                </select>
                <button
                  disabled={!assignCounsellor}
                  onClick={handleAssign}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <UserPlus size={15} /> Assign Counsellor & Notify
                </button>
              </div>
            )}

            {(selected.status !== 'pending' || assigned) && (
              <div className="bg-gray-50 rounded-xl p-4 text-sm">
                <p className="font-medium text-gray-700 mb-1">Assigned Counsellor</p>
                <p className="text-tot-green font-semibold">
                  {referrals.find(r => r.id === selected.id)?.counsellor_name || selected.counsellor_name}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  )
}
