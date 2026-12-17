import { useState, useEffect } from 'react'
import { EVAL_QUESTIONS, FACES, saveStudentEvaluation } from '../lib/evaluations'

const FIRST_MEETING_OPTIONS = [
  { emoji: '😟', label: 'A bit scary', value: 'A bit scary' },
  { emoji: '😐', label: 'Okay',        value: 'Okay' },
  { emoji: '🙂', label: 'Good',        value: 'Good' },
  { emoji: '😀', label: 'Really good!', value: 'Really good' },
]

const ROOM_QUESTIONS    = EVAL_QUESTIONS.slice(0, 3)
const SESSION_QUESTIONS = EVAL_QUESTIONS.slice(3)

const EMPTY = { answers: {}, first_meeting: '', disliked: '', improve: '', share_consent: false }

export default function StudentEvaluation() {
  const [form, setForm]       = useState(EMPTY)
  const [saving, setSaving]   = useState(false)
  const [done, setDone]       = useState(false)
  const [err, setErr]         = useState(null)
  const [schoolName, setSchoolName] = useState('')

  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    if (p.get('school')) setSchoolName(decodeURIComponent(p.get('school')))
  }, [])

  const setAnswer = (k, v) =>
    setForm(f => ({ ...f, answers: { ...f.answers, [k]: v } }))

  const answered   = Object.keys(form.answers).length
  const allAnswered = answered === EVAL_QUESTIONS.length && !!form.first_meeting
  const canSubmit  = allAnswered && !saving

  const handleSubmit = async () => {
    setSaving(true)
    setErr(null)
    const { error } = await saveStudentEvaluation({
      school_name:    schoolName || null,
      answers:        form.answers,
      first_meeting:  form.first_meeting,
      disliked:       form.disliked.trim() || null,
      improve:        form.improve.trim()  || null,
      share_consent:  form.share_consent,
    })
    setSaving(false)
    if (error) { setErr('Something went wrong. Please try again.'); return }
    setDone(true)
  }

  if (done) return (
    <div style={styles.page}>
      <div style={{ textAlign: 'center', padding: '60px 24px', maxWidth: 420, margin: '0 auto' }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
        <h1 style={styles.thankYouH1}>Thank you!</h1>
        <p style={styles.thankYouP}>
          Your answers have been sent safely to Tea of Therapy. It really helps us make counselling better for everyone.
        </p>
      </div>
    </div>
  )

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <p style={styles.headerEyebrow}>Tea of Therapy</p>
        <h1 style={styles.headerH1}>How was your counselling?</h1>
        {schoolName && <p style={styles.headerSchool}>{schoolName}</p>}
      </div>

      <div style={styles.body}>
        <p style={styles.intro}>
          Tap the face that best matches how you feel. There are no right or wrong answers — we just want to know what it was like for <em>you</em>.
        </p>

        {/* Q4 — first meeting */}
        <Section title="Your first session">
          <p style={styles.questionText}>My first meeting with my counsellor was…</p>
          <div style={styles.firstMeetingRow}>
            {FIRST_MEETING_OPTIONS.map(o => (
              <button
                key={o.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, first_meeting: o.value }))}
                style={{
                  ...styles.firstMeetingBtn,
                  borderColor:  form.first_meeting === o.value ? '#30072E' : '#e8e3dd',
                  background:   form.first_meeting === o.value ? '#D69BD6' : 'white',
                }}
              >
                <span style={{ fontSize: 44 }}>{o.emoji}</span>
                <span style={styles.firstMeetingLabel}>{o.label}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Q1–3 room */}
        <Section title="Your counselling room">
          {ROOM_QUESTIONS.map(q => (
            <QuestionRow key={q.key} q={q} answers={form.answers} setAnswer={setAnswer} />
          ))}
        </Section>

        {/* Q5–15 counsellor & sessions */}
        <Section title="Your counsellor and sessions">
          {SESSION_QUESTIONS.map(q => (
            <QuestionRow key={q.key} q={q} answers={form.answers} setAnswer={setAnswer} />
          ))}
        </Section>

        {/* Open text */}
        <Section title="Your thoughts">
          <OpenText
            label="Was there anything you disliked?"
            placeholder="You don't have to answer this — but it helps!"
            value={form.disliked}
            onChange={v => setForm(f => ({ ...f, disliked: v }))}
          />
          <OpenText
            label="How can we improve the counselling service?"
            placeholder="Any ideas are welcome!"
            value={form.improve}
            onChange={v => setForm(f => ({ ...f, improve: v }))}
          />
        </Section>

        {/* Consent */}
        <div style={styles.consentBox}>
          <label style={styles.consentLabel}>
            <input
              type="checkbox"
              checked={form.share_consent}
              onChange={e => setForm(f => ({ ...f, share_consent: e.target.checked }))}
              style={{ width: 18, height: 18, flexShrink: 0, marginTop: 2 }}
            />
            <span style={styles.consentText}>
              I'm happy for my answers to be shared <strong>anonymously</strong> by Tea of Therapy — for example on our website. No name or school will ever be shown.
            </span>
          </label>
        </div>

        {err && <div style={styles.errBox}>{err}</div>}

        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleSubmit}
          style={{ ...styles.submitBtn, background: canSubmit ? '#30072E' : '#c8c3bf', cursor: canSubmit ? 'pointer' : 'not-allowed' }}
        >
          {saving
            ? 'Sending…'
            : !form.first_meeting
              ? 'Answer all the questions to continue'
              : answered < EVAL_QUESTIONS.length
                ? `${EVAL_QUESTIONS.length - answered} more question${EVAL_QUESTIONS.length - answered !== 1 ? 's' : ''} to go…`
                : 'Send my answers ✨'}
        </button>

        <p style={styles.privacy}>Your answers are private and kept safe by Tea of Therapy.</p>
      </div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={styles.sectionH2}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {children}
      </div>
    </div>
  )
}

function QuestionRow({ q, answers, setAnswer }) {
  return (
    <div style={styles.questionRow}>
      <span style={styles.questionText}>{q.text}</span>
      <div style={styles.facesRow}>
        {FACES.map(f => {
          const active = answers[q.key] === f.value
          return (
            <button
              key={f.value}
              type="button"
              title={f.label}
              onClick={() => setAnswer(q.key, f.value)}
              style={{
                ...styles.faceBtn,
                borderColor: active ? '#30072E' : '#e8e3dd',
                background:  active ? '#D69BD6' : 'white',
              }}
            >
              {f.emoji}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function OpenText({ label, placeholder, value, onChange }) {
  return (
    <label style={{ display: 'block', marginBottom: 20 }}>
      <span style={styles.openTextLabel}>{label}</span>
      <textarea
        rows={3}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={styles.textarea}
      />
    </label>
  )
}

const styles = {
  page:            { minHeight: '100vh', background: '#FAF6F0', fontFamily: "'DM Sans', sans-serif" },
  header:          { background: '#30072E', padding: '28px 24px', textAlign: 'center' },
  headerEyebrow:   { color: '#D69BD6', fontSize: '0.8rem', letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 10px' },
  headerH1:        { fontFamily: "'Playfair Display', serif", color: 'white', fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', margin: 0 },
  headerSchool:    { color: '#D69BD6', marginTop: 8, fontSize: '0.9rem' },
  body:            { maxWidth: 620, margin: '0 auto', padding: '32px 20px' },
  intro:           { color: '#5a5260', lineHeight: 1.75, marginBottom: 36, textAlign: 'center', fontSize: '1rem' },
  sectionH2:       { fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: '#30072E', margin: '0 0 20px', paddingBottom: 10, borderBottom: '2px solid #D69BD6' },
  questionRow:     { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  questionText:    { flex: 1, minWidth: 160, fontSize: '0.95rem', color: '#3a3a3a', lineHeight: 1.5, margin: 0 },
  facesRow:        { display: 'flex', gap: 8, flexShrink: 0 },
  faceBtn: {
    width: 56, height: 56, borderRadius: '50%', border: '2px solid',
    fontSize: 26, cursor: 'pointer', transition: 'all 0.15s',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 0,
  },
  firstMeetingRow: { display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' },
  firstMeetingBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    padding: '16px 18px', borderRadius: 16, border: '2px solid',
    cursor: 'pointer', minWidth: 90, transition: 'all 0.15s',
    background: 'white',
  },
  firstMeetingLabel: { fontSize: '0.78rem', fontWeight: 600, color: '#30072E' },
  openTextLabel:   { display: 'block', fontWeight: 600, marginBottom: 8, color: '#3a3a3a', fontSize: '0.95rem' },
  textarea: {
    width: '100%', padding: '12px 14px', borderRadius: 10,
    border: '1.5px solid #e8e3dd', background: 'white',
    fontSize: '1rem', resize: 'vertical', boxSizing: 'border-box',
    fontFamily: "'DM Sans', sans-serif",
  },
  consentBox:  { background: '#f0eaf8', border: '1.5px solid #D69BD6', borderRadius: 12, padding: '16px 20px', marginBottom: 32 },
  consentLabel: { display: 'flex', gap: 12, cursor: 'pointer', alignItems: 'flex-start' },
  consentText:  { fontSize: '0.9rem', color: '#30072E', lineHeight: 1.6 },
  errBox:      { background: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontSize: '0.9rem' },
  submitBtn: {
    display: 'block', width: '100%', padding: '18px 24px',
    color: 'white', border: 'none', borderRadius: 50,
    fontSize: '1.1rem', fontWeight: 700, transition: 'background 0.2s',
  },
  privacy:     { textAlign: 'center', marginTop: 12, fontSize: '0.8rem', color: '#a09898' },
  thankYouH1:  { fontFamily: "'Playfair Display', serif", fontSize: '2rem', color: '#30072E', marginBottom: 16 },
  thankYouP:   { color: '#5a5260', lineHeight: 1.75, fontSize: '1rem' },
}
