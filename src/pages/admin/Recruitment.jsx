import { useState, useRef } from 'react'

const STAGES = [
  { label: 'New',               count: 0, highlight: false },
  { label: 'Call booked',       count: 0, highlight: false },
  { label: 'Interview',         count: 0, highlight: true  },
  { label: 'Checks in progress',count: 0, highlight: false },
  { label: 'Ready to place',    count: 0, highlight: false },
]

const CHECKS = [
  'Photo ID seen and copy uploaded',
  'Right to work in the UK',
  'Qualification certificates seen',
  'Membership checked on the BACP or UKCP register',
  'Enhanced DBS number and date',
  'Two references received',
  'Safeguarding training certificate',
  'Professional indemnity insurance',
  'Contract signed',
]

const APPLICANT = {
  name: 'Jordan M.',
  stage: 'Interview',
  date: '14 Jan',
  email: '[email from application]',
  phone: '[phone]',
  qualification: 'Diploma in counselling',
  membership: 'BACP Registered',
  experience: '3 to 5 years',
  areas: 'East London, Essex · Tue, Thu',
  cvDate: '8 January',
}

export default function Recruitment() {
  const [ticked, setTicked]       = useState([0, 1, 2])
  const [notes, setNotes]         = useState('')
  const [signedOff, setSignedOff] = useState(false)
  const [cvFile, setCvFile]       = useState(null)
  const [cvEmailSent, setCvEmailSent] = useState(false)
  const [cvError, setCvError]     = useState(null)
  const fileInputRef = useRef(null)

  const MAX_CV_MB = 10

  const handleCvUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_CV_MB * 1024 * 1024) {
      setCvError(`That file is ${(file.size / (1024 * 1024)).toFixed(0)} MB — CVs must be under ${MAX_CV_MB} MB. Please export as a compressed PDF and try again.`)
      e.target.value = ''
      return
    }
    setCvError(null)
    setCvFile(file.name)
    setCvEmailSent(true)
  }

  const toggleCheck = (i) => {
    setTicked(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    )
  }

  const allTicked = ticked.length === CHECKS.length

  return (
    <div>
      <h1 className="page-title">Recruitment</h1>
      <p className="page-subtitle">Applications from the website land here automatically</p>

      {/* Stage tiles */}
      <div className="grid grid-cols-5 gap-3 mb-6">
        {STAGES.map(s => (
          <div key={s.label} className={`kpi-tile ${s.highlight ? 'highlight' : ''}`}>
            <div className="kpi-label">{s.label}</div>
            <div className="kpi-value">[{s.count}]</div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div className="grid grid-cols-5 gap-5">
        {/* Applicant card */}
        <div className="col-span-3 card space-y-4">
          <div className="flex items-start justify-between">
            <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              {APPLICANT.name}
            </h2>
            <span className="badge-green">{APPLICANT.stage} · {APPLICANT.date}</span>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <div style={{ color: '#a0998f' }}>Email</div>
              <div className="font-medium" style={{ color: '#2d3d26' }}>{APPLICANT.email}</div>
            </div>
            <div>
              <div style={{ color: '#a0998f' }}>Phone</div>
              <div className="font-medium" style={{ color: '#2d3d26' }}>{APPLICANT.phone}</div>
            </div>
            <div>
              <div style={{ color: '#a0998f' }}>Qualification</div>
              <div className="font-semibold" style={{ color: '#2d3d26' }}>{APPLICANT.qualification}</div>
            </div>
            <div>
              <div style={{ color: '#a0998f' }}>Membership</div>
              <div className="font-semibold" style={{ color: '#2d3d26' }}>{APPLICANT.membership}</div>
            </div>
            <div>
              <div style={{ color: '#a0998f' }}>Experience with young people</div>
              <div className="font-semibold" style={{ color: '#2d3d26' }}>{APPLICANT.experience}</div>
            </div>
            <div>
              <div style={{ color: '#a0998f' }}>Areas and days</div>
              <div className="font-semibold" style={{ color: '#2d3d26' }}>{APPLICANT.areas}</div>
            </div>
          </div>

          {/* CV upload */}
          <div
            className="rounded-xl px-4 py-3"
            style={{ background: '#faf6f0', border: '1px solid #e8e0d4' }}
          >
            {cvFile ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium" style={{ color: '#2d3d26' }}>✓ CV uploaded</div>
                    <div className="text-xs" style={{ color: '#6a655f' }}>{cvFile}</div>
                  </div>
                  <button
                    className="text-xs font-medium"
                    style={{ color: '#87aa6a' }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace
                  </button>
                </div>
                {cvEmailSent && (
                  <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#eef4e8', color: '#2d3d26' }}>
                    Confirmation email sent to {APPLICANT.email || 'applicant'} — we have received your CV.
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium" style={{ color: '#2d3d26' }}>CV</div>
                  <div className="text-xs" style={{ color: '#a0998f' }}>No CV uploaded yet</div>
                </div>
                <button
                  className="btn-dark text-xs py-2 px-4"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload CV
                </button>
              </div>
            )}
            {cvError && (
              <div className="mt-2 rounded-lg px-3 py-2 text-xs" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fca5a5' }}>
                {cvError}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.pages,.odt,.rtf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              style={{ display: 'none' }}
              onChange={handleCvUpload}
            />
          </div>

          {/* Interview notes */}
          <div>
            <label className="label">Interview notes</label>
            <textarea
              className="textarea"
              rows={6}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Notes from the interview…"
            />
          </div>
        </div>

        {/* Checks before placing */}
        <div className="col-span-2 card space-y-3">
          <div>
            <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Checks before placing
            </h2>
            <p className="text-xs mt-1" style={{ color: '#6a655f' }}>
              Tick each one at interview, and add the document or reference number.
            </p>
          </div>

          <div className="space-y-2">
            {CHECKS.map((c, i) => (
              <div key={i} className="check-item">
                <input
                  type="checkbox"
                  checked={ticked.includes(i)}
                  onChange={() => toggleCheck(i)}
                />
                <span className="check-label">{c}</span>
              </div>
            ))}
          </div>

          <button
            className="btn-primary w-full py-3 mt-2"
            disabled={!allTicked && !signedOff}
            style={
              allTicked || signedOff
                ? {}
                : { opacity: 0.5, cursor: 'not-allowed' }
            }
            onClick={() => setSignedOff(true)}
          >
            {signedOff ? '✓ Signed off: ready to place' : 'Sign off: ready to place'}
          </button>

          <p className="text-xs" style={{ color: '#a0998f' }}>
            Sign-off unlocks once every check is ticked. ID copies are kept securely and deleted when no longer needed.
          </p>
        </div>
      </div>
    </div>
  )
}
