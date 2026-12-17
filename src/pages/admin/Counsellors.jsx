import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const SUPABASE_URL     = 'https://pnmrpazsxcovzsgwwhfz.supabase.co'
const SUPABASE_FN_URL  = `${SUPABASE_URL}/functions/v1/send-counsellor-invite`
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBubXJwYXpzeGNvdnpzZ3d3aGZ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MTk2NDYsImV4cCI6MjA5MzE5NTY0Nn0.IWRg02Z1eFAsHvpF9jNDFCmCwqmDJ9bNbC5WVmo62Bg'

const CHECK_LABELS = {
  dbs: 'DBS check', insurance: 'Professional insurance', references: 'References',
  qualification: 'Qualification verified', membership: 'Professional membership',
}

function getStored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback } catch { return fallback }
}

// Merge two counsellor arrays by email, preferring the richer record
function mergeByEmail(a, b) {
  const map = {}
  ;[...a, ...b].forEach(c => {
    if (!map[c.email] || c.source === 'invite') map[c.email] = c
  })
  return Object.values(map)
}

export default function AdminCounsellors() {
  const [inviteCounsellors, setInviteCounsellors] = useState([])
  const [recCounsellors,    setRecCounsellors]    = useState(() => getStored('tot_placed_counsellors', []))
  const [schoolsByEmail,    setSchoolsByEmail]    = useState({})
  const [loading,  setLoading]  = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [editing,  setEditing]  = useState(null)   // counsellor id being edited
  const [editVals, setEditVals] = useState({})
  const [saving,   setSaving]   = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [fname,    setFname]    = useState('')
  const [femail,   setFemail]   = useState('')
  const [finvited, setFinvited] = useState(false)
  const [fsending, setFsending] = useState(false)
  const [ferror,   setFerror]   = useState('')

  // Fetch invited counsellors + placed counsellors + school assignments from Supabase
  useEffect(() => {
    Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/counsellor_invites?order=created_at.desc`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
      }).then(r => r.json()),
      supabase ? supabase.from('schools').select('id, name, counsellor_email').then(({ data }) => data || []) : Promise.resolve([]),
      supabase ? supabase.from('counsellors').select('id, name, email, school_id').then(({ data }) => data || []) : Promise.resolve([]),
    ])
      .then(([rows, schoolRows, placedRows]) => {
        // Build email → school names map from schools table
        const byEmail = {}
        schoolRows.forEach(s => {
          if (s.counsellor_email) {
            if (!byEmail[s.counsellor_email]) byEmail[s.counsellor_email] = []
            byEmail[s.counsellor_email].push(s.name)
          }
        })
        setSchoolsByEmail(byEmail)

        // Add counsellors from counsellors table who aren't in counsellor_invites
        const inviteEmails = new Set(rows.map(r => r.email))
        const extraCounsellors = placedRows
          .filter(r => r.email && !inviteEmails.has(r.email))
          .map(r => ({
            id:            r.id,
            source:        'placed',
            name:          r.name || r.email,
            initials:      (r.name || r.email).split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
            email:         r.email,
            membership: '—', membershipNo: '—', dbsNumber: '—', dbsExpiry: '—',
            schools: [], activeCaseload: 0, lastSupervision: '—', nextSupervision: '—',
            supervisionHours: 0, supervisionAllowance: 1,
            status: 'Active',
            checks: { dbs: false, insurance: false, references: false, qualification: false, membership: false },
          }))

        setInviteCounsellors([...rows.map(r => ({
          id:            r.id,
          source:        'invite',
          name:          r.name,
          initials:      r.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
          email:         r.email,
          membership:    r.membership    || '—',
          membershipNo:  r.membership_number || '—',
          dbsNumber:     r.dbs_number    || '—',
          dbsExpiry:     r.dbs_expiry    || '—',
          schools:       [],
          activeCaseload: 0,
          lastSupervision: '—',
          nextSupervision: '—',
          supervisionHours: 0,
          supervisionAllowance: 1,
          status: byEmail[r.email]?.length ? 'Active' : (r.status === 'completed' ? 'Ready to place' : 'Invited — awaiting details'),
          checks: { dbs: !!r.dbs_number, insurance: false, references: false, qualification: false, membership: !!r.membership },
        })), ...extraCounsellors])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Also watch localStorage for recruitment-moved counsellors (updated by Recruitment page)
  useEffect(() => {
    const sync = () => setRecCounsellors(getStored('tot_placed_counsellors', []))
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const counsellors = mergeByEmail(inviteCounsellors, recCounsellors)

  // Build assigned-schools lookup from Supabase data
  const assignedSchools = (counsellor) => {
    const names = schoolsByEmail[counsellor.email] || []
    return names.map(n => ({ name: n }))
  }

  const openForm = () => { setFname(''); setFemail(''); setFinvited(false); setFerror(''); setShowForm(true) }

  const sendInvite = async () => {
    if (!fname.trim() || !femail.trim()) return
    setFsending(true); setFerror('')
    try {
      const res  = await fetch(SUPABASE_FN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY },
        body: JSON.stringify({ name: fname.trim(), email: femail.trim() }),
      })
      const data = await res.json()
      if (!res.ok) { setFerror(data.error || 'Failed to send invite'); setFsending(false); return }
      setFinvited(true)
      setFsending(false)
      // Refresh invite list from Supabase
      fetch(`${SUPABASE_URL}/rest/v1/counsellor_invites?order=created_at.desc`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` }
      }).then(r => r.json()).then(rows => {
        setInviteCounsellors(rows.map(r => ({
          id: r.id, source: 'invite',
          name: r.name,
          initials: r.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
          email: r.email,
          membership: r.membership || '—', membershipNo: r.membership_number || '—',
          dbsNumber: r.dbs_number || '—', dbsExpiry: r.dbs_expiry || '—',
          schools: [], activeCaseload: 0, lastSupervision: '—', nextSupervision: '—',
          supervisionHours: 0, supervisionAllowance: 1,
          status: schoolsByEmail[r.email]?.length ? 'Active' : (r.status === 'completed' ? 'Ready to place' : 'Invited — awaiting details'),
          checks: { dbs: !!r.dbs_number, insurance: false, references: false, qualification: false, membership: !!r.membership },
        })))
      })
      setTimeout(() => setShowForm(false), 1500)
    } catch {
      setFerror('Network error — please try again')
      setFsending(false)
    }
  }

  const openEdit = (c) => {
    setEditing(c.id)
    setEditVals({
      dbsNumber:    c.dbsNumber  === '—' ? '' : c.dbsNumber,
      dbsExpiry:    c.dbsExpiry  === '—' ? '' : c.dbsExpiry,
      membership:   c.membership === '—' ? '' : c.membership,
      membershipNo: c.membershipNo === '—' ? '' : c.membershipNo,
      checks: { ...c.checks },
    })
  }

  const saveEdit = async (c) => {
    setSaving(true)
    if (c.source === 'invite') {
      // Parse the uuid from id (inv_<uuid>)
      const uuid = String(c.id).replace('inv_', '')
      await fetch(`${SUPABASE_URL}/rest/v1/counsellor_invites?id=eq.${uuid}`, {
        method: 'PATCH',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ dbs_number: editVals.dbsNumber || null, dbs_expiry: editVals.dbsExpiry || null, membership: editVals.membership || null, membership_number: editVals.membershipNo || null }),
      })
      setInviteCounsellors(prev => prev.map(x => x.id !== c.id ? x : { ...x, dbsNumber: editVals.dbsNumber || '—', dbsExpiry: editVals.dbsExpiry || '—', membership: editVals.membership || '—', membershipNo: editVals.membershipNo || '—', checks: { ...editVals.checks } }))
    } else {
      const updated = recCounsellors.map(x => x.id !== c.id ? x : { ...x, dbsNumber: editVals.dbsNumber || '—', dbsExpiry: editVals.dbsExpiry || '—', membership: editVals.membership || '—', membershipNo: editVals.membershipNo || '—', checks: { ...editVals.checks } })
      setRecCounsellors(updated)
      localStorage.setItem('tot_placed_counsellors', JSON.stringify(updated))
    }
    setSaving(false)
    setEditing(null)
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
            <div className="text-sm text-center py-2" style={{ color: '#3a7d44' }}>✓ Invite email sent to {femail}</div>
          ) : (
            <>
              <p className="text-xs mb-4" style={{ color: '#6a655f' }}>
                The counsellor will receive an email with a link to complete their DBS and membership details.
              </p>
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
              {ferror && <div className="mb-3 rounded-xl px-3 py-2 text-xs" style={{ background: '#fef2f2', color: '#991b1b' }}>{ferror}</div>}
              <div className="flex gap-3">
                <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={sendInvite} disabled={fsending}>
                  {fsending ? 'Sending…' : 'Send invite'}
                </button>
                <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </>
          )}
        </div>
      )}

      {loading && <p className="text-sm" style={{ color: '#a0998f' }}>Loading counsellors…</p>}

      {!loading && counsellors.length === 0 && (
        <div className="card text-center py-10">
          <p className="text-sm" style={{ color: '#a0998f' }}>No counsellors yet. Invite one above, or mark an applicant as Ready to place in Recruitment.</p>
        </div>
      )}

      <div className="space-y-4">
        {counsellors.map(c => (
          <div key={c.id} className="card">
            <div className="flex items-start gap-4">
              <div
                className="rounded-full flex items-center justify-center shrink-0 font-bold text-sm"
                style={{ width: 44, height: 44, background: '#c6d9b5', color: '#2d3d26' }}
              >
                {c.initials}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-semibold text-sm" style={{ color: '#2d3d26' }}>{c.name}</span>
                  <span className={
                    c.status === 'Ready to place' ? 'badge-green' :
                    c.status === 'Active' ? 'badge-green' : 'badge-amber'
                  }>{c.status}</span>
                  {c.source === 'recruitment' && (
                    <span className="text-xs rounded-full px-2 py-0.5" style={{ background: '#fdf4e7', color: '#92400e' }}>From recruitment</span>
                  )}
                </div>
                <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>
                  {c.email}
                  {c.membership !== '—' && ` · ${c.membership}`}
                  {c.membershipNo !== '—' && ` · ${c.membershipNo}`}
                </div>
                {c.dbsNumber !== '—' && (
                  <div className="text-xs mt-0.5" style={{ color: '#a0998f' }}>DBS: {c.dbsNumber}{c.dbsExpiry !== '—' ? ` (expires ${c.dbsExpiry})` : ''}</div>
                )}
                {(() => {
                  const mySchools = assignedSchools(c)
                  return mySchools.length > 0 ? (
                    <div className="text-xs mt-1" style={{ color: '#3a7d44', fontWeight: 500 }}>
                      📍 {mySchools.map(s => s.name).join(', ')}
                    </div>
                  ) : (
                    <div className="text-xs mt-1" style={{ color: '#a0998f' }}>Not yet assigned to a school</div>
                  )
                })()}
              </div>
              <div className="flex gap-3 items-center">
                <button
                  onClick={() => { openEdit(c); setExpanded(c.id) }}
                  className="text-xs font-medium"
                  style={{ color: '#87aa6a' }}
                >
                  Edit
                </button>
                <button
                  onClick={() => { setEditing(null); setExpanded(expanded === c.id ? null : c.id) }}
                  className="text-xs font-medium transition-colors"
                  style={{ color: '#e8683c' }}
                >
                  {expanded === c.id ? 'Close ↑' : 'View ↓'}
                </button>
              </div>
            </div>

            {expanded === c.id && editing === c.id && (
              <div className="mt-4 pt-4 border-t" style={{ borderColor: '#e8e3dd' }}>
                <div className="text-xs font-semibold mb-3" style={{ color: '#2d3d26' }}>Edit counsellor details</div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {[
                    ['DBS number', 'dbsNumber', 'text', 'e.g. 001234567890'],
                    ['DBS expiry', 'dbsExpiry', 'date', ''],
                    ['Professional membership', 'membership', 'text', 'e.g. BACP'],
                    ['Membership number', 'membershipNo', 'text', 'e.g. 123456'],
                  ].map(([label, key, type, placeholder]) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <input
                        className="input"
                        type={type}
                        placeholder={placeholder}
                        value={editVals[key] || ''}
                        onChange={e => setEditVals(v => ({ ...v, [key]: e.target.value }))}
                      />
                    </div>
                  ))}
                </div>
                <div className="mb-4">
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Compliance checks</div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(CHECK_LABELS).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: '#3a3a3a' }}>
                        <input
                          type="checkbox"
                          checked={!!(editVals.checks?.[key])}
                          onChange={e => setEditVals(v => ({ ...v, checks: { ...v.checks, [key]: e.target.checked } }))}
                          className="rounded"
                          style={{ accentColor: '#3a7d44', width: 14, height: 14 }}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button className="btn-primary text-sm px-5 py-2 rounded-xl" onClick={() => saveEdit(c)} disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                  <button className="btn-outline text-sm px-5 py-2 rounded-xl" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </div>
            )}

            {expanded === c.id && editing !== c.id && (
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
                        onChange={() => {}}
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
                        <span className="text-xs font-bold mr-2" style={{ color: passed ? '#3a7d44' : '#c0392b' }}>
                          {passed ? '✓' : '✗'}
                        </span>
                        <span className="text-xs" style={{ color: '#3a3a3a' }}>{CHECK_LABELS[key]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div className="text-xs font-semibold mb-2" style={{ color: '#2d3d26' }}>Details</div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Assigned school(s)', (() => { const ms = assignedSchools(c); return ms.length ? ms.map(s => s.name).join(', ') : 'None' })()],
                      ['Membership', c.membership],
                      ['Membership No.', c.membershipNo],
                      ['DBS number', c.dbsNumber],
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
