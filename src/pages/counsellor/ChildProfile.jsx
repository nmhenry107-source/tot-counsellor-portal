import { Link, useParams, useNavigate } from 'react-router-dom'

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

export default function ChildProfile() {
  const { code } = useParams()
  const navigate = useNavigate()
  const child = { ...CHILD, code: code || CHILD.code }

  const dots = Array.from({ length: child.sessionTotal }, (_, i) => ({
    attended: i < child.sessionsAttended,
  }))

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
    </div>
  )
}
