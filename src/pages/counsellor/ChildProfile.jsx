import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Copy, Check, Download, Send } from 'lucide-react'

const MOCK_SESSION_NOTES = [
  { date: '3 Dec 2025', text: 'Child settled well. Explored worries around friendships using the anxiety thermometer. Identified a trusted friend in class. Set goal to say hello to one person at lunch.' },
  { date: '10 Dec 2025', text: 'Child reported the lunch goal went well twice. Mood slightly lower this week — mentioned an argument with a friend. Normalised conflict and practised calming breathing together.' },
  { date: '7 Jan 2026', text: 'Post-holiday session. Child seemed more anxious. Spent time grounding and exploring what felt different. Good engagement with the worry tree activity.' },
  { date: '14 Jan 2026', text: 'Positive session. Child shared they made a new friend. Visibly happier. Reviewed goal progress (self-rated 5/10 → working towards 7). Introduced the feelings dial.' },
]

const CHILD = {
  code: 'GRN-014',
  initials: 'A.B.',
  age: 9,
  year: 'Year 5',
  sex: 'Female',
  send: 'SEN support',
  pupilPremium: 'Yes',
  lookedAfter: 'No',
  youngCarerEal: 'No / No',
  consent: true,
  referredBy: 'Class teacher',
  referralDate: '24 Nov',
  waitingTime: '9 days',
  issues: ['Friendships', 'Self-esteem'],
  sessionTotal: 8,
  sessionsAttended: 4,
  sessionsMissed: 0,
  sessionsRemaining: 4,
  progressNoteDate: '12 Feb',
  status: 'open',
  wellbeingBefore: 18,
  wellbeingAfter: null,
  goalProgress: { before: 2, after: 5, goal: '"Join in at lunchtime"' },
  childRating: { before: 2, after: 3 },
  attendanceBefore: 86,
  behaviourBefore: 5,
}

function SummaryCard({ title, subtitle, autoText, placeholder }) {
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sent, setSent] = useState(false)

  const generate = () => { setText(autoText); setEditing(true) }

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const send = () => { setSent(true); setEditing(false) }

  return (
    <div className="card">
      <div className="flex items-start justify-between mb-1">
        <div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>{title}</h2>
          <p className="text-xs mt-0.5" style={{ color: '#a0998f' }}>{subtitle}</p>
        </div>
        {sent && (
          <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: '#eef4e8', color: '#2d3d26' }}>Sent to school</span>
        )}
      </div>

      {!editing && !text && (
        <div className="mt-4 rounded-xl p-4 text-center" style={{ background: '#faf6f0', border: '1.5px dashed #d1c9be' }}>
          <p className="text-sm mb-3" style={{ color: '#6a655f' }}>No summary yet. Auto-generate from session notes and referral information, or write your own.</p>
          <div className="flex gap-2 justify-center">
            <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={generate}>Auto-generate</button>
            <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(true)}>Write from scratch</button>
          </div>
        </div>
      )}

      {(editing || text) && (
        <div className="mt-4">
          {editing ? (
            <>
              <textarea
                className="w-full text-sm rounded-xl p-3 resize-y"
                style={{ border: '1.5px solid #c6d9b5', background: 'white', color: '#3a3a3a', minHeight: 260, lineHeight: 1.7 }}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={placeholder}
              />
              <div className="flex gap-2 mt-3 flex-wrap">
                <button className="btn-primary text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(false)}>Save draft</button>
                <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={generate}>Re-generate</button>
              </div>
            </>
          ) : (
            <div className="rounded-xl p-4 text-sm whitespace-pre-wrap" style={{ background: '#faf6f0', color: '#3a3a3a', lineHeight: 1.7 }}>
              {text}
            </div>
          )}

          {!editing && (
            <div className="flex gap-2 mt-3 flex-wrap">
              <button className="btn-outline text-xs px-4 py-2 rounded-xl" onClick={() => setEditing(true)}>Edit</button>
              <button
                className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-medium transition-all"
                style={{ background: copied ? '#eef4e8' : '#f3f4f6', color: copied ? '#2d3d26' : '#6a655f' }}
                onClick={copy}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy text'}
              </button>
              <button
                className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-medium"
                style={{ background: '#f3f4f6', color: '#6a655f' }}
                onClick={() => alert('PDF download — coming soon')}
              >
                <Download size={12} /> Download PDF
              </button>
              {!sent && (
                <button
                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl font-semibold"
                  style={{ background: '#2d3d26', color: 'white' }}
                  onClick={send}
                >
                  <Send size={12} /> Send to school
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ChildProfile() {
  const { code } = useParams()
  const navigate = useNavigate()
  const child = { ...CHILD, code: code || CHILD.code }

  const dots = Array.from({ length: child.sessionTotal }, (_, i) => ({
    attended: i < child.sessionsAttended,
  }))

  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const halfTermAutoText = `HALF-TERM COUNSELLING SUMMARY
${child.code} | ${child.year} | Term: Spring 2026
Referring teacher: ${child.referredBy} | Referral date: ${child.referralDate}
Prepared: ${today}

ATTENDANCE
${child.sessionsAttended} of ${child.sessionTotal} sessions attended (${child.sessionsMissed} missed). Waiting time from referral to first session: ${child.waitingTime}.

PRESENTING CONCERNS
Referred for: ${child.issues.join(', ')}.

Referral notes: Child has been showing signs of anxiety around friendships and self-esteem. Teacher reported difficulty settling socially within the class. Parents were informed and gave full consent prior to the first session.

SESSION FOCUS (Sessions 1–${child.sessionsAttended})
${MOCK_SESSION_NOTES.map((n, i) => `Session ${i + 1} (${n.date}): ${n.text}`).join('\n\n')}

MID-POINT OUTCOMES
Opening wellbeing score: ${child.wellbeingBefore}/40
Goal — ${child.goalProgress.goal}: ${child.goalProgress.before}/10 (opening) → ${child.goalProgress.after}/10 (current)
Child's own rating ("I feel better able to cope"): ${child.childRating.before}/5 → ${child.childRating.after}/5

COUNSELLOR'S ASSESSMENT
[Add your mid-point clinical summary here — progress made, areas of focus, any concerns]

NEXT STEPS
[Outline planned focus for the remaining sessions]

This report is for school use only and contains no identifying personal information beyond the pupil code. It is not for sharing outside the school without parental consent.`

  const closingAutoText = `CLOSING COUNSELLING SUMMARY
${child.code} | ${child.year} | Term: Spring 2026
Referring teacher: ${child.referredBy} | Referral date: ${child.referralDate}
Case closed: ${today}

ATTENDANCE
${child.sessionsAttended} of ${child.sessionTotal} sessions attended (${child.sessionsMissed} missed).

PRESENTING CONCERNS
${child.issues.join(', ')}.

CLINICAL NARRATIVE
${MOCK_SESSION_NOTES.map((n, i) => `Session ${i + 1} (${n.date}): ${n.text}`).join('\n\n')}

OUTCOMES
Opening wellbeing score: ${child.wellbeingBefore}/40 → Closing score: [to complete at final session]
Goal — ${child.goalProgress.goal}: ${child.goalProgress.before}/10 → ${child.goalProgress.after}/10
Child's own rating: ${child.childRating.before}/5 → ${child.childRating.after}/5

SCHOOL DATA
Attendance before counselling: ${child.attendanceBefore}% → After: [to be completed by school]
Behaviour incidents before: ${child.behaviourBefore} → After: [to be completed by school]

COUNSELLOR'S CLOSING ASSESSMENT
[Add your clinical summary — what changed, what was achieved, any ongoing concerns]

RECOMMENDATIONS
[Outline any follow-up support recommended — e.g. continued check-ins with form tutor, referral to CAMHS, pastoral monitoring]

SAFEGUARDING
No disclosures were made during this episode of counselling. / [Or: One disclosure was made on [date] and was handled in line with the school's safeguarding policy.]

This report is for school use only. It is not for sharing outside the school without parental consent.`

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/teaportal/counsellor/caseload">My caseload</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Child profile</span>
      </div>

      {/* Title row */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">{child.code} · {child.initials}</h1>
        <span
          className="px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: '#eef4e8', color: '#2d3d26', border: '1.5px solid #c6d9b5' }}
        >
          Open · {child.sessionsAttended} of {child.sessionTotal} sessions
        </span>
      </div>

      <div className="grid grid-cols-5 gap-5">
        {/* Left: About */}
        <div className="col-span-2 card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            About
          </h2>
          <table className="w-full text-sm">
            <tbody className="divide-y" style={{ '--tw-divide-opacity': 1 }}>
              {[
                ['Age', child.age],
                ['Year group', child.year],
                ['Sex', child.sex],
                ['SEND', child.send],
                ['Pupil Premium', child.pupilPremium],
                ['Looked-after', child.lookedAfter],
                ['Young carer / EAL', child.youngCarerEal],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>{label}</td>
                  <td className="py-2.5 font-medium text-right" style={{ color: '#2d3d26' }}>{value}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>Consent received</td>
                <td className="py-2.5 text-right">
                  <div className="flex justify-end gap-2">
                    <span
                      className="px-3 py-0.5 rounded-full text-xs font-medium"
                      style={{ background: '#2d3d26', color: 'white' }}
                    >Yes</span>
                    <span
                      className="px-3 py-0.5 rounded-full text-xs font-medium border"
                      style={{ borderColor: '#d1c9be', color: '#a0998f' }}
                    >No</span>
                  </div>
                </td>
              </tr>
              {[
                ['Referred by', child.referredBy],
                ['Referral date', child.referralDate],
                ['Waiting time', child.waitingTime],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td className="py-2.5 pr-4" style={{ color: '#6a655f' }}>{label}</td>
                  <td className="py-2.5 font-medium text-right" style={{ color: '#2d3d26' }}>{value}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 pr-4 align-top" style={{ color: '#6a655f' }}>Presenting issues</td>
                <td className="py-2.5">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {child.issues.map(i => (
                      <span key={i} className="badge-green text-xs">{i}</span>
                    ))}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div
            className="mt-5 text-xs rounded-xl p-3"
            style={{ background: '#faf6f0', color: '#6a655f' }}
          >
            Code and initials only. No full names, addresses or contact details are stored.
          </div>
        </div>

        {/* Right column */}
        <div className="col-span-3 space-y-4">
          {/* Start and end */}
          <div className="card">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Start and end
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div className="card-cream">
                <div className="text-xs mb-1" style={{ color: '#87aa6a' }}>Wellbeing score</div>
                <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>
                  {child.wellbeingBefore} → <span style={{ color: '#a0998f' }}>due</span>
                </div>
                <div className="text-xs mt-1" style={{ color: '#a0998f' }}>Closing evaluation at session 8</div>
              </div>
              <div className="card-cream">
                <div className="text-xs mb-1" style={{ color: '#87aa6a' }}>Goal progress (0 to 10)</div>
                <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>
                  {child.goalProgress.before} → {child.goalProgress.after}
                </div>
                <div className="text-xs mt-1" style={{ color: '#a0998f' }}>{child.goalProgress.goal}</div>
              </div>
              <div className="card-cream">
                <div className="text-xs mb-1" style={{ color: '#87aa6a' }}>"I feel better able to cope"</div>
                <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>
                  {child.childRating.before} → {child.childRating.after}
                </div>
                <div className="text-xs mt-1" style={{ color: '#a0998f' }}>Child's own rating, 1 to 5</div>
              </div>
            </div>
          </div>

          {/* School data */}
          <div className="card">
            <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              School data: before and after
            </h2>
            <p className="text-xs mb-4" style={{ color: '#a0998f' }}>
              Half term before counselling vs half term after it ends. Required at closing.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="card-cream">
                <div className="text-xs mb-1" style={{ color: '#6a655f' }}>Attendance</div>
                <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>
                  {child.attendanceBefore}% → <span style={{ color: '#a0998f' }}>due at closing</span>
                </div>
              </div>
              <div className="card-cream">
                <div className="text-xs mb-1" style={{ color: '#6a655f' }}>Behaviour incidents and suspensions</div>
                <div className="text-xl font-bold" style={{ color: '#2d3d26' }}>
                  {child.behaviourBefore} → <span style={{ color: '#a0998f' }}>due at closing</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sessions */}
          <div className="card">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Sessions
            </h2>
            <div className="flex gap-2 flex-wrap mb-3">
              {dots.map((d, i) => (
                <div
                  key={i}
                  className="session-dot"
                  style={{ background: d.attended ? '#2d3d26' : '#e8e0d4' }}
                />
              ))}
            </div>
            <p className="text-sm" style={{ color: '#6a655f' }}>
              {child.sessionsAttended} attended · {child.sessionsMissed} missed · {child.sessionsRemaining} to go
              {' · '}Half-term progress note due {child.progressNoteDate}
            </p>
          </div>
        </div>
      </div>

      {/* Summary reports */}
      <div className="mt-5 space-y-5">
        <SummaryCard
          title="Half-term Summary"
          subtitle="Mid-point progress report to share with the school. Auto-generated from session notes and referral information."
          autoText={halfTermAutoText}
          placeholder="Write your half-term summary here…"
        />
        <SummaryCard
          title="Closing Case Summary"
          subtitle="End-of-episode report generated at case closure. Includes outcome data and recommendations."
          autoText={closingAutoText}
          placeholder="Write your closing case summary here…"
        />
      </div>
    </div>
  )
}
