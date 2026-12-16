import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Lock } from 'lucide-react'

const THEMES = [
  'Friendships', 'Self-esteem', 'Anxiety', 'Family',
  'Bullying', 'Loss / Bereavement', 'Anger', 'Confidence',
  'School worries', 'Home life', '+ more',
]

export default function Session() {
  const { code } = useParams()
  const navigate = useNavigate()

  const [attendance, setAttendance] = useState('attended')
  const [checkin, setCheckin]       = useState(null)
  const [themes, setThemes]         = useState(['Friendships', 'Self-esteem'])
  const [staffNote, setStaffNote]   = useState('')
  const [privateNote, setPrivateNote] = useState('')
  const [saved, setSaved]           = useState(false)

  const toggleTheme = (t) => {
    if (t === '+ more') return
    setThemes(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    )
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => navigate('/counsellorportal/counsellor/today'), 1200)
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/counsellorportal/counsellor/today">Today</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Session</span>
      </div>

      {/* Title row */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">{code || 'GRN-014'} · Session 4 of 8</h1>
          <p className="text-sm" style={{ color: '#6a655f' }}>Year 5 · Main issue: Friendships · 9:00 to 9:50</p>
        </div>
        <button
          className="btn-primary shrink-0"
          onClick={() => navigate('/counsellorportal/counsellor/disclosure')}
        >
          Record a disclosure
        </button>
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-5 gap-5">
        {/* Left: Attendance, check-in, themes, staff note */}
        <div className="col-span-3 card space-y-6">
          {/* Attendance */}
          <div>
            <label className="label text-base font-semibold mb-3">Attendance</label>
            <div className="flex gap-2">
              {['attended', 'missed', 'cancelled'].map(opt => (
                <button
                  key={opt}
                  className={`toggle-pill ${attendance === opt ? 'active' : ''}`}
                  onClick={() => setAttendance(opt)}
                >
                  {opt === 'cancelled' ? 'Cancelled by school' : opt.charAt(0).toUpperCase() + opt.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Check-in */}
          <div>
            <label className="label text-sm mb-3">Child's check-in: how are you feeling today?</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  className={`rating-circle ${checkin === n ? 'active' : ''}`}
                  onClick={() => setCheckin(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Themes */}
          <div>
            <label className="label text-sm mb-3">Themes today</label>
            <div className="flex flex-wrap gap-2">
              {THEMES.map(t => (
                <button
                  key={t}
                  className={`theme-pill ${themes.includes(t) ? 'active' : ''}`}
                  onClick={() => toggleTheme(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Staff note */}
          <div>
            <label className="label text-sm mb-2">Note for staff <span style={{ color: '#87aa6a', fontWeight: 400 }}>(shared with school)</span></label>
            <textarea
              className="textarea"
              rows={3}
              placeholder="Would benefit from a quiet lunchtime space this week"
              value={staffNote}
              onChange={e => setStaffNote(e.target.value)}
            />
          </div>
        </div>

        {/* Right: Private session notes */}
        <div className="col-span-2 card flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <label className="label text-base font-semibold mb-0">Session notes</label>
            <span className="flex items-center gap-1.5 text-xs" style={{ color: '#a0998f' }}>
              <Lock size={12} />
              Private: you and Nicole only
            </span>
          </div>

          <textarea
            className="textarea flex-1"
            rows={16}
            placeholder="Your private clinical notes go here…"
            value={privateNote}
            onChange={e => setPrivateNote(e.target.value)}
          />

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Notes save automatically and are never stored on this iPad.
          </p>

          <button
            className="btn-dark w-full py-3 text-sm"
            onClick={handleSave}
          >
            {saved ? '✓ Saved — returning to today…' : 'Save and close session'}
          </button>
        </div>
      </div>
    </div>
  )
}
