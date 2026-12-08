import { useState } from 'react'
import { X } from 'lucide-react'

const COUNSELLORS = [
  { id: 'c-1', name: 'Nicole Browne' },
  { id: 'c-2', name: 'Nicole Henry' },
]

const INITIAL_SCHOOLS = [
  {
    id: 1,
    name: 'Greenwood Primary',
    type: 'Primary',
    package: 'Full · 8 children',
    counsellorId: 'c-1',
    activeChildren: 5,
    waitingChildren: 2,
    nextSession: 'Tue 10 Dec',
    questionnaire: 'SDQ + GBO',
    status: 'Active',
  },
  {
    id: 2,
    name: "St Mary's C of E",
    type: 'Primary',
    package: 'Half · 4 children',
    counsellorId: 'c-1',
    activeChildren: 3,
    waitingChildren: 1,
    nextSession: 'Thu 12 Dec',
    questionnaire: 'GBO',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Riverside Academy',
    type: 'Secondary',
    package: 'Full · 8 children',
    counsellorId: null,
    activeChildren: 0,
    waitingChildren: 0,
    nextSession: '—',
    questionnaire: 'YP-CORE + GBO',
    status: 'Onboarding',
  },
]

const PACKAGES = ['Full · 8 children', 'Half · 4 children', 'Bespoke']
const QUESTIONNAIRES = ['GBO', 'SDQ + GBO', 'YP-CORE + GBO', 'RCADS + GBO']
const TYPES = ['Primary', 'Secondary', 'Special', 'Independent']
const STATUSES = ['Active', 'Onboarding', 'Paused']

export default function AdminSchools() {
  const [schools, setSchools]   = useState(INITIAL_SCHOOLS)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId]     = useState(null)

  // Form state
  const [fname, setFname]   = useState('')
  const [ftype, setFtype]   = useState('Primary')
  const [fpkg, setFpkg]     = useState('Full · 8 children')
  const [fq, setFq]         = useState('GBO')
  const [fstatus, setFstatus] = useState('Onboarding')
  const [fcid, setFcid]     = useState('')
  const [fdsl, setFdsl]     = useState('')

  const openAdd = () => {
    setEditId(null)
    setFname(''); setFtype('Primary'); setFpkg('Full · 8 children')
    setFq('GBO'); setFstatus('Onboarding'); setFcid(''); setFdsl('')
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditId(s.id)
    setFname(s.name); setFtype(s.type); setFpkg(s.package)
    setFq(s.questionnaire); setFstatus(s.status); setFcid(s.counsellorId || '')
    setFdsl(s.dslEmail || '')
    setShowForm(true)
  }

  const save = () => {
    if (!fname.trim()) return
    if (editId) {
      setSchools(prev => prev.map(s => s.id === editId
        ? { ...s, name: fname, type: ftype, package: fpkg, questionnaire: fq, status: fstatus, counsellorId: fcid || null, dslEmail: fdsl }
        : s
      ))
    } else {
      setSchools(prev => [...prev, {
        id: Date.now(), name: fname, type: ftype, package: fpkg, questionnaire: fq,
        status: fstatus, counsellorId: fcid || null, dslEmail: fdsl,
        activeChildren: 0, waitingChildren: 0, nextSession: '—',
      }])
    }
    setShowForm(false)
  }

  const counsellorName = (id) => COUNSELLORS.find(c => c.id === id)?.name || '—'

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Schools</h1>
          <p className="page-subtitle">All active and onboarding schools</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl" onClick={openAdd}>+ Add school</button>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="card mb-6" style={{ border: '2px solid #9fbd84' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>
              {editId ? 'Edit school' : 'Add a new school'}
            </h2>
            <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#6a655f' }} /></button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="col-span-2">
              <label className="label">School name</label>
              <input className="input" placeholder="e.g. Riverside Academy" value={fname} onChange={e => setFname(e.target.value)} />
            </div>
            <div>
              <label className="label">School type</label>
              <select className="input" value={ftype} onChange={e => setFtype(e.target.value)}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="label">Package</label>
              <select className="input" value={fpkg} onChange={e => setFpkg(e.target.value)}>
                {PACKAGES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Questionnaire</label>
              <select className="input" value={fq} onChange={e => setFq(e.target.value)}>
                {QUESTIONNAIRES.map(q => <option key={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={fstatus} onChange={e => setFstatus(e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="label">Assign counsellor</label>
              <select className="input" value={fcid} onChange={e => setFcid(e.target.value)}>
                <option value="">— Unassigned —</option>
                {COUNSELLORS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">DSL email (for disclosures)</label>
              <input className="input" type="email" placeholder="dsl@school.sch.uk" value={fdsl} onChange={e => setFdsl(e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3">
            <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={save}>
              {editId ? 'Save changes' : 'Add school'}
            </button>
            <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Schools table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
              {['School', 'Package', 'Counsellor', 'Children', 'Next session', 'Questionnaire', 'Status', ''].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schools.map((s, i) => (
              <tr
                key={s.id}
                style={{ borderBottom: i < schools.length - 1 ? '1px solid #e8e3dd' : 'none' }}
                className="hover:bg-tot-mist transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{s.type}</div>
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.package}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{counsellorName(s.counsellorId)}</td>
                <td className="px-4 py-3 text-xs">
                  <span style={{ color: '#3a3a3a' }}>{s.activeChildren} active</span>
                  {s.waitingChildren > 0 && (
                    <span className="ml-1" style={{ color: '#e8683c' }}>· {s.waitingChildren} waiting</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.nextSession}</td>
                <td className="px-4 py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.questionnaire}</td>
                <td className="px-4 py-3">
                  <span className={s.status === 'Active' ? 'badge-green' : s.status === 'Paused' ? 'badge-red' : 'badge-amber'}>
                    {s.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => openEdit(s)}
                    className="text-xs font-medium transition-colors"
                    style={{ color: '#e8683c' }}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
