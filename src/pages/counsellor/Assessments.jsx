import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Info } from 'lucide-react'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'
import { getChildren } from '../../lib/children'

const MEASURES = [
  {
    id: 'gbo',
    name: 'Goal-Based Outcomes',
    ageRange: 'All ages',
    description: "The child's own goals, rated 0 to 10",
    note: 'Start here — always set goals before any other measure',
    noteType: 'recommended',
    eligible: true,
  },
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
  const { selectedSchoolId } = useCounsellorSchool()
  const [selected, setSelected] = useState('gbo')
  const [selectedChild, setSelectedChild] = useState('')

  const [children, setChildren] = useState([])
  useEffect(() => {
    if (!selectedSchoolId) return
    getChildren(selectedSchoolId).then(kids => setChildren(kids.filter(c => c.status !== 'closed')))
  }, [selectedSchoolId])

  const canStart = !!selectedChild && !!selected

  return (
    <div>
      <h1 className="page-title">Opening assessment</h1>
      <p className="page-subtitle">
        Choose the child and a screening measure — the same measure is used at both opening and closing.
      </p>

      {/* GBO recommendation */}
      <div
        className="rounded-xl px-5 py-4 mb-5 flex items-start gap-3 text-sm"
        style={{ background: '#eef4e8', border: '1.5px solid #9fbd84' }}
      >
        <Info size={16} className="shrink-0 mt-0.5" style={{ color: '#2d3d26' }} />
        <div style={{ color: '#2d3d26' }}>
          <strong>Set goals first.</strong> Always complete Goal-Based Outcomes before any other measure — it gives the child a voice in their own support and creates the baseline you will compare at closing.
        </div>
      </div>

      {/* Child selector */}
      <div className="card mb-5">
        <label className="label">Select child from your caseload</label>
        {children.length === 0 ? (
          <p className="text-sm mt-1" style={{ color: '#a0998f' }}>
            No active children on your caseload for this school. Add a referral first.
          </p>
        ) : (
          <select
            className="input max-w-sm mt-1"
            value={selectedChild}
            onChange={e => setSelectedChild(e.target.value)}
          >
            <option value="">— Choose a child —</option>
            {children.map(c => (
              <option key={c.code} value={c.code}>
                {c.code} · {c.initials} · {c.year}
              </option>
            ))}
          </select>
        )}
      </div>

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
              className="card-note"
              style={
                m.noteType === 'recommended' ? { color: '#2d3d26', fontWeight: 600 }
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
          disabled={!canStart}
          style={!canStart ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
          onClick={() => navigate(`/counsellorportal/counsellor/assessments/${selectedChild}/questions?measure=${selected}`)}
        >
          {selectedChild ? `Start with ${selectedChild}` : 'Select a child to continue'}
        </button>
      </div>
    </div>
  )
}
