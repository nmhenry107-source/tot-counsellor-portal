import { useEffect, useState } from 'react'
import { Info, CheckCircle2, Link2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useCounsellorSchool } from '../../contexts/CounsellorContext'
import { EVAL_QUESTIONS, FACES, listEvaluations, saveEvaluation, positiveScore } from '../../lib/evaluations'

const EMPTY = {
  child_code: '', child_age: '', child_gender: '', bame: '',
  answers: {}, first_meeting: '', disliked: '', improve: '', share_consent: false,
}

export default function Evaluations() {
  const { user } = useAuth()
  const { selectedSchool, selectedSchoolId } = useCounsellorSchool()
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [list, setList] = useState([])

  const [copied, setCopied] = useState(false)
  const studentFormUrl = `${window.location.origin}/counsellorportal/student-evaluation${selectedSchool ? `?school=${encodeURIComponent(selectedSchool.name)}` : ''}`

  const copyLink = () => {
    navigator.clipboard.writeText(studentFormUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const [children, setChildren] = useState([])
  useEffect(() => {
    if (!selectedSchoolId) return
    import('../../lib/children').then(({ getChildren }) =>
      getChildren(selectedSchoolId).then(setChildren)
    )
  }, [selectedSchoolId])

  const load = async () => {
    const { data } = await listEvaluations({ schoolId: selectedSchoolId })
    setList(data || [])
  }
  useEffect(() => { load() }, [selectedSchoolId])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setAnswer = (k, v) => setForm(f => ({ ...f, answers: { ...f.answers, [k]: v } }))

  const answered = Object.keys(form.answers).length
  const canSave = answered === EVAL_QUESTIONS.length && !saving

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    const { error, live } = await saveEvaluation({
      counsellor_name: user?.name || null,
      school_id: selectedSchoolId,
      school_name: selectedSchool?.name || null,
      child_code: form.child_code || null,
      child_age: form.child_age ? Number(form.child_age) : null,
      child_gender: form.child_gender || null,
      bame: form.bame || null,
      answers: form.answers,
      first_meeting: form.first_meeting.trim() || null,
      disliked: form.disliked.trim() || null,
      improve: form.improve.trim() || null,
      share_consent: form.share_consent,
    })
    setSaving(false)
    if (error) {
      setMessage({ type: 'error', text: `Could not save: ${error.message}` })
      return
    }
    setMessage({
      type: 'ok',
      text: live
        ? 'Thank you. The evaluation has been sent to Tea of Therapy.'
        : 'Saved on this device (demo mode).',
    })
    setForm(EMPTY)
    load()
  }

  return (
    <div>
      <h1 className="page-title">Child evaluation</h1>
      <p className="page-subtitle">
        Complete this with the child at the end of their counselling.{selectedSchool ? ` · ${selectedSchool.name}` : ''}
      </p>

      {/* Student self-evaluation link */}
      <div
        className="rounded-xl px-5 py-4 mb-5 flex items-center justify-between gap-4 flex-wrap"
        style={{ background: '#f0eaf8', border: '1.5px solid #D69BD6' }}
      >
        <div className="flex items-center gap-3 text-sm" style={{ color: '#30072E' }}>
          <Link2 size={16} className="shrink-0" />
          <span><strong>Student self-evaluation</strong> — share this link so the student can complete the form themselves</span>
        </div>
        <button
          type="button"
          onClick={copyLink}
          className="text-sm font-semibold px-4 py-1.5 rounded-full transition-all"
          style={{ background: copied ? '#c6d9b5' : '#30072E', color: copied ? '#2d3d26' : 'white', border: 'none', cursor: 'pointer' }}
        >
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>

      <div
        className="rounded-xl px-5 py-4 mb-5 flex items-start gap-3 text-sm"
        style={{ background: '#eef4e8', border: '1.5px solid #9fbd84' }}
      >
        <Info size={16} className="shrink-0 mt-0.5" style={{ color: '#2d3d26' }} />
        <div style={{ color: '#2d3d26' }}>
          Read each statement aloud and let the child tap the face that fits. Write their words exactly as they say them.
          No names: use the child's caseload code only.
        </div>
      </div>

      {/* About the child */}
      <div className="card mb-5">
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="label">Child (caseload code)</label>
            {children.length ? (
              <select className="input" value={form.child_code} onChange={e => set('child_code', e.target.value)}>
                <option value="">Optional</option>
                {children.map(c => <option key={c.code} value={c.code}>{c.code} · {c.year}</option>)}
              </select>
            ) : (
              <input className="input" placeholder="Optional" value={form.child_code} onChange={e => set('child_code', e.target.value)} />
            )}
          </div>
          <div>
            <label className="label">Age</label>
            <input className="input" type="number" min="3" max="25" value={form.child_age} onChange={e => set('child_age', e.target.value)} />
          </div>
          <div>
            <label className="label">Gender</label>
            <select className="input" value={form.child_gender} onChange={e => set('child_gender', e.target.value)}>
              <option value="">Choose</option>
              <option>Female</option>
              <option>Male</option>
              <option>Non-binary</option>
              <option>Prefer not to say</option>
            </select>
          </div>
          <div>
            <label className="label">Identifies as BAME?</label>
            <select className="input" value={form.bame} onChange={e => set('bame', e.target.value)}>
              <option value="">Choose</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statements */}
      <div className="card p-0 overflow-hidden mb-5">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
              <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>
                Statement ({answered}/{EVAL_QUESTIONS.length})
              </th>
              {FACES.map(f => (
                <th key={f.value} className="px-3 py-3 text-center text-xl" title={f.label}>{f.emoji}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EVAL_QUESTIONS.map((q, i) => (
              <tr key={q.key} style={{ borderBottom: i < EVAL_QUESTIONS.length - 1 ? '1px solid #e8e3dd' : 'none' }}>
                <td className="px-5 py-3" style={{ color: '#3a3a3a' }}>{q.text}</td>
                {FACES.map(f => {
                  const active = form.answers[q.key] === f.value
                  return (
                    <td key={f.value} className="px-3 py-2 text-center">
                      <button
                        type="button"
                        aria-label={`${q.text}: ${f.label}`}
                        onClick={() => setAnswer(q.key, f.value)}
                        className="w-11 h-11 rounded-full text-xl border-2 transition-all"
                        style={active
                          ? { background: '#c6d9b5', borderColor: '#2d3d26' }
                          : { background: 'white', borderColor: '#e8e3dd', opacity: 0.75 }}
                      >
                        {f.emoji}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Child's own words */}
      <div className="card mb-5 space-y-4">
        <div>
          <label className="label">My first meeting with my counsellor was…</label>
          <input className="input" value={form.first_meeting} onChange={e => set('first_meeting', e.target.value)} />
        </div>
        <div>
          <label className="label">Was there anything you disliked about coming to counselling?</label>
          <textarea className="textarea" rows={2} value={form.disliked} onChange={e => set('disliked', e.target.value)} />
        </div>
        <div>
          <label className="label">How can we make counselling better?</label>
          <textarea className="textarea" rows={2} value={form.improve} onChange={e => set('improve', e.target.value)} />
        </div>
        <label className="flex items-start gap-3 text-sm cursor-pointer" style={{ color: '#3a3a3a' }}>
          <input
            type="checkbox"
            className="mt-1"
            checked={form.share_consent}
            onChange={e => set('share_consent', e.target.checked)}
          />
          <span>
            The child (and their parent or carer, where needed) is happy for their words to be shared
            <strong> anonymously</strong> by Tea of Therapy, for example on our website. No name or school will ever be shown.
          </span>
        </label>
      </div>

      {message && (
        <div
          className="rounded-xl px-5 py-3 mb-4 text-sm flex items-center gap-2"
          style={message.type === 'ok'
            ? { background: '#eef4e8', color: '#2d3d26' }
            : { background: '#fee2e2', color: '#991b1b' }}
        >
          {message.type === 'ok' && <CheckCircle2 size={16} />} {message.text}
        </div>
      )}

      <div className="flex justify-end mb-10">
        <button
          className="btn-dark px-8 py-3"
          disabled={!canSave}
          style={!canSave ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
          onClick={handleSave}
        >
          {saving ? 'Saving…' : answered < EVAL_QUESTIONS.length ? `Answer all ${EVAL_QUESTIONS.length} statements` : 'Submit evaluation'}
        </button>
      </div>

      {/* Previous evaluations */}
      <h2 className="text-base font-semibold mb-3" style={{ color: '#2d3d26' }}>Evaluations submitted for this school</h2>
      {list.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-sm" style={{ color: '#a0998f' }}>None yet.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid #e8e3dd', background: '#faf6f0' }}>
                {['Date', 'Child', 'Age', 'Positive answers', 'Shareable'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((e, i) => (
                <tr key={e.id} style={{ borderBottom: i < list.length - 1 ? '1px solid #e8e3dd' : 'none' }}>
                  <td className="px-4 py-3 text-xs">{new Date(e.created_at).toLocaleDateString('en-GB')}</td>
                  <td className="px-4 py-3 font-mono text-xs">{e.child_code || '—'}</td>
                  <td className="px-4 py-3 text-xs">{e.child_age || '—'}</td>
                  <td className="px-4 py-3 text-xs">{positiveScore(e.answers) ?? '—'}%</td>
                  <td className="px-4 py-3 text-xs">{e.share_consent ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
