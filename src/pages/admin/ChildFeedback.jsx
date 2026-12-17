import { useEffect, useMemo, useState } from 'react'
import {
  EVAL_QUESTIONS, FACES, listEvaluations, updateEvaluation, positiveScore, anonAttribution,
} from '../../lib/evaluations'

const STATUS = {
  not_reviewed:    { label: 'Not reviewed',    style: { background: '#fef3c7', color: '#78350f' } },
  approved:        { label: 'Approved for website',      style: { background: '#c6d9b5', color: '#2d3d26' } },
  not_for_website: { label: 'Not for website', style: { background: '#eee', color: '#6a655f' } },
}

function pct(n, d) { return d ? Math.round((n / d) * 100) : 0 }

export default function ChildFeedback() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [school, setSchool] = useState('')
  const [editing, setEditing] = useState(null) // { id, quote }

  const load = async () => {
    setLoading(true)
    const { data, error } = await listEvaluations()
    setRows(data || [])
    setError(error?.message || null)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const schools = [...new Set(rows.map(r => r.school_name).filter(Boolean))].sort()
  const shown = school ? rows.filter(r => r.school_name === school) : rows

  const stats = useMemo(() => {
    const perQ = EVAL_QUESTIONS.map(q => {
      const vals = shown.map(r => r.answers?.[q.key]).filter(Boolean)
      return {
        ...q,
        total: vals.length,
        happy: vals.filter(v => v === 'happy').length,
        neutral: vals.filter(v => v === 'neutral').length,
        sad: vals.filter(v => v === 'sad').length,
      }
    })
    const all = perQ.reduce((a, q) => ({ t: a.t + q.total, h: a.h + q.happy }), { t: 0, h: 0 })
    const rec = perQ.find(q => q.key === 'recommend')
    const safe = perQ.find(q => q.key === 'felt_safe')
    return { perQ, overall: pct(all.h, all.t), recommend: pct(rec.happy, rec.total), safe: pct(safe.happy, safe.total) }
  }, [shown])

  const setStatus = async (row, website_status, website_quote) => {
    const updates = { website_status }
    if (website_quote !== undefined) updates.website_quote = website_quote
    const { error } = await updateEvaluation(row.id, updates)
    if (error) { alert(error.message); return }
    setEditing(null)
    load()
  }

  const exportCsv = () => {
    const head = ['date', 'school', 'child_code', 'age', 'gender', 'bame', ...EVAL_QUESTIONS.map(q => q.key),
      'first_meeting', 'disliked', 'improve', 'share_consent', 'website_status', 'website_quote']
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = shown.map(r => [
      r.created_at?.slice(0, 10), r.school_name, r.child_code, r.child_age, r.child_gender, r.bame,
      ...EVAL_QUESTIONS.map(q => r.answers?.[q.key]),
      r.first_meeting, r.disliked, r.improve, r.share_consent, r.website_status, r.website_quote,
    ].map(esc).join(','))
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `tot-child-evaluations-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Child feedback</h1>
          <p className="page-subtitle">End-of-counselling evaluations from every school · anonymised quotes for the website</p>
        </div>
        <div className="flex gap-2">
          <select className="input" style={{ width: 220 }} value={school} onChange={e => setSchool(e.target.value)}>
            <option value="">All schools</option>
            {schools.map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="btn-outline whitespace-nowrap" onClick={exportCsv}>Export CSV</button>
        </div>
      </div>

      {error && <div className="safety-banner mt-4">Could not load from the database: {error}</div>}

      {/* Headline numbers — these are the ones that work in impact reports and on the website */}
      <div className="grid grid-cols-4 gap-4 mt-5 mb-5">
        {[
          ['Evaluations', shown.length],
          ['Positive answers', `${stats.overall}%`],
          ['Felt safe with counsellor', `${stats.safe}%`],
          ['Would recommend to a friend', `${stats.recommend}%`],
        ].map(([label, value]) => (
          <div key={label} className="card-sm">
            <div className="text-2xl font-bold" style={{ color: '#2d3d26' }}>{loading ? '…' : value}</div>
            <div className="text-xs mt-1" style={{ color: '#6a655f' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Per-statement breakdown */}
      <div className="card mb-6">
        <h2 className="text-sm font-semibold mb-3" style={{ color: '#2d3d26' }}>How children answered</h2>
        <div className="space-y-2">
          {stats.perQ.map(q => (
            <div key={q.key} className="grid items-center gap-3" style={{ gridTemplateColumns: '1fr 240px 60px' }}>
              <div className="text-sm" style={{ color: '#3a3a3a' }}>{q.text}</div>
              <div className="flex h-3 rounded-full overflow-hidden" style={{ background: '#f0ebe4' }}>
                <div style={{ width: `${pct(q.happy, q.total)}%`, background: '#87aa6a' }} />
                <div style={{ width: `${pct(q.neutral, q.total)}%`, background: '#f2c66d' }} />
                <div style={{ width: `${pct(q.sad, q.total)}%`, background: '#e8683c' }} />
              </div>
              <div className="text-xs text-right" style={{ color: '#6a655f' }}>{q.total ? `${FACES[0].emoji} ${pct(q.happy, q.total)}%` : '—'}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Individual evaluations */}
      <h2 className="text-base font-semibold mb-3" style={{ color: '#2d3d26' }}>Evaluations</h2>
      {shown.length === 0 ? (
        <div className="card text-center py-10">
          <p className="text-sm" style={{ color: '#a0998f' }}>{loading ? 'Loading…' : 'No evaluations yet.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map(r => {
            const st = STATUS[r.website_status] || STATUS.not_reviewed
            const isEditing = editing?.id === r.id
            return (
              <div key={r.id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="text-xs" style={{ color: '#6a655f' }}>
                    <strong style={{ color: '#2d3d26' }}>{r.school_name || '—'}</strong>
                    {' · '}{new Date(r.created_at).toLocaleDateString('en-GB')}
                    {' · '}{r.child_gender || '—'}, {r.child_age || '—'}
                    {r.bame === 'yes' ? ' · BAME' : ''}
                    {r.child_code ? ` · ${r.child_code}` : ''}
                    {' · '}{r.source === 'paper' ? 'Paper form' : (r.counsellor_name || 'Counsellor')}
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap" style={st.style}>{st.label}</span>
                </div>
                <div className="grid grid-cols-4 gap-4 mt-3 text-sm">
                  <div><div className="text-xs" style={{ color: '#a0998f' }}>Positive answers</div>{positiveScore(r.answers) ?? '—'}%</div>
                  <div><div className="text-xs" style={{ color: '#a0998f' }}>First meeting was…</div>{r.first_meeting || '—'}</div>
                  <div><div className="text-xs" style={{ color: '#a0998f' }}>Anything disliked?</div>{r.disliked || '—'}</div>
                  <div><div className="text-xs" style={{ color: '#a0998f' }}>How can we improve?</div>{r.improve || '—'}</div>
                </div>

                <div className="mt-4 pt-3 border-t flex items-center gap-3 flex-wrap" style={{ borderColor: '#e8e3dd' }}>
                  <span className="text-xs" style={{ color: r.share_consent ? '#3a7d44' : '#c0392b', fontWeight: 600 }}>
                    {r.share_consent ? '✓ Consent to share anonymously' : '✗ No sharing consent recorded'}
                  </span>
                  {r.website_quote && !isEditing && (
                    <span className="text-xs italic" style={{ color: '#3a3a3a' }}>
                      “{r.website_quote}” — {anonAttribution(r)}
                    </span>
                  )}
                  <div className="ml-auto flex gap-2">
                    {!isEditing && (
                      <button
                        className="btn-outline text-xs"
                        disabled={!r.share_consent}
                        title={r.share_consent ? '' : 'Record consent before using this on the website'}
                        style={!r.share_consent ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                        onClick={() => setEditing({ id: r.id, quote: r.website_quote || r.improve || r.first_meeting || '' })}
                      >
                        {r.website_quote ? 'Edit quote' : 'Use on website'}
                      </button>
                    )}
                    {!isEditing && r.website_status !== 'not_for_website' && (
                      <button className="btn-outline text-xs" onClick={() => setStatus(r, 'not_for_website')}>Not for website</button>
                    )}
                    {!r.share_consent && (
                      <button className="btn-outline text-xs" onClick={async () => { await updateEvaluation(r.id, { share_consent: true }); load() }}>
                        Consent confirmed
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-3">
                    <label className="label">Website quote (child's words, no names or school)</label>
                    <textarea className="textarea" rows={2} value={editing.quote} onChange={e => setEditing({ ...editing, quote: e.target.value })} />
                    <p className="text-xs mt-1" style={{ color: '#6a655f' }}>Shown as: “{editing.quote}” — {anonAttribution(r)}</p>
                    <div className="flex gap-2 mt-2">
                      <button className="btn-dark text-xs" disabled={!editing.quote.trim()} onClick={() => setStatus(r, 'approved', editing.quote.trim())}>Approve for website</button>
                      <button className="btn-outline text-xs" onClick={() => setEditing(null)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
