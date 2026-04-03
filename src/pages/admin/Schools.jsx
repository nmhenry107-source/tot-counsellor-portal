import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import CreditBar from '../../components/ui/CreditBar'
import { Plus, Search, Phone, Mail, MapPin, Edit2 } from 'lucide-react'
import { MOCK_SCHOOLS, MOCK_REFERRALS, CREDIT_PACKS } from '../../lib/mockData'

export default function AdminSchools() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newSchool, setNewSchool] = useState({
    name: '', contact_name: '', email: '', phone: '', address: '', pack_type: 'Primary Core',
  })

  const filtered = MOCK_SCHOOLS.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contact_name.toLowerCase().includes(search.toLowerCase())
  )

  const schoolReferrals = selected
    ? MOCK_REFERRALS.filter(r => r.school_id === selected.id)
    : []

  return (
    <Layout title="Schools" subtitle="Manage all school accounts and credit allocations">
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search schools…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add School
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(s => (
          <div
            key={s.id}
            className="card p-5 hover:border-tot-sage transition-all cursor-pointer"
            onClick={() => setSelected(s)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-800 text-sm truncate">{s.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{s.pack_type} pack</p>
              </div>
              <span className={`flex-shrink-0 ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                s.status === 'active' ? 'bg-tot-mist text-tot-green' : 'bg-gray-100 text-gray-500'
              }`}>
                {s.status}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-gray-500 mb-4">
              <div className="flex items-center gap-1.5">
                <Mail size={11} className="flex-shrink-0" /> {s.email}
              </div>
              <div className="flex items-center gap-1.5">
                <Phone size={11} className="flex-shrink-0" /> {s.phone}
              </div>
            </div>
            <CreditBar
              allocated={s.credits_allocated}
              used={s.credits_used}
              remaining={s.credits_remaining}
            />
          </div>
        ))}
      </div>

      {/* School detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name} size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="label">Contact Name</p>
                <p>{selected.contact_name}</p>
              </div>
              <div>
                <p className="label">Email</p>
                <p>{selected.email}</p>
              </div>
              <div>
                <p className="label">Phone</p>
                <p>{selected.phone}</p>
              </div>
              <div>
                <p className="label">Pack Type</p>
                <p className="font-medium text-tot-green">{selected.pack_type}</p>
              </div>
              <div className="col-span-2">
                <p className="label">Address</p>
                <p>{selected.address}</p>
              </div>
            </div>

            <div>
              <p className="label mb-2">Credit Balance</p>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {[
                  { label: 'Allocated', value: selected.credits_allocated },
                  { label: 'Used', value: selected.credits_used },
                  { label: 'Remaining', value: selected.credits_remaining },
                ].map(i => (
                  <div key={i.label} className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-gray-800">{i.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{i.label}</p>
                  </div>
                ))}
              </div>
              <CreditBar
                allocated={selected.credits_allocated}
                used={selected.credits_used}
                remaining={selected.credits_remaining}
              />
            </div>

            <div>
              <p className="label mb-2">Referrals ({schoolReferrals.length})</p>
              {schoolReferrals.length === 0 ? (
                <p className="text-sm text-gray-400">No referrals for this school.</p>
              ) : (
                <div className="overflow-hidden rounded-lg border border-gray-100">
                  <table className="w-full text-xs">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left px-3 py-2 font-semibold text-gray-500">Student</th>
                        <th className="text-left px-3 py-2 font-semibold text-gray-500">Concern</th>
                        <th className="text-left px-3 py-2 font-semibold text-gray-500">Sessions</th>
                        <th className="text-left px-3 py-2 font-semibold text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {schoolReferrals.map(r => (
                        <tr key={r.id}>
                          <td className="px-3 py-2 font-medium">{r.initials}</td>
                          <td className="px-3 py-2 text-gray-500 capitalize">{r.presenting_concern.replace('_', ' ')}</td>
                          <td className="px-3 py-2">{r.sessions_completed}/{r.sessions_allocated}</td>
                          <td className="px-3 py-2">
                            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                              r.status === 'active' ? 'bg-tot-mist text-tot-green'
                              : r.status === 'pending' ? 'bg-amber-50 text-amber-600'
                              : r.status === 'at_review' ? 'bg-blue-50 text-blue-600'
                              : 'bg-gray-100 text-gray-500'
                            }`}>{r.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button className="btn-secondary flex items-center gap-2 text-sm">
                <Edit2 size={13} /> Edit Details
              </button>
              <button className="btn-primary flex items-center gap-2 text-sm">
                <Plus size={13} /> Add Credits
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add school modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New School">
        <div className="space-y-4">
          <div>
            <label className="label">School Name</label>
            <input className="input" placeholder="Greenfield Primary School" value={newSchool.name} onChange={e => setNewSchool(f => ({...f, name: e.target.value}))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Contact Name</label>
              <input className="input" placeholder="Sarah Mitchell" value={newSchool.contact_name} onChange={e => setNewSchool(f => ({...f, contact_name: e.target.value}))} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" placeholder="0161 234 5678" value={newSchool.phone} onChange={e => setNewSchool(f => ({...f, phone: e.target.value}))} />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="dsl@school.sch.uk" value={newSchool.email} onChange={e => setNewSchool(f => ({...f, email: e.target.value}))} />
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" placeholder="12 Elm Road, Manchester, M1 2AB" value={newSchool.address} onChange={e => setNewSchool(f => ({...f, address: e.target.value}))} />
          </div>
          <div>
            <label className="label">Credit Pack</label>
            <select className="input" value={newSchool.pack_type} onChange={e => setNewSchool(f => ({...f, pack_type: e.target.value}))}>
              {CREDIT_PACKS.map(p => (
                <option key={p.id} value={p.pack_name}>
                  {p.pack_name} — {p.credits} credits (£{p.price.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowAdd(false)} className="btn-ghost flex-1">Cancel</button>
            <button onClick={() => setShowAdd(false)} className="btn-primary flex-1">Add School</button>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}
