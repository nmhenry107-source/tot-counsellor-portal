import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'

const AGE = 8
const MEASURES = [
  {
    id: 'rcads',
    name: 'RCADS',
    ageRange: 'Ages 8 to 18',
    description: 'Anxiety and low mood · child and parent versions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'sdq',
    name: 'SDQ',
    ageRange: 'Ages 2 to 17',
    description: 'Strengths and Difficulties · parent and teacher versions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'memf',
    name: 'Me and My Feelings',
    ageRange: 'Ages 8 and up',
    description: 'Emotional and behavioural difficulties · 16 short questions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'gbo',
    name: 'Goal-Based Outcomes',
    ageRange: 'All ages',
    description: "The child's own goals, rated 0 to 10",
    note: 'Always recorded alongside any measure',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'ypcore',
    name: 'YP-CORE',
    ageRange: 'Ages 11 to 16',
    description: 'General wellbeing and distress · 10 questions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'core10',
    name: 'CORE-10',
    ageRange: '16 and over',
    description: 'General wellbeing and distress · 10 questions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'phq9',
    name: 'PHQ-9',
    ageRange: '13 and over',
    description: 'Low mood · 9 questions',
    note: 'Built-in safety check for self-harm question',
    noteType: 'normal',
    eligible: true,
  },
  {
    id: 'gad7',
    name: 'GAD-7',
    ageRange: '13 and over',
    description: 'Anxiety · 7 questions',
    note: 'Always recorded alongside goal-based outcomes',
    noteType: 'normal',
    eligible: true,
  },
]

export default function Assessments() {
  const navigate = useNavigate()
  const [selected, setSelected] = useState('rcads')

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/teaportal/counsellor/caseload">My caseload</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Opening assessment</span>
      </div>

      <h1 className="page-title">Choose a screening measure · GRN-021</h1>
      <p className="page-subtitle">
        Age 8 · Year 3 · Choose the most appropriate measure — the same one is used at both opening and closing.
      </p>

      {/* Grid of measures */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {MEASURES.map(m => (
          <div
            key={m.id}
            className={`assessment-card ${
              !m.eligible ? 'disabled' : selected === m.id ? 'selected' : ''
            }`}
            onClick={() => m.eligible && setSelected(m.id)}
          >
            <div className="card-name">{m.name}</div>
            <div className="card-age">{m.ageRange}</div>
            <div className="card-desc">{m.description}</div>
            <div
              className={`card-note ${
                m.noteType === 'disabled' ? 'warning'
                : m.noteType === 'warning' ? 'warning'
                : ''
              }`}
              style={
                m.noteType === 'disabled' ? { color: '#c0392b' }
                : m.noteType === 'warning' ? { color: '#d97706' }
                : { color: '#87aa6a' }
              }
            >
              {m.note}
            </div>
          </div>
        ))}
      </div>

      {/* Safety check notice */}
      <div
        className="rounded-xl px-5 py-4 mb-5 text-sm flex items-start gap-3"
        style={{ background: '#fef9ec', border: '1.5px solid #fde68a' }}
      >
        <AlertTriangle size={16} className="shrink-0 mt-0.5" style={{ color: '#d97706' }} />
        <div style={{ color: '#78350f' }}>
          <strong>Built-in safety check:</strong> if a child's answer on any measure points to risk
          (for example, the self-harm question on the PHQ-9), the portal pauses and takes the
          counsellor straight to the safeguarding steps and the disclosure form.
        </div>
      </div>

      {/* CTA */}
      <div className="flex justify-end">
        <button
          className="btn-dark px-8 py-3"
          onClick={() => navigate(`/teaportal/counsellor/assessments/GRN-021/questions?measure=${selected}`)}
        >
          Start with GRN-021
        </button>
      </div>
    </div>
  )
}
