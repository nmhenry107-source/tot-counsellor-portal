import { useState } from 'react'
import { X } from 'lucide-react'

const INITIAL_COUNSELLORS = [
  {
    id: 1,
    name: 'Nicole Browne',
    initials: 'NB',
    email: 'nmbrowne@hotmail.co.uk',
    qualification: 'BA (Hons) Integrative Counselling',
    membership: 'BACP',
    membershipNo: 'BACP-123456',
    schools: ['Greenwood Primary', 'St Mary\'s C of E'],
    activeCaseload: 8,
    lastSupervision: '5 Jan 2025',
    nextSupervision: '2 Feb 2025',
    supervisionHours: 1.5,
    supervisionAllowance: 1.5,
    dbsExpiry: 'Mar 2026',
    status: 'Active',
    checks: { dbs: true, insurance: true, references: true, qualification: true, membership: true },
  },
  {
    id: 2,
    name: 'Jordan Mills',
    initials: 'JM',
    email: 'jordan.mills@email.com',
    qualification: 'MA Counselling & Psychotherapy',
    membership: 'BACP',
    membershipNo: 'BACP-789012',
    schools: [],
    activeCaseload: 0,
    lastSupervision: '—',
    nextSupervision: '—',
    supervisionHours: 0,
    supervisionAllowance: 1,
    dbsExpiry: 'Oct 2026',
    status: 'Interview',
    checks: { dbs: true, insurance: false, references: false, qualification: true, membership: true },
  },
]

const CHECK_LABELS = {
  dbs: 'DBS check', insurance: 'Professional insurance', references: 'References',
  qualification: 'Qualification verified', membership: 'Professional membership',
}

const MEMBERSHIPS = ['BACP', 'UKCP', 'BPS', 'COSCA', 'NCS', 'Other']

export default function AdminCounsellors() {
  const [counsellors, setCounsellors] = useState(INITIAL_COUNSELLORS)
  const [expanded, setExpanded]       = useState(null)
  const [showForm, setShowForm]       = useState(false)

  // Invite form state
  const [fname, setFname]       = useState('')
  const [femail, setFemail]     = useState('')
  const [fqual, setFqual]       = useState('')
  const [fmship, setFmship]     = useState('BACP')
  const [fmshipNo, setFmshipNo] = useState('')
  const [finvited, setFinvited] = useState(false)

  const openForm = () => {
    setFname(''); setFemail(''); setFqual(''); setFmship('BACP'); setFmshipNo('')
    setFinvited(false)
    setShowForm(true)
  }

  const sendInvite = () => {
    if (!fname.trim() || !femail.trim()) return
    const initials = fname.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    setCounsellors(prev => [...prev, {
      id: Date.now(),
      name: fname.trim(),
      initials,
      email: femail.trim(),
      qualification: fqual.trim() || '—',
      membership: fmship,
      membershipNo: fmshipNo.trim() || '—',
      schools: [],
      activeCaseload: 0,
      lastSupervision: '—',
      nextSupervision: '—',
      supervisionHours: 0,
      supervisionAllowance: 1,
      dbsExpiry: '—',
      status: 'Invited',
      checks: { dbs: false, insurance: false, references: false, qualification: false, membership: false },
    }])
    setFinvited(true)
    setTimeout(() => setShowForm(false), 1200)
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Counsellors</h1>
          <p className="page-subtitle">Active and pipeline counsellors</p>
        </div>
        <button className="btn-primary text-sm px-4 py-2 rounded-xl" onClick={openForm}>
          + Invite counsellor
        </button>
      </div>

      {/* Invite form */}
      {showForm && (
        <div className="card mb-6" style={{ border: '2px solid #9fbd84' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-sm" style={{ color: '#2d3d26' }}>Invite a new counsellor</h2>
            <button onClick={() => setShowForm(false)}><X size={16} style={{ color: '#6a655f' }} /></button>
          </div>

          {finvited ? (
            <div className="text-sm text-center py-2" style={{ color: '#3a7d44' }}>
              ✓ Invite sent to {femail}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="label">Full name</label>
                  <input className="input" placeholder="e.g. Sarah Jones" value={fname} onChange={e => setFname(e.target.value)} />
                </div>
                <div>
                  <label className="label">Email address</label>
                  <input className="input" type="email" placeholder="sarah@email.com" value={femail} onChange={e => setFemail(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-5">
                <div className="col-span-1">
                  <label className="label">Qualification</label>
                  <input className="input" placeholder="BA (Hons) Counselling" value={fqual} onChange={e => setFqual(e.target.value)} />
                </div>
                <div>
                  <label className="label">Professional membership</label>
                  <select className="input" value={fmship} onChange={e => setFmship(e.target.value)}>
                    {MEMBERSHIPS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Membership number</label>
                  <input className="input" placeholder="BACP-000000" value={fmshipNo} onChange={e => setFmshipNo(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-3">
                <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={sendInvite}>
                  Send invite
                </button>
                <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}

      <div className="space-y-4">
        {counsellors.map(c => (
          <div key={c.id} className="card">
            {/* Header row */}
            <div className="flex items-start gap-4">
              <div
                className="rounded-full flex items-center justify-center shrink-0 font-bold text-sm"
                style={{ width: 44, height: 44, background: '#c6d9b5', color: '#2d3d26' }}
              >
                {c.initials}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{c.name}</span>
                  <span className={c.status === 'Active' ? 'badge-green' : c.status === 'Invited' ? 'badge-amber' : 'badge-amber'}>{c.status}</span>
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{c.email} · {c.membership} · {c.qualification}</div>
                {c.schools.length > 0 && (
                  <div className="text-xs mt-1" style={{ color: '#3a3a3a' }}>
                    Schools: {c.schools.join(', ')}
                  </div>
                )}
              </div>
              <button
                onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                className="text-xs font-medium transition-colors"
                style={{ color: '#e8683c' }}
              >
                {expanded === c.id ? 'Close ↑' : 'View ↓'}
              </button>
            </div>

            {expanded === c.id && (
              <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-6" style={{ borderColor: '#e8e3dd' }}>
                {/* Supervision */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Supervision</div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Active caseload', `${c.activeCaseload} children`],
                      ['Last supervision', c.lastSupervision],
                      ['Next due', c.nextSupervision],
                      ['Hours this term', `${c.supervisionHours}h`],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-1 border-b" style={{ borderColor: '#e8e3dd' }}>
                        <span style={{ color: '#6a655f' }}>{label}</span>
                        <span style={{ color: '#3a3a3a' }}>{val}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center py-1 border-b" style={{ borderColor: '#e8e3dd' }}>
                      <span style={{ color: '#6a655f' }}>Allowance per session</span>
                      <select
                        className="text-xs rounded-lg px-2 py-1"
                        style={{ border: '1px solid #c6d9b5', background: '#f9f6f2', color: '#2d3d26' }}
                        value={c.supervisionAllowance}
                        onChange={e => setCounsellors(prev => prev.map(x =>
                          x.id === c.id ? { ...x, supervisionAllowance: parseFloat(e.target.value) } : x
                        ))}
                      >
                        <option value={1}>1 hour</option>
                        <option value={1.5}>1 hour 30 mins</option>
                        <option value={2}>2 hours</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Compliance */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Compliance checks</div>
                  <div className="space-y-1.5">
                    {Object.entries(c.checks).map(([key, passed]) => (
                      <div key={key} className="check-item" style={{ padding: '6px 8px' }}>
                        <span
                          className="text-xs font-bold mr-2"
                          style={{ color: passed ? '#3a7d44' : '#c0392b' }}
                        >
                          {passed ? '✓' : '✗'}
                        </span>
                        <span className="text-xs" style={{ color: '#3a3a3a' }}>{CHECK_LABELS[key]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick info */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Details</div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Membership No.', c.membershipNo],
                      ['DBS expiry', c.dbsExpiry],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-1 border-b" style={{ borderColor: '#e8e3dd' }}>
                        <span style={{ color: '#6a655f' }}>{label}</span>
                        <span style={{ color: '#3a3a3a' }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
