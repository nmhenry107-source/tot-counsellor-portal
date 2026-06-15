import React, { useState, useEffect } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { statusBadge } from '../../components/ui/Badge'
import { Plus, Search, CheckCircle, XCircle, Edit2, ShieldCheck, Send, RefreshCw, AlertCircle, Building2, Users } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'

const EMPLOYMENT_CONFIG = {
  tot:    { label: 'TOT Counsellor',     color: 'bg-tot-mist text-tot-green border-tot-light',        dot: 'bg-tot-green' },
  school: { label: 'School-Employed',    color: 'bg-purple-50 text-purple-700 border-purple-200',     dot: 'bg-purple-500' },
}

export default function AdminCounsellors() {
  const { inviteUser, IS_MOCK } = useAuth()
  const [counsellors, setCounsellors] = useState([])
  const [schools,     setSchools]     = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', email: '', employed_by: 'tot', school_id: '' })
  const [inviting, setInviting] = useState(false)
  const [inviteResult, setInviteResult] = useState(null)

  // Load counsellors + schools from Supabase
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      const [c, s] = await Promise.all([
        supabase.from('counsellors').select('*').order('created_at', { ascending: false }),
        supabase.from('schools').select('id, name').order('name'),
      ])
      if (c.data) setCounsellors(c.data)
      if (s.data) setSchools(s.data)
      setLoading(false)
    }
    fetchData()
  }, [])

  const filtered = counsellors.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  )

  const handleAddCounsellor = async () => {
    if (!addForm.name || !addForm.email) return
    setInviting(true)
    setInviteResult(null)

    const { data: inviteData, error } = await inviteUser({
      email:     addForm.email,
      name:      addForm.name,
      role:      'counsellor',
      school_id: addForm.school_id || null,
    })

    if (error) {
      setInviteResult({ ok: false, message: error.message })
      setInviting(false)
      return
    }

    // Insert into counsellors table
    const { data: newRow } = await supabase.from('counsellors').insert({
      id:                `c-${Date.now()}`,
      profile_id:        inviteData?.user_id || null,
      name:              addForm.name,
      email:             addForm.email,
      employed_by:       addForm.employed_by,
      school_id:         addForm.school_id || null,
      status:            'active',
      dbs_checked:       false,
      bacp_member:       false,
      insurance_covered: false,
      governance_covered:false,
      pay_per_session:   addForm.employed_by === 'tot' ? 40 : 0,
      sessions_this_month: 0,
    }).select().single()

    if (newRow) setCounsellors(prev => [newRow, ...prev])
    setInviteResult({ ok: true, email: addForm.email })
    setInviting(false)
  }

  const handleCloseAdd = () => {
    setShowAdd(false)
    setInviteResult(null)
    setAddForm({ name: '', email: '', employed_by: 'tot', school_id: '' })
  }

  return (
    <Layout title="Counsellors" subtitle="Manage counsellors — TOT associates and school-employed staff">
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search counsellors…" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Counsellor
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',           count: counsellors.length,                                                color: 'bg-gray-50 text-gray-700' },
          { label: 'TOT Counsellors', count: counsellors.filter(c => c.employed_by === 'tot').length,           color: 'bg-tot-mist text-tot-green' },
          { label: 'School-Employed', count: counsellors.filter(c => c.employed_by === 'school').length,        color: 'bg-purple-50 text-purple-600' },
          { label: 'DBS Checked',     count: counsellors.filter(c => c.dbs_checked).length,                    color: 'bg-blue-50 text-blue-600' },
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
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">School</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employment</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">DBS</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">BACP</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions (Nov)</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
                <tr><td colSpan={8} className="px-5 py-8 text-center text-gray-400"><RefreshCw size={16} className="animate-spin inline mr-2" />Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-8 text-center text-gray-400">No counsellors found.</td></tr>
              ) : filtered.map(c => {
              const emp    = EMPLOYMENT_CONFIG[c.employed_by] || EMPLOYMENT_CONFIG.tot
              const school = schools.find(s => s.id === c.school_id)
              return (
                <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-tot-dark flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {school
                      ? <p className="text-xs font-medium text-gray-700">{school.name}</p>
                      : <p className="text-xs text-gray-400 italic">Unassigned</p>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full font-medium border ${emp.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${emp.dot}`} />
                      {emp.label}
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
                    <button onClick={() => setSelected(c)} className="text-xs text-tot-green hover:underline font-medium">
                      View
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Counsellor detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name}>
        {selected && (() => {
          const emp = EMPLOYMENT_CONFIG[selected.employed_by] || EMPLOYMENT_CONFIG.tot
          const isTOT = selected.employed_by === 'tot'
          return (
            <div className="space-y-5">
              {/* Employment type banner */}
              <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border ${emp.color}`}>
                {isTOT
                  ? <Users size={16} className="text-tot-green flex-shrink-0" />
                  : <Building2 size={16} className="text-purple-600 flex-shrink-0" />}
                <div>
                  <p className="text-sm font-semibold">{emp.label}</p>
                  <p className="text-xs opacity-70">
                    {isTOT
                      ? 'Paid by TOT — finance details visible to this counsellor'
                      : 'Paid by the school — finance details hidden from this counsellor'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="label">Email</p><p>{selected.email}</p></div>
                <div>
                  <p className="label">Assigned School</p>
                  <p className="font-medium text-sm">{schools.find(s => s.id === selected.school_id)?.name || <span className="text-gray-400 font-normal italic">Unassigned</span>}</p>
                </div>
                {isTOT && (
                  <div>
                    <p className="label">Pay Per Session</p>
                    <p className="font-semibold">£40 <span className="text-xs font-normal text-gray-400">per session</span></p>
                  </div>
                )}
                <div>
                  <p className="label">Clinical Governance</p>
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

              {/* Pay estimate — TOT only */}
              {isTOT && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm font-semibold mb-3">November 2024 — Pay Estimate</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Sessions delivered</span><span className="font-medium">{selected.sessions_this_month}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Pay per session</span><span>£40</span></div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span className="font-semibold">Gross Pay</span>
                      <span className="font-bold text-tot-green">£{(selected.sessions_this_month * 40).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button className="btn-secondary flex items-center gap-2 text-sm"><Edit2 size={13} /> Edit Details</button>
                <button className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-colors ${
                  selected.status === 'active'
                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                    : 'bg-tot-mist text-tot-mid hover:bg-tot-light'
                }`}>
                  {selected.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          )
        })()}
      </Modal>

      {/* Add counsellor modal */}
      <Modal open={showAdd} onClose={handleCloseAdd} title="Add New Counsellor">
        {inviteResult?.ok ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 bg-tot-mist rounded-full flex items-center justify-center mx-auto">
              <CheckCircle size={28} className="text-tot-green" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">Counsellor added successfully</p>
              <p className="text-sm text-gray-500 mt-1">
                An invitation email has been sent to <strong>{inviteResult.email}</strong>.
              </p>
              <p className="text-xs text-gray-400 mt-1">
                They'll receive a link to set their password and access the counsellor portal.
                {IS_MOCK && ' (Demo mode — no real email sent)'}
              </p>
            </div>
            <button onClick={handleCloseAdd} className="btn-primary px-8">Done</button>
          </div>
        ) : (
          <div className="space-y-4">

            {/* Employment type — prominent toggle */}
            <div>
              <label className="label">Employment Type <span className="text-red-400">*</span></label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAddForm(f => ({ ...f, employed_by: 'tot' }))}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-left ${
                    addForm.employed_by === 'tot'
                      ? 'border-tot-green bg-tot-mist/40'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <Users size={22} className={addForm.employed_by === 'tot' ? 'text-tot-green' : 'text-gray-400'} />
                  <div>
                    <p className={`text-sm font-semibold ${addForm.employed_by === 'tot' ? 'text-tot-green' : 'text-gray-700'}`}>
                      TOT Counsellor
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-tight">Paid by Tea of Therapy · Finance details visible</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setAddForm(f => ({ ...f, employed_by: 'school' }))}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-left ${
                    addForm.employed_by === 'school'
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <Building2 size={22} className={addForm.employed_by === 'school' ? 'text-purple-600' : 'text-gray-400'} />
                  <div>
                    <p className={`text-sm font-semibold ${addForm.employed_by === 'school' ? 'text-purple-700' : 'text-gray-700'}`}>
                      School-Employed
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-tight">Paid by the school · Finance details hidden</p>
                  </div>
                </button>
              </div>
              {addForm.employed_by === 'school' && (
                <p className="text-xs text-purple-600 bg-purple-50 rounded-lg px-3 py-2 mt-2">
                  This counsellor will not see any TOT payment information, gross/net pay, or the Finance section.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Full Name <span className="text-red-400">*</span></label>
                <input className="input" placeholder="Emma Clarke"
                  value={addForm.name} onChange={e => setAddForm(f => ({...f, name: e.target.value}))} />
              </div>
              <div>
                <label className="label">Email Address <span className="text-red-400">*</span></label>
                <input type="email" className="input" placeholder="emma@counsellor.com"
                  value={addForm.email} onChange={e => setAddForm(f => ({...f, email: e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="label">Assign to School <span className="text-red-400">*</span></label>
              <select
                className="input"
                value={addForm.school_id}
                onChange={e => setAddForm(f => ({...f, school_id: e.target.value}))}
              >
                <option value="">— Select a school —</option>
                {schools.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">The counsellor's data and student records will be linked to this school.</p>
            </div>
            <div className="bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-600">
              All counsellors are paid at <strong>£40 per session</strong>, managed by Tea of Therapy.
            </div>

            {inviteResult?.ok === false && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3 text-sm">
                <AlertCircle size={15} />
                {inviteResult.message}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={handleCloseAdd} className="btn-ghost flex-1">Cancel</button>
              <button
                onClick={handleAddCounsellor}
                disabled={inviting || !addForm.name || !addForm.email || !addForm.school_id}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {inviting
                  ? <><RefreshCw size={14} className="animate-spin" /> Sending invite…</>
                  : <><Send size={14} /> Add &amp; Send Invite</>}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  )
}
