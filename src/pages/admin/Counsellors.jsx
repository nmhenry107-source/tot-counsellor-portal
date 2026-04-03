import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { statusBadge } from '../../components/ui/Badge'
import { Plus, Search, CheckCircle, XCircle, Edit2, ShieldCheck } from 'lucide-react'
import { MOCK_COUNSELLORS } from '../../lib/mockData'

export default function AdminCounsellors() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', email: '', tier: 'Associate' })

  const filtered = MOCK_COUNSELLORS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  const tierColor = {
    Associate: 'bg-blue-50 text-blue-600',
    Accredited: 'bg-tot-mist text-tot-green',
    Senior: 'bg-purple-50 text-purple-600',
  }

  return (
    <Layout title="Counsellors" subtitle="Manage self-employed associate counsellors">
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search counsellors…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Counsellor
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total', count: MOCK_COUNSELLORS.length, color: 'bg-gray-50 text-gray-700' },
          { label: 'Active', count: MOCK_COUNSELLORS.filter(c => c.status === 'active').length, color: 'bg-tot-mist text-tot-green' },
          { label: 'DBS Checked', count: MOCK_COUNSELLORS.filter(c => c.dbs_checked).length, color: 'bg-blue-50 text-blue-600' },
          { label: 'BACP Members', count: MOCK_COUNSELLORS.filter(c => c.bacp_member).length, color: 'bg-purple-50 text-purple-600' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl p-4 text-center ${s.color}`}>
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-xs mt-0.5 font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50/50">
            <tr>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Counsellor</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Tier</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">DBS</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">BACP</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions (Nov)</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-tot-orange flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tierColor[c.tier] || 'bg-gray-100 text-gray-500'}`}>
                    {c.tier}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-center">
                  {c.dbs_checked
                    ? <CheckCircle size={16} className="text-tot-green mx-auto" />
                    : <XCircle size={16} className="text-red-400 mx-auto" />}
                </td>
                <td className="px-5 py-3.5 text-center">
                  {c.bacp_member
                    ? <CheckCircle size={16} className="text-tot-green mx-auto" />
                    : <XCircle size={16} className="text-red-400 mx-auto" />}
                </td>
                <td className="px-5 py-3.5 text-center">
                  <span className={`font-semibold ${c.sessions_this_month < 8 && c.status === 'active' ? 'text-amber-500' : 'text-gray-700'}`}>
                    {c.sessions_this_month}
                  </span>
                  {c.sessions_this_month < 8 && c.status === 'active' && (
                    <p className="text-xs text-amber-500">Below recommended</p>
                  )}
                </td>
                <td className="px-5 py-3.5">{statusBadge(c.status)}</td>
                <td className="px-5 py-3.5">
                  <button
                    onClick={() => setSelected(c)}
                    className="text-xs text-tot-green hover:underline font-medium"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Counsellor detail */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="label">Email</p><p>{selected.email}</p></div>
              <div>
                <p className="label">Tier</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tierColor[selected.tier] || ''}`}>{selected.tier}</span>
              </div>
              <div>
                <p className="label">Pay Per Session</p>
                <p className="font-semibold">£{selected.pay_per_session} <span className="text-xs font-normal text-gray-400">(gross = net)</span></p>
              </div>
              <div>
                <p className="label">Supervision</p>
                <p className="text-xs text-tot-green font-medium">✓ Provided by TOT</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-4 flex items-center gap-3 ${selected.dbs_checked ? 'bg-tot-mist' : 'bg-red-50'}`}>
                {selected.dbs_checked
                  ? <CheckCircle size={18} className="text-tot-green flex-shrink-0" />
                  : <XCircle size={18} className="text-red-500 flex-shrink-0" />}
                <div>
                  <p className="text-sm font-medium">{selected.dbs_checked ? 'DBS Checked' : 'No DBS'}</p>
                  <p className="text-xs text-gray-500">Enhanced disclosure</p>
                </div>
              </div>
              <div className={`rounded-xl p-4 flex items-center gap-3 ${selected.bacp_member ? 'bg-tot-mist' : 'bg-amber-50'}`}>
                {selected.bacp_member
                  ? <ShieldCheck size={18} className="text-tot-green flex-shrink-0" />
                  : <XCircle size={18} className="text-amber-500 flex-shrink-0" />}
                <div>
                  <p className="text-sm font-medium">{selected.bacp_member ? 'BACP Member' : 'Not BACP'}</p>
                  <p className="text-xs text-gray-500">Professional body</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm font-semibold mb-3">November 2024 — Pay Estimate</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Sessions delivered</span> <span className="font-medium">{selected.sessions_this_month}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Gross pay</span> <span>£{(selected.sessions_this_month * 35).toLocaleString()}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Supervision deduction</span> <span className="text-red-500">−£75</span></div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="font-semibold">Net Pay</span>
                  <span className="font-bold text-tot-green">£{(selected.sessions_this_month * 35 - 75).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button className="btn-secondary flex items-center gap-2 text-sm">
                <Edit2 size={13} /> Edit Details
              </button>
              <button className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-colors ${
                selected.status === 'active'
                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                  : 'bg-tot-mist text-tot-mid hover:bg-tot-light'
              }`}>
                {selected.status === 'active' ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add counsellor */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Counsellor">
        <div className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <input className="input" placeholder="Emma Clarke" value={addForm.name} onChange={e => setAddForm(f => ({...f, name: e.target.value}))} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="emma@counsellor.com" value={addForm.email} onChange={e => setAddForm(f => ({...f, email: e.target.value}))} />
          </div>
          <div>
            <label className="label">Tier</label>
            <select className="input" value={addForm.tier} onChange={e => setAddForm(f => ({...f, tier: e.target.value}))}>
              <option value="Associate">Associate</option>
              <option value="Accredited">Accredited</option>
              <option value="Senior">Senior</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowAdd(false)} className="btn-ghost flex-1">Cancel</button>
            <button onClick={() => setShowAdd(false)} className="btn-primary flex-1">Add & Send Invite</button>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}
