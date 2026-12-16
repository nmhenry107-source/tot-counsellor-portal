import { useState } from 'react'
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { AlertTriangle, ChevronRight } from 'lucide-react'

const SCALE_4 = ['Not at all', 'Only occasionally', 'Sometimes', 'Often', 'Most or all of the time']
const SCALE_3 = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day']
const SCALE_SDQ = ['Not true', 'Somewhat true', 'Certainly true']
const SCALE_RCADS = ['Never', 'Sometimes', 'Often', 'Always']
const SCALE_MEMF = ['Never', 'Sometimes', 'Always']

const MEASURES = {
  ypcore: {
    name: 'YP-CORE',
    intro: 'Please tick the box that best describes how you have been over the last week, including today.',
    scale: SCALE_4,
    cutoffs: [{ label: 'Healthy', max: 5 }, { label: 'Low distress', max: 10 }, { label: 'Mild', max: 14 }, { label: 'Moderate', max: 19 }, { label: 'Moderate-severe', max: 24 }, { label: 'Severe', max: 40 }],
    items: [
      'I\'ve felt tense, anxious or nervous',
      'I\'ve felt I have someone to turn to for support when needed',
      'I\'ve felt able to cope when things go wrong',
      'Talking or thinking about myself has been painful or uncomfortable',
      'I\'ve felt panic or terror',
      { text: 'I\'ve made plans to end my life or harm myself', safety: true },
      'I\'ve felt unhappy',
      'Unwanted images or memories have been distressing me',
      'I\'ve been irritable when with other people',
      'I\'ve thought I\'m to blame for my problems and difficulties',
    ],
  },
  core10: {
    name: 'CORE-10',
    intro: 'Please tick the box that best describes how you have been over the last week, including today.',
    scale: SCALE_4,
    cutoffs: [{ label: 'Healthy', max: 5 }, { label: 'Low distress', max: 10 }, { label: 'Mild', max: 14 }, { label: 'Moderate', max: 19 }, { label: 'Moderate-severe', max: 24 }, { label: 'Severe', max: 40 }],
    items: [
      'I have felt tense, anxious or nervous',
      'I have felt I have someone to turn to for support when needed',
      'I have felt able to cope when things go wrong',
      'Talking or thinking about myself has been painful or uncomfortable',
      'I have felt panic or terror',
      { text: 'I have made plans to end my life or harm myself', safety: true },
      'I have felt unhappy',
      'Unwanted images or memories have been distressing me',
      'I have been irritable when with other people',
      'I have thought I am to blame for my problems and difficulties',
    ],
  },
  phq9: {
    name: 'PHQ-9',
    intro: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    scale: SCALE_3,
    cutoffs: [{ label: 'None / minimal', max: 4 }, { label: 'Mild', max: 9 }, { label: 'Moderate', max: 14 }, { label: 'Moderately severe', max: 19 }, { label: 'Severe', max: 27 }],
    items: [
      'Little interest or pleasure in doing things',
      'Feeling down, depressed, or hopeless',
      'Trouble falling or staying asleep, or sleeping too much',
      'Feeling tired or having little energy',
      'Poor appetite or overeating',
      'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
      'Trouble concentrating on things, such as reading or watching television',
      'Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving around much more than usual',
      { text: 'Thoughts that you would be better off dead, or of hurting yourself in some way', safety: true },
    ],
  },
  gad7: {
    name: 'GAD-7',
    intro: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    scale: SCALE_3,
    cutoffs: [{ label: 'Minimal anxiety', max: 4 }, { label: 'Mild', max: 9 }, { label: 'Moderate', max: 14 }, { label: 'Severe', max: 21 }],
    // 0–4 Minimal, 5–9 Mild, 10–14 Moderate, 15–21 Severe
    items: [
      'Feeling nervous, anxious, or on edge',
      'Not being able to stop or control worrying',
      'Worrying too much about different things',
      'Trouble relaxing',
      'Being so restless that it is hard to sit still',
      'Becoming easily annoyed or irritable',
      'Feeling afraid, as if something awful might happen',
    ],
  },
  memf: {
    name: 'Me and My Feelings',
    intro: 'Tell us how you have been feeling recently. There are no right or wrong answers.',
    scale: SCALE_MEMF,
    cutoffs: [{ label: 'Low concern', max: 9 }, { label: 'Some concern', max: 14 }, { label: 'Significant concern', max: 32 }],
    subscales: [
      {
        name: 'Emotional difficulties',
        indices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        reversed: [0, 2, 5, 8],
        max: 20,
        cutoffs: [{ label: 'Typical', max: 9 }, { label: 'Borderline', max: 11 }, { label: 'Clinically significant', max: 20 }],
      },
      {
        name: 'Behavioural difficulties',
        indices: [10, 11, 12, 13, 14, 15],
        reversed: [11],
        max: 12,
        cutoffs: [{ label: 'Typical', max: 5 }, { label: 'Borderline', max: 6 }, { label: 'Clinically significant', max: 12 }],
      },
    ],
    items: [
      'I enjoy many things',
      'I feel very lonely',
      'I am happy',
      'I feel so sad that it is hard to do anything',
      'I feel very scared for no good reason',
      'I feel OK about myself',
      'I feel upset in my tummy when I am worried',
      'I feel like I want to give up',
      'I sleep well at night',
      'I worry a lot',
      'Things feel very hard',
      'I am able to do lots of things well',
      'I feel on edge',
      'I feel fed up',
      'I feel tired all the time',
      'I feel so unhappy that I cry',
    ],
  },
  sdq: {
    name: 'SDQ (Self-report)',
    intro: 'For each item, mark the box that applies to you based on the last six months.',
    scale: SCALE_SDQ,
    cutoffs: [{ label: 'Close to average', max: 15 }, { label: 'Slightly raised', max: 19 }, { label: 'High', max: 40 }],
    subscales: [
      {
        name: 'Emotional symptoms',
        indices: [2, 7, 12, 15, 23],
        reversed: [],
        max: 10,
        cutoffs: [{ label: 'Close to average', max: 5 }, { label: 'Slightly raised', max: 7 }, { label: 'High', max: 10 }],
      },
      {
        name: 'Conduct problems',
        indices: [4, 6, 11, 17, 21],
        reversed: [6],
        max: 10,
        cutoffs: [{ label: 'Close to average', max: 3 }, { label: 'Slightly raised', max: 4 }, { label: 'High', max: 10 }],
      },
      {
        name: 'Hyperactivity / inattention',
        indices: [1, 9, 14, 20, 24],
        reversed: [20, 24],
        max: 10,
        cutoffs: [{ label: 'Close to average', max: 5 }, { label: 'Slightly raised', max: 6 }, { label: 'High', max: 10 }],
      },
      {
        name: 'Peer relationship problems',
        indices: [5, 10, 13, 18, 22],
        reversed: [10, 13],
        max: 10,
        cutoffs: [{ label: 'Close to average', max: 3 }, { label: 'Slightly raised', max: 5 }, { label: 'High', max: 10 }],
      },
      {
        name: 'Prosocial behaviour',
        indices: [0, 3, 8, 16, 19],
        reversed: [],
        max: 10,
        prosocial: true,
        cutoffs: [{ label: 'Average', max: 10 }, { label: 'Slightly low', max: 5 }, { label: 'Low', max: 3 }],
      },
    ],
    totalDifficultiesCutoffs: [{ label: 'Close to average', max: 15 }, { label: 'Slightly raised', max: 19 }, { label: 'High', max: 40 }],
    items: [
      'I try to be nice to other people. I care about their feelings',
      'I am restless, I cannot stay still for long',
      'I get a lot of headaches, stomach-aches or sickness',
      'I usually share with others, for example food, games, pens',
      'I get very angry and often lose my temper',
      'I would rather be alone than with people of my age',
      'I usually do as I am told',
      'I worry a lot',
      'I am helpful if someone is hurt, upset or feeling ill',
      'I am constantly fidgeting or squirming',
      'I have one good friend or more',
      'I fight a lot. I can make other people do what I want',
      'I am often unhappy, depressed or tearful',
      'Other people my age generally like me',
      'I am easily distracted, I find it difficult to concentrate',
      'I am nervous in new situations. I easily lose confidence',
      'I am kind to younger children',
      'I am often accused of lying or cheating',
      'Other children or young people pick on me or bully me',
      'I often offer to help others (parents, teachers, children)',
      'I think before I do things',
      'I take things that are not mine from home, school or elsewhere',
      'I get along better with adults than with people my own age',
      'I have many fears, I am easily scared',
      'I finish the work I am doing. My attention is good',
    ],
  },
  rcads: {
    name: 'RCADS',
    intro: 'Below is a list of statements. For each one, choose the word that describes how often it is true for you. There are no right or wrong answers.',
    note: 'Full 47-item version. Subscales: Separation Anxiety, Social Phobia, Generalised Anxiety, Panic, Low Mood.',
    scale: SCALE_RCADS,
    cutoffs: [{ label: 'Below threshold', max: 60 }, { label: 'At / above threshold', max: 141 }],
    subscales: [
      {
        name: 'Separation Anxiety',
        indices: [4, 12, 16, 40, 41],
        reversed: [],
        max: 15,
        cutoffs: [{ label: 'Below threshold', max: 7 }, { label: 'Borderline', max: 10 }, { label: 'At / above threshold', max: 15 }],
      },
      {
        name: 'Social Phobia',
        indices: [6, 7, 29, 31, 36, 44],
        reversed: [],
        max: 18,
        cutoffs: [{ label: 'Below threshold', max: 8 }, { label: 'Borderline', max: 12 }, { label: 'At / above threshold', max: 18 }],
      },
      {
        name: 'Generalised Anxiety',
        indices: [0, 5, 8, 23, 26],
        reversed: [],
        max: 15,
        cutoffs: [{ label: 'Below threshold', max: 7 }, { label: 'Borderline', max: 10 }, { label: 'At / above threshold', max: 15 }],
      },
      {
        name: 'Panic Disorder',
        indices: [2, 15, 21, 25, 34],
        reversed: [],
        max: 15,
        cutoffs: [{ label: 'Below threshold', max: 6 }, { label: 'Borderline', max: 9 }, { label: 'At / above threshold', max: 15 }],
      },
      {
        name: 'Low Mood',
        indices: [1, 9, 10, 18, 20, 24, 27, 28, 32, 33, 45],
        reversed: [9],
        max: 30,
        cutoffs: [{ label: 'Below threshold', max: 12 }, { label: 'Borderline', max: 17 }, { label: 'At / above threshold', max: 30 }],
      },
    ],
    items: [
      'I worry about things',
      'I feel sad or empty',
      'When I have a problem, I get a shaky feeling',
      'I feel scared',
      'I would feel afraid of being away from my family',
      'I worry that bad things will happen to me',
      'I feel scared when I have to do something in front of people',
      'I worry about what other people think of me',
      'I feel scared when I know there is a test coming up',
      'I feel happy',
      'I feel like I don\'t want to move',
      'I feel like something awful will happen to me',
      'I feel scared when I sleep away from home',
      'I feel nervous',
      'I follow rules',
      'I feel like I can\'t breathe',
      'I would feel scared if I had to stay somewhere away from my parents',
      'I feel like things are not real',
      'I have no energy for things',
      'I feel scared when I am in a small closed place',
      'I feel sad',
      'My heart starts pounding when I am doing something important',
      'I feel shaky',
      'I feel like bad things will happen',
      'I feel mad',
      'I suddenly feel as if I can\'t breathe for no reason',
      'I worry about what is going to happen',
      'I feel nothing is fun any more',
      'Nothing is worth doing',
      'I feel worried when I think I have done poorly at something',
      'I feel scared when I ride in a car or bus',
      'I feel worried about school',
      { text: 'I feel like I want to die', safety: true },
      { text: 'I feel like I want to hurt myself', safety: true },
      'I panic for no reason at all',
      'I cannot think clearly',
      'Something bad happens to my heart when I am around people',
      'I feel scared when I see blood',
      'I feel like a failure',
      'I am afraid of open spaces or outdoors',
      'I feel scared when I think of something bad happening to my parents',
      'I would feel scared if I had to stay somewhere away from my family',
      'I feel like I want to run away',
      'I am afraid of heights',
      'I feel scared about being with other people',
      'I feel like nothing is going to work out for me',
      { text: 'I feel like hurting myself', safety: true },
    ],
  },
  gbo: {
    name: 'Goal-Based Outcomes',
    isGoalBased: true,
    intro: 'Work with the young person to identify up to 3 personal goals. Rate each goal from 0 (not at all achieved) to 10 (fully achieved).',
    scale: [],
    cutoffs: [],
    items: [],
  },
}

function ScoreBar({ score, cutoffs, maxScore }) {
  const pct = Math.min(100, Math.round((score / maxScore) * 100))
  const band = cutoffs.find(c => score <= c.max) || cutoffs[cutoffs.length - 1]
  const color = cutoffs.indexOf(band) === 0 ? '#87aa6a'
    : cutoffs.indexOf(band) === cutoffs.length - 1 ? '#ef4444'
    : '#fbbf24'
  return (
    <div>
      <div className="flex items-end justify-between mb-1">
        <span className="text-sm font-semibold" style={{ color: '#2d3d26' }}>Total: {score}</span>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full" style={{ background: color + '22', color }}>{band.label}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: '#e8e0d4' }}>
        <div className="h-full rounded-full transition-all" style={{ width: pct + '%', background: color }} />
      </div>
    </div>
  )
}

export default function AssessmentForm() {
  const { code } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const measureKey = searchParams.get('measure') || 'ypcore'
  const measure = MEASURES[measureKey] || MEASURES.ypcore

  const [answers, setAnswers] = useState({})
  const [safetyAlert, setSafetyAlert] = useState(null)
  const [safetyAcknowledged, setSafetyAcknowledged] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(null)
  const [subscaleScores, setSubscaleScores] = useState(null)

  // Goal-Based Outcomes state
  const [goals, setGoals] = useState([
    { text: '', opening: 0, closing: null },
    { text: '', opening: 0, closing: null },
    { text: '', opening: 0, closing: null },
  ])

  if (measure.isGoalBased) {
    return <GoalBasedForm code={code} goals={goals} setGoals={setGoals} navigate={navigate} />
  }

  const items = measure.items
  const answered = items.filter((_, i) => answers[i] !== undefined).length
  const allAnswered = answered === items.length

  const handleAnswer = (idx, val) => {
    const item = items[idx]
    const isSafety = typeof item === 'object' && item.safety
    if (isSafety && val > 0) setSafetyAlert(idx)
    setAnswers(prev => ({ ...prev, [idx]: val }))
  }

  const handleSubmit = () => {
    const total = items.reduce((sum, _, i) => sum + (answers[i] || 0), 0)
    setScore(total)
    if (measure.subscales) {
      const maxVal = measure.scale.length - 1
      const computed = measure.subscales.map(sub => {
        const rawScore = sub.indices.reduce((s, idx) => {
          const val = answers[idx] || 0
          return s + (sub.reversed?.includes(idx) ? (maxVal - val) : val)
        }, 0)
        return { name: sub.name, score: rawScore, cutoffs: sub.cutoffs, max: sub.max, prosocial: sub.prosocial }
      })
      setSubscaleScores(computed)
    }
    setSubmitted(true)
  }

  const handleProceed = () => {
    try {
      const existing = JSON.parse(localStorage.getItem('tot_assessments') || '[]')
      localStorage.setItem('tot_assessments', JSON.stringify([
        ...existing,
        { childCode: code, measure: measureKey, measureName: measure.name, score, subscaleScores, date: new Date().toISOString(), type: 'opening' },
      ]))
    } catch {}
    navigate(`/counsellorportal/counsellor/assessments/${code}/results`, {
      state: { measure: measureKey, measureName: measure.name, score, cutoffs: measure.cutoffs, subscaleScores },
    })
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/counsellorportal/counsellor/caseload">My caseload</Link>
        <span>/</span>
        <Link to="/counsellorportal/counsellor/assessments">Assessments</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>{measure.name}</span>
      </div>

      <div className="flex items-start justify-between mb-5">
        <div>
          <h1 className="page-title">{measure.name} · {code}</h1>
          {measure.note && (
            <p className="text-xs mt-1 px-3 py-1 rounded-full inline-block" style={{ background: '#fef9ec', color: '#d97706' }}>{measure.note}</p>
          )}
        </div>
        <span className="text-sm font-medium px-4 py-2 rounded-full" style={{ background: '#eef4e8', color: '#2d3d26', border: '1.5px solid #c6d9b5' }}>
          {answered} / {items.length} answered
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-5 h-1.5 rounded-full overflow-hidden" style={{ background: '#e8e0d4' }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.round((answered / items.length) * 100)}%`, background: '#9fbd84' }} />
      </div>

      {/* Safety alert overlay */}
      {safetyAlert !== null && !safetyAcknowledged[safetyAlert] && (
        <div className="rounded-2xl p-5 mb-5 flex gap-4" style={{ background: '#fef2f2', border: '2px solid #ef4444' }}>
          <AlertTriangle size={22} className="shrink-0 mt-0.5" style={{ color: '#ef4444' }} />
          <div className="flex-1">
            <div className="font-bold mb-1" style={{ color: '#991b1b' }}>Safeguarding flag — immediate action required</div>
            <div className="text-sm mb-3" style={{ color: '#7f1d1d' }}>
              The young person has indicated they may have thoughts of self-harm or ending their life.
              Do not leave them alone. Follow your setting's safeguarding protocol and complete a disclosure record.
            </div>
            <div className="flex gap-3">
              <button
                className="px-4 py-2 rounded-xl text-sm font-semibold"
                style={{ background: '#ef4444', color: 'white' }}
                onClick={() => navigate('/counsellorportal/counsellor/disclosure')}
              >
                Go to disclosure form
              </button>
              <button
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ background: 'white', color: '#6a655f', border: '1px solid #e8e3dd' }}
                onClick={() => { setSafetyAcknowledged(prev => ({ ...prev, [safetyAlert]: true })); setSafetyAlert(null) }}
              >
                I have followed safeguarding protocol — continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Intro */}
      <div className="card mb-5">
        <p className="text-sm" style={{ color: '#3a3a3a' }}>{measure.intro}</p>
      </div>

      {/* Questions */}
      {!submitted && (
        <div className="space-y-3 mb-6">
          {items.map((item, idx) => {
            const text = typeof item === 'object' ? item.text : item
            const isSafety = typeof item === 'object' && item.safety
            return (
              <div
                key={idx}
                className="card"
                style={isSafety ? { border: '1.5px solid #fca5a5' } : {}}
              >
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-xs font-semibold mt-0.5 shrink-0 w-5 text-right" style={{ color: '#a0998f' }}>{idx + 1}</span>
                  <p className="text-sm font-medium flex-1" style={{ color: '#2d3d26' }}>{text}</p>
                  {isSafety && (
                    <span className="text-xs px-2 py-0.5 rounded-full shrink-0" style={{ background: '#fef2f2', color: '#ef4444' }}>Safety question</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pl-8">
                  {measure.scale.map((label, val) => {
                    const selected = answers[idx] === val
                    return (
                      <button
                        key={val}
                        onClick={() => handleAnswer(idx, val)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                        style={selected
                          ? { background: isSafety && val > 0 ? '#ef4444' : '#2d3d26', color: 'white' }
                          : { background: '#f3f4f6', color: '#6a655f', border: '1px solid transparent' }
                        }
                      >
                        {val !== undefined && <span className="mr-1 opacity-60">{val}</span>}{label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Results after submission */}
      {submitted && score !== null && (
        <div className="card mb-5" style={{ border: '2px solid #9fbd84' }}>
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Scoring complete
          </h2>
          <ScoreBar score={score} cutoffs={measure.cutoffs} maxScore={measure.items.length * (measure.scale.length - 1)} />
          {subscaleScores && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {subscaleScores.map(sub => {
                const band = sub.cutoffs.find(c => sub.score <= c.max) || sub.cutoffs[sub.cutoffs.length - 1]
                const idx = sub.cutoffs.indexOf(band)
                const color = idx === 0 ? '#87aa6a' : idx === sub.cutoffs.length - 1 ? '#ef4444' : '#fbbf24'
                return (
                  <div key={sub.name} className="rounded-xl p-3" style={{ background: '#faf6f0' }}>
                    <div className="text-xs mb-1" style={{ color: '#6a655f' }}>{sub.name}</div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold" style={{ color: '#2d3d26' }}>{sub.score}</span>
                      <span className="text-xs" style={{ color: '#a0998f' }}>/ {sub.max}</span>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: color + '22', color }}>{band.label}</span>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-4 rounded-xl p-3 text-xs" style={{ background: '#faf6f0', color: '#6a655f' }}>
            Score recorded as opening assessment for {code}. The same measure will be used at closing to calculate change.
          </div>
        </div>
      )}

      {/* Submit / proceed */}
      <div className="flex items-center justify-between">
        <Link to="/counsellorportal/counsellor/assessments" className="btn-outline text-sm px-4 py-2 rounded-xl">
          Back
        </Link>
        {!submitted ? (
          <button
            className="btn-dark px-6 py-2.5 rounded-xl text-sm flex items-center gap-2"
            disabled={!allAnswered}
            style={!allAnswered ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
            onClick={handleSubmit}
          >
            Submit answers <ChevronRight size={15} />
          </button>
        ) : (
          <button
            className="btn-primary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2"
            onClick={handleProceed}
          >
            View full results <ChevronRight size={15} />
          </button>
        )}
      </div>
    </div>
  )
}

function GoalBasedForm({ code, goals, setGoals, navigate }) {
  const updateGoal = (i, field, val) => {
    setGoals(prev => prev.map((g, idx) => idx === i ? { ...g, [field]: val } : g))
  }
  const filledGoals = goals.filter(g => g.text.trim())
  const canSubmit = filledGoals.length >= 1

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/counsellorportal/counsellor/caseload">My caseload</Link>
        <span>/</span>
        <Link to="/counsellorportal/counsellor/assessments">Assessments</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Goal-Based Outcomes</span>
      </div>

      <h1 className="page-title mb-1">Goal-Based Outcomes · {code}</h1>
      <p className="page-subtitle mb-5">Work together with the young person to agree up to 3 personal goals. Rate each one now as a baseline.</p>

      <div className="space-y-4 mb-6">
        {goals.map((g, i) => (
          <div key={i} className="card">
            <div className="text-sm font-semibold mb-3" style={{ color: '#2d3d26' }}>Goal {i + 1}{i === 0 ? ' (required)' : ' (optional)'}</div>
            <div className="mb-3">
              <label className="label">In the young person's own words, what would they like to be different?</label>
              <textarea
                className="input resize-none"
                rows={2}
                placeholder={`e.g. "${['I want to feel less worried at school', 'I want to have more friends', 'I want to sleep better at night'][i]}"`}
                value={g.text}
                onChange={e => updateGoal(i, 'text', e.target.value)}
              />
            </div>
            {g.text.trim() && (
              <div>
                <label className="label">How close are they to this goal right now? (0 = not at all, 10 = fully there)</label>
                <div className="flex gap-1.5 flex-wrap mt-1">
                  {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                    <button
                      key={n}
                      onClick={() => updateGoal(i, 'opening', n)}
                      className="w-9 h-9 rounded-xl text-sm font-semibold transition-all"
                      style={g.opening === n
                        ? { background: '#2d3d26', color: 'white' }
                        : { background: '#f3f4f6', color: '#6a655f' }
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between mt-1 text-xs" style={{ color: '#a0998f' }}>
                  <span>Not at all</span><span>Fully achieved</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <Link to="/counsellorportal/counsellor/assessments" className="btn-outline text-sm px-4 py-2 rounded-xl">Back</Link>
        <button
          className="btn-dark px-6 py-2.5 rounded-xl text-sm flex items-center gap-2"
          disabled={!canSubmit}
          style={!canSubmit ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
          onClick={() => {
            try {
              const existing = JSON.parse(localStorage.getItem('tot_assessments') || '[]')
              localStorage.setItem('tot_assessments', JSON.stringify([
                ...existing,
                { childCode: code, measure: 'gbo', measureName: 'Goal-Based Outcomes', goals, date: new Date().toISOString(), type: 'opening' },
              ]))
            } catch {}
            navigate(`/counsellorportal/counsellor/assessments/${code}/results`, {
              state: { measure: 'gbo', measureName: 'Goal-Based Outcomes', goals },
            })
          }}
        >
          Save goals <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
