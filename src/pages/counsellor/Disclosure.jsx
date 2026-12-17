import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'
import { getDisclosures as fetchDisclosures, saveDisclosure, getChildren } from '../../lib/children'

const CATEGORIES = ['Neglect', 'Emotional', 'Physical', 'Online', 'Other']

export default function Disclosure() {
  const navigate = useNavigate()
  const location = useLocation()
  const { selectedSchoolId } = useCounsellorSchool()

  const params     = new URLSearchParams(location.search)
  const editId     = params.get('id') || null
  const preChild   = params.get('childCode') || ''
  const isEdit     = !!editId

  const [existing, setExisting]           = useState(null)
  const [caseloadChildren, setCaseloadChildren] = useState([])

  useEffect(() => {
    getChildren(selectedSchoolId).then(kids =>
      setCaseloadChildren(kids.filter(c => c.status !== 'closed'))
    )
    if (isEdit) {
      fetchDisclosures(selectedSchoolId).then(list => {
        const rec = list.find(d => d.id === editId)
        if (rec) setExisting(rec)
      })
    }
  }, [selectedSchoolId, editId, isEdit])

  const [selectedChild, setSelectedChild] = useState(preChild)
  const [date, setDate]         = useState(new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))
  const [time, setTime]         = useState(new Date().toTimeString().slice(0, 5))
  const [words, setWords]       = useState('')
  const [category, setCategory] = useState('Emotional')
  const [dsl, setDsl]           = useState('')
  const [timePassed, setTimePassed] = useState('')
  const [followUp, setFollowUp] = useState('waiting')
  const [action, setAction]     = useState('')
  const [actionSteps, setActionSteps] = useState('')
  const [nextReview, setNextReview]   = useState('')
  const [disclosureStatus, setDisclosureStatus] = useState('open')
  const [saved, setSaved]       = useState(false)

  // Populate form when existing record loads
  useEffect(() => {
    if (!existing) return
    setSelectedChild(existing.childCode || '')
    setDate(existing.date || '')
    setTime(existing.time || '')
    setWords(existing.words || '')
    setCategory(existing.category || 'Emotional')
    setDsl(existing.dsl || '')
    setTimePassed(existing.timePassed || '')
    setFollowUp(existing.followUp || 'waiting')
    setAction(existing.action || '')
    setActionSteps(existing.actionSteps || '')
    setNextReview(existing.nextReview || '')
    setDisclosureStatus(existing.status || 'open')
  }, [existing])

  const backTo = existing?.childCode
    ? `/counsellorportal/counsellor/caseload/${existing.childCode}`
    : '/counsellorportal/counsellor/disclosures'

  const handleSave = async () => {
    const record = {
      id: existing?.id || Date.now().toString(),
      schoolId: selectedSchoolId,
      childCode: selectedChild || null,
      date, time, words, category, dsl, timePassed,
      followUp, action, actionSteps, nextReview,
      status: disclosureStatus,
    }
    await saveDisclosure(record)
    setSaved(true)
    setTimeout(() => navigate(backTo), 1200)
  }

  return (
    <div>
      <div className="breadcrumb">
        {isEdit ? (
          <>
            <Link to="/counsellorportal/counsellor/disclosures">Disclosures</Link>
            <span>/</span>
            <span style={{ color: '#3a3a3a' }}>Edit disclosure</span>
          </>
        ) : (
          <>
            <Link to="/counsellorportal/counsellor/disclosures">Disclosures</Link>
            <span>/</span>
            <span style={{ color: '#3a3a3a' }}>Record disclosure</span>
          </>
        )}
      </div>

      <h1 className="page-title mb-2">
        {isEdit ? 'Edit disclosure' : 'Record a disclosure'}
        {selectedChild ? ` · ${selectedChild}` : ''}
      </h1>

      {/* Child selector — only show when creating */}
      {!isEdit && (
        <div className="mb-4">
          <label className="label">Child</label>
          {caseloadChildren.length === 0 ? (
            <p className="text-sm mt-1" style={{ color: '#a0998f' }}>No active children on caseload — the disclosure will be recorded without a child code.</p>
          ) : (
            <select className="input max-w-xs" value={selectedChild} onChange={e => setSelectedChild(e.target.value)}>
              <option value="">— Select child (optional) —</option>
              {caseloadChildren.map(c => (
                <option key={c.code} value={c.code}>{c.code} · {c.initials} · {c.year}</option>
              ))}
            </select>
          )}
        </div>
      )}

      <div className="safety-banner">
        <strong>First, tell the DSL today</strong> through the school's own safeguarding system.
        This form records what happened and what was done. It never replaces the school's process.
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Left: What was said */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            What was said
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input className="input" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="label">Time</label>
              <input className="input" value={time} onChange={e => setTime(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">The child's words, as they said them</label>
            <textarea className="textarea" rows={10} placeholder="[Child's exact words go here]"
              value={words} onChange={e => setWords(e.target.value)} />
          </div>

          <div>
            <label className="label">Category</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CATEGORIES.map(c => (
                <button key={c} className={`theme-pill ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: What happened next */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            What happened next
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Passed to (DSL)</label>
              <input className="input" placeholder="Mrs Patel, DSL" value={dsl} onChange={e => setDsl(e.target.value)} />
            </div>
            <div>
              <label className="label">Time passed on</label>
              <input className="input" placeholder="14:10, same day" value={timePassed} onChange={e => setTimePassed(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="label">Follow-up</label>
            <div className="flex gap-2">
              {[['received','Feedback received'],['waiting','Still waiting']].map(([v, l]) => (
                <button key={v} className={`toggle-pill ${followUp === v ? 'active' : ''}`} onClick={() => setFollowUp(v)}>{l}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Action the school took</label>
            <input className="input" placeholder="Parent meeting held; referred to Early Help"
              value={action} onChange={e => setAction(e.target.value)} />
          </div>

          <div>
            <label className="label">Action steps taken</label>
            <textarea className="textarea" rows={3}
              placeholder="Detail the steps taken following this disclosure — who was contacted, what was agreed, any referrals made…"
              value={actionSteps} onChange={e => setActionSteps(e.target.value)} />
          </div>

          <div>
            <label className="label">Next review</label>
            <input className="input" placeholder="Thu 21 Jan" value={nextReview} onChange={e => setNextReview(e.target.value)} />
          </div>

          <div>
            <label className="label">Disclosure status</label>
            <div className="flex gap-2 mt-1">
              {[['open','Open'],['follow-up','Follow-up'],['closed','Closed']].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setDisclosureStatus(v)}
                  className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
                  style={disclosureStatus === v ? { background: '#2d3d26', color: '#fff' } : { background: '#f3f4f6', color: '#6a655f' }}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button className="btn-primary w-full py-3 mt-2" onClick={handleSave}>
            {saved ? '✓ Saved' : isEdit ? 'Save changes' : 'Save disclosure'}
          </button>

          <button
            type="button"
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
            style={{ background: '#fef9ec', color: '#78350f', border: '1.5px solid #fbbf24' }}
            onClick={() => {
              const subject = encodeURIComponent(`Safeguarding disclosure — ${selectedChild || 'unknown child'} — ${date}`)
              const body = encodeURIComponent(
                `Dear ${dsl || '[DSL name]'},\n\nPlease find below the record of a safeguarding disclosure made today.\n\nCHILD CODE: ${selectedChild || '—'}\nDATE: ${date}  TIME: ${time}\nCATEGORY: ${category}\n\nWHAT THE CHILD SAID:\n${words || '[not recorded]'}\n\nTIME PASSED TO DSL: ${timePassed || '—'}\nACTION TAKEN: ${action || '—'}\n${actionSteps ? `ACTION STEPS:\n${actionSteps}\n` : ''}NEXT REVIEW: ${nextReview || '—'}\n\nThis record has been saved in the TOT counselling portal.\n\nKind regards`
              )
              window.location.href = `mailto:?subject=${subject}&body=${body}`
            }}
          >
            ✉ Email this record to the DSL
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Speaking to the DSL in person always comes first. The email button opens your mail app with this record pre-filled.
          </p>
        </div>
      </div>
    </div>
  )
}
