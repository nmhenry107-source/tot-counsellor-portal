import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { Plus, Send, CheckCircle, Download, RefreshCw, AlertCircle } from 'lucide-react'
import { MOCK_INVOICES, MOCK_SCHOOLS, SUPERVISION_RATES } from '../../lib/mockData'

const TYPE_LABELS = {
  credit_pack:        'Credit Pack',
  top_up:             'Top-Up',
  supervision_autumn: 'Supervision — Autumn',
  supervision_spring: 'Supervision — Spring',
  supervision_summer: 'Supervision — Summer',
}
const STATUS_COLORS = {
  draft:  'badge-gray',
  sent:   'badge-amber',
  paid:   'badge-green',
}

export default function AdminInvoices() {
  const [invoices, setInvoices] = useState(MOCK_INVOICES)
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showGenerate, setShowGenerate] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genForm, setGenForm] = useState({ school_id: 'school-1', type: 'supervision_autumn', counsellors: 1 })

  const filtered = invoices.filter(inv => {
    const matchSchool = schoolFilter === 'all' || inv.school_id === schoolFilter
    const matchStatus = statusFilter === 'all' || inv.status === statusFilter
    return matchSchool && matchStatus
  })

  const totalOutstanding = invoices.filter(i => i.status === 'sent').reduce((s, i) => s + i.amount, 0)
  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0)
  const draftCount = invoices.filter(i => i.status === 'draft').length

  const markSent = (id) => setInvoices(prev => prev.map(i =>
    i.id === id ? { ...i, status: 'sent', sent_at: new Date().toISOString().split('T')[0] } : i
  ))
  const markPaid = (id) => setInvoices(prev => prev.map(i =>
    i.id === id ? { ...i, status: 'paid', paid_at: new Date().toISOString().split('T')[0] } : i
  ))

  const getSupervisionAmount = (type, counsellors) => {
    const rate = type === 'supervision_autumn' ? SUPERVISION_RATES.autumn.amount
      : type === 'supervision_spring' ? SUPERVISION_RATES.spring.amount
      : SUPERVISION_RATES.summer.amount
    return rate * counsellors
  }

  const handleGenerate = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 800))
    const school = MOCK_SCHOOLS.find(s => s.id === genForm.school_id)
    const amount = genForm.type.startsWith('supervision')
      ? getSupervisionAmount(genForm.type, genForm.counsellors)
      : 0
    const newInv = {
      id: `inv-new-${Date.now()}`,
      school_id: genForm.school_id,
      school_name: school?.name,
      type: genForm.type,
      description: `${TYPE_LABELS[genForm.type]}${genForm.type.startsWith('supervision') ? ` (${genForm.counsellors} counsellor${genForm.counsellors > 1 ? 's' : ''})` : ''}`,
      amount,
      counsellors_covered: genForm.type.startsWith('supervision') ? genForm.counsellors : null,
      term: null,
      due_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      status: 'draft',
      sent_at: null,
      paid_at: null,
    }
    setInvoices(prev => [newInv, ...prev])
    setGenerating(false)
    setShowGenerate(false)
  }

  return (
    <Layout title="Invoice Manager" subtitle="Credit pack invoices and termly supervision billing">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Drafts', value: draftCount, color: 'text-gray-500' },
          { label: 'Outstanding', value: `£${totalOutstanding.toLocaleString()}`, color: 'text-amber-600' },
          { label: 'Paid (YTD)', value: `£${totalPaid.toLocaleString()}`, color: 'text-tot-green' },
          { label: 'Total Revenue', value: `£${(totalOutstanding + totalPaid).toLocaleString()}`, color: 'text-gray-800' },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {draftCount > 0 && (
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-5 flex items-center gap-3">
          <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-700">
            <strong>{draftCount} draft invoice{draftCount > 1 ? 's' : ''}</strong> not yet sent to schools.
          </p>
        </div>
      )}

      {/* Filters + actions */}
      <div className="flex flex-wrap gap-3 mb-5">
        <select className="input w-52" value={schoolFilter} onChange={e => setSchoolFilter(e.target.value)}>
          <option value="all">All Schools</option>
          {MOCK_SCHOOLS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input w-36" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="paid">Paid</option>
        </select>
        <div className="flex-1" />
        <button onClick={() => setShowGenerate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Generate Invoice
        </button>
      </div>

      {/* Invoice table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50/50">
              <tr>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">School</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Due</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">No invoices found.</td></tr>
              ) : filtered.map(inv => (
                <tr key={inv.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5 text-sm text-gray-700">{inv.school_name}</td>
                  <td className="px-5 py-3.5 font-medium text-gray-800">{inv.description}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      inv.type === 'credit_pack' || inv.type === 'top_up'
                        ? 'bg-tot-mist text-tot-mid'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      {inv.type.startsWith('supervision') ? 'Supervision' : TYPE_LABELS[inv.type]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold">£{inv.amount.toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">{inv.due_date}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={STATUS_COLORS[inv.status] || 'badge-gray'}>{inv.status}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      {inv.status === 'draft' && (
                        <button onClick={() => markSent(inv.id)} className="text-xs text-tot-orange font-medium hover:underline flex items-center gap-1">
                          <Send size={11} /> Send
                        </button>
                      )}
                      {inv.status === 'sent' && (
                        <button onClick={() => markPaid(inv.id)} className="text-xs text-tot-green font-medium hover:underline flex items-center gap-1">
                          <CheckCircle size={11} /> Mark Paid
                        </button>
                      )}
                      {inv.status !== 'draft' && (
                        <button className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1">
                          <Download size={11} /> PDF
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supervision schedule info */}
      <div className="mt-6 card p-5">
        <h3 className="font-semibold text-gray-800 mb-3 text-sm">Auto-Generation Schedule</h3>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          {[
            { term: 'Autumn', trigger: 'September', period: 'Sep – Dec', rate: '£280/counsellor' },
            { term: 'Spring', trigger: 'January',   period: 'Jan – Apr', rate: '£280/counsellor' },
            { term: 'Summer', trigger: 'April',     period: 'May – Jul', rate: '£210/counsellor' },
          ].map(t => (
            <div key={t.term} className="bg-amber-50 rounded-xl p-3">
              <p className="font-semibold text-amber-800">{t.term} Term</p>
              <p className="text-amber-600 mt-0.5">{t.period}</p>
              <p className="text-amber-700 font-bold mt-1">{t.rate}</p>
              <p className="text-amber-500 mt-0.5">Generated: {t.trigger}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">Annual total: £770 per counsellor (11 months × £70). August excluded.</p>
      </div>

      {/* Generate modal */}
      <Modal open={showGenerate} onClose={() => setShowGenerate(false)} title="Generate Invoice">
        <div className="space-y-4">
          <div>
            <label className="label">School</label>
            <select className="input" value={genForm.school_id} onChange={e => setGenForm(f => ({...f, school_id: e.target.value}))}>
              {MOCK_SCHOOLS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Invoice Type</label>
            <select className="input" value={genForm.type} onChange={e => setGenForm(f => ({...f, type: e.target.value}))}>
              <option value="supervision_autumn">Supervision — Autumn Term (£280/counsellor)</option>
              <option value="supervision_spring">Supervision — Spring Term (£280/counsellor)</option>
              <option value="supervision_summer">Supervision — Summer Term (£210/counsellor)</option>
              <option value="credit_pack">Credit Pack</option>
              <option value="top_up">Top-Up</option>
            </select>
          </div>
          {genForm.type.startsWith('supervision') && (
            <div>
              <label className="label">Counsellors Assigned</label>
              <input
                type="number" min={1} max={10} className="input"
                value={genForm.counsellors}
                onChange={e => setGenForm(f => ({...f, counsellors: Number(e.target.value)}))}
              />
              <p className="text-xs text-gray-400 mt-1">
                Total: £{getSupervisionAmount(genForm.type, genForm.counsellors).toLocaleString()} ({genForm.counsellors} × £{genForm.type === 'supervision_summer' ? SUPERVISION_RATES.summer.amount : SUPERVISION_RATES.autumn.amount})
              </p>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowGenerate(false)} className="btn-ghost flex-1">Cancel</button>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {generating ? <><RefreshCw size={14} className="animate-spin" /> Generating…</> : 'Generate Draft'}
            </button>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}
