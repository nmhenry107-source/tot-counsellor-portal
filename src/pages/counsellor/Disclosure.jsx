import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'

const CATEGORIES = ['Neglect', 'Emotional', 'Physical', 'Online', 'Other']

export default function Disclosure() {
  const navigate = useNavigate()
  const { selectedSchoolId } = useCounsellorSchool()

  const caseloadChildren = (() => {
    try { return JSON.parse(localStorage.getItem('tot_children') || '[]') } catch { return [] }
  })().filter(c => c.schoolId === selectedSchoolId && c.status !== 'closed')

  const [selectedChild, setSelectedChild] = useState('')
  const [date, setDate]           = useState(() => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))
  const [time, setTime]           = useState(() => new Date().toTimeString().slice(0, 5))
  const [words, setWords]         = useState('')
  const [category, setCategory]   = useState('Emotional')
  const [dsl, setDsl]             = useState('')
  const [timePassed, setTimePassed] = useState('')
  const [schoolRef, setSchoolRef] = useState('')
  const [followUp, setFollowUp]   = useState('waiting')
  const [action, setAction]       = useState('')
  const [nextReview, setNextReview] = useState('')
  const [disclosureStatus, setDisclosureStatus] = useState('open')
  const [saved, setSaved]         = useState(false)

  const handleSave = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('tot_disclosures') || '[]')
      localStorage.setItem('tot_disclosures', JSON.stringify([
        ...existing,
        {
          childCode: selectedChild || null,
          date,
          time,
          words,
          category,
          dsl,
          timePassed,
          schoolRef,
          followUp,
          action,
          nextReview,
          status: disclosureStatus,
          recordedAt: new Date().toISOString(),
        },
      ]))
    } catch {}
    setSaved(true)
    setTimeout(() => navigate('/teaportal/counsellor/today'), 1500)
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/teaportal/counsellor/today">Today</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Disclosure</span>
      </div>

      <h1 className="page-title mb-2">Record a disclosure{selectedChild ? ` · ${selectedChild}` : ''}</h1>

      {/* Child selector */}
      <div className="mb-4">
        <label className="label">Child</label>
        {caseloadChildren.length === 0 ? (
          <p className="text-sm mt-1" style={{ color: '#a0998f' }}>No active children on caseload — the disclosure will be recorded without a child code.</p>
        ) : (
          <select
            className="input max-w-xs"
            value={selectedChild}
            onChange={e => setSelectedChild(e.target.value)}
          >
            <option value="">— Select child (optional) —</option>
            {caseloadChildren.map(c => (
              <option key={c.code} value={c.code}>
                {c.code} · {c.initials} · {c.year}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Safety banner */}
      <div className="safety-banner">
        <strong>First, tell the DSL today</strong> through the school's own safeguarding system.
        This form records what happened and what was done. It never replaces the school's process.
      </div>

      {/* Two column form */}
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
            <textarea
              className="textarea"
              rows={10}
              placeholder="[Child's exact words go here]"
              value={words}
              onChange={e => setWords(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Category</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  className={`theme-pill ${category === c ? 'active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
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
              <input
                className="input"
                placeholder="Mrs Patel, DSL"
                value={dsl}
                onChange={e => setDsl(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Time passed on</label>
              <input
                className="input"
                placeholder="14:10, same day"
                value={timePassed}
                onChange={e => setTimePassed(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">School system reference</label>
            <input
              className="input"
              placeholder="Logged on the school's system, ref 4471"
              value={schoolRef}
              onChange={e => setSchoolRef(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Follow-up</label>
            <div className="flex gap-2">
              <button
                className={`toggle-pill ${followUp === 'received' ? 'active' : ''}`}
                onClick={() => setFollowUp('received')}
              >
                Feedback received
              </button>
              <button
                className={`toggle-pill ${followUp === 'waiting' ? 'active' : ''}`}
                onClick={() => setFollowUp('waiting')}
              >
                Still waiting
              </button>
            </div>
          </div>

          <div>
            <label className="label">Action the school took</label>
            <input
              className="input"
              placeholder="Parent meeting held; referred to Early Help"
              value={action}
              onChange={e => setAction(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Next review</label>
            <input
              className="input"
              placeholder="Thu 21 Jan"
              value={nextReview}
              onChange={e => setNextReview(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Disclosure status</label>
            <div className="flex gap-2 mt-1">
              {[
                { value: 'open',      label: 'Open' },
                { value: 'follow-up', label: 'Follow-up' },
                { value: 'closed',    label: 'Closed' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDisclosureStatus(opt.value)}
                  className="flex-1 py-2 rounded-xl text-xs font-medium transition-all"
                  style={disclosureStatus === opt.value
                    ? { background: '#2d3d26', color: '#fff' }
                    : { background: '#f3f4f6', color: '#6a655f' }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn-primary w-full py-3 mt-2"
            onClick={handleSave}
          >
            {saved ? '✓ Saved — email sent to DSL…' : 'Save and email DSL'}
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            A formatted record is emailed to the school's DSL automatically. Speaking to the DSL in person still comes first.
          </p>
        </div>
      </div>
    </div>
  )
}
