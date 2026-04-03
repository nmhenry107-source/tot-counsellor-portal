import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import { statusBadge, urgencyBadge } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { Plus, Search, Filter, ChevronDown, FileText } from 'lucide-react'
import { MOCK_REFERRALS, MOCK_SESSIONS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

export default function SchoolReferrals() {
  const { user } = useAuth()
  const schoolId = user?.school_id || 'school-1'
  const referrals = MOCK_REFERRALS.filter(r => r.school_id === schoolId)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = referrals.filter(r => {
    const matchSearch = r.initials.toLowerCase().includes(search.toLowerCase())
      || r.year_group.toLowerCase().includes(search.toLowerCase())
      || r.presenting_concern.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    return matchSearch && matchStatus
  })

  const sessions = selected ? MOCK_SESSIONS.filter(s => s.referral_id === selected.id) : []

  return (
    <Layout title="Referrals" subtitle="Manage your student referrals">
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by initials, year group, concern…"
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
        <Link to="/school/referrals/new" className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <Plus size={15} /> New Referral
        </Link>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { status: 'all', label: 'Total', count: referrals.length, color: 'bg-gray-50 text-gray-700' },
          { status: 'active', label: 'Active', count: referrals.filter(r => r.status === 'active').length, color: 'bg-tot-mist text-tot-green' },
          { status: 'at_review', label: 'At Review', count: referrals.filter(r => r.status === 'at_review').length, color: 'bg-blue-50 text-blue-600' },
          { status: 'pending', label: 'Pending', count: referrals.filter(r => r.status === 'pending').length, color: 'bg-amber-50 text-amber-600' },
        ].map(s => (
          <button
            key={s.status}
            onClick={() => setStatusFilter(s.status)}
            className={`rounded-xl p-3 text-center transition-all border-2 ${
              statusFilter === s.status ? 'border-tot-green' : 'border-transparent'
            } ${s.color}`}
          >
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-xs mt-0.5 font-medium">{s.label}</p>
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Student</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Year</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Concern</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Urgency</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Referred</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-gray-400">
                    No referrals found.
                  </td>
                </tr>
              ) : (
                filtered.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-gray-800">{r.initials}</td>
                    <td className="px-5 py-3.5 text-gray-600">{r.year_group}</td>
                    <td className="px-5 py-3.5 text-gray-600 capitalize">{r.presenting_concern.replace('_', ' ')}</td>
                    <td className="px-5 py-3.5">{urgencyBadge(r.urgency)}</td>
                    <td className="px-5 py-3.5 text-gray-600">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-tot-green">{r.sessions_completed}</span>
                        <span className="text-gray-400">/</span>
                        <span>{r.sessions_allocated}</span>
                        <div className="flex-1 max-w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-tot-light rounded-full"
                            style={{ width: `${(r.sessions_completed / r.sessions_allocated) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">{statusBadge(r.status)}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs">{r.created_at}</td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => setSelected(r)}
                        className="text-xs text-tot-green hover:underline font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Referral: ${selected?.initials}`} size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="label">Year Group</p><p className="text-sm">{selected.year_group}</p></div>
              <div><p className="label">Urgency</p>{urgencyBadge(selected.urgency)}</div>
              <div><p className="label">Status</p>{statusBadge(selected.status)}</div>
              <div><p className="label">Counsellor</p><p className="text-sm">{selected.counsellor_name || 'Awaiting assignment'}</p></div>
              <div><p className="label">Sessions</p><p className="text-sm">{selected.sessions_completed} of {selected.sessions_allocated} completed</p></div>
              <div><p className="label">Referred On</p><p className="text-sm">{selected.created_at}</p></div>
            </div>
            <div>
              <p className="label">Presenting Concern</p>
              <p className="text-sm capitalize font-medium">{selected.presenting_concern.replace('_', ' ')}</p>
              {selected.presenting_detail && (
                <p className="text-sm text-gray-600 mt-1">{selected.presenting_detail}</p>
              )}
            </div>
            {sessions.length > 0 && (
              <div>
                <p className="label mb-2">Session History ({sessions.length} sessions)</p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sessions.map(s => (
                    <div key={s.id} className="bg-gray-50 rounded-lg px-3 py-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-700">Session {s.session_number}</span>
                        <span className="text-xs text-gray-400">{s.date}</span>
                      </div>
                      <p className="text-xs text-gray-500 italic">Session notes are confidential — available to counsellor only.</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  )
}
