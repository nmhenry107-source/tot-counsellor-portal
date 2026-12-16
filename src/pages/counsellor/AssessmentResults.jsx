import { Link, useParams, useLocation } from 'react-router-dom'

function getBandColor(idx, total) {
  if (idx === 0) return { bar: '#87aa6a', text: '#3a5c2e', bg: '#eef4e8' }
  if (idx === total - 1) return { bar: '#ef4444', text: '#991b1b', bg: '#fef2f2' }
  return { bar: '#fbbf24', text: '#78350f', bg: '#fef9ec' }
}

function ScoreCard({ label, score, band, bandIdx, bandTotal, max }) {
  const bc = getBandColor(bandIdx, bandTotal)
  const pct = max ? Math.min(100, Math.round((score / max) * 100)) : 0
  return (
    <div className="card-cream flex-1 min-w-0">
      <div className="text-xs mb-1" style={{ color: '#6a655f' }}>{label}</div>
      <div className="text-2xl font-bold mb-1" style={{ color: '#2d3d26' }}>
        {score ?? '—'}
        {max && <span className="text-sm font-normal ml-1" style={{ color: '#a0998f' }}>/ {max}</span>}
      </div>
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: bc.bg, color: bc.text }}>
        {band}
      </span>
      {max && (
        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: '#e8e0d4' }}>
          <div className="h-full rounded-full" style={{ width: pct + '%', background: bc.bar }} />
        </div>
      )}
    </div>
  )
}

export default function AssessmentResults() {
  const { code } = useParams()
  const location = useLocation()
  const { measure, measureName, score, cutoffs, subscaleScores, goals } = location.state || {}

  const isGBO = measure === 'gbo' || !!goals
  const hasRealData = isGBO ? (goals && goals.some(g => g.text?.trim())) : (score !== undefined && score !== null)
  const bandIdx = !isGBO && hasRealData && cutoffs ? cutoffs.findIndex(c => score <= c.max) : -1
  const band = !isGBO && hasRealData && cutoffs ? (cutoffs[bandIdx] || cutoffs[cutoffs.length - 1]) : null
  const resolvedBandIdx = bandIdx === -1 ? (cutoffs?.length ?? 1) - 1 : bandIdx

  const filledGoals = goals ? goals.filter(g => g.text?.trim()) : []

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/counsellorportal/counsellor/assessments">Assessments</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Results</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">{measureName || 'Assessment'} · {code}</h1>
          <p className="text-sm" style={{ color: '#6a655f' }}>
            {isGBO ? 'Opening goals — to be re-rated at closing' : 'Opening assessment — scored automatically'}
          </p>
        </div>
        <span className="px-4 py-2 rounded-full text-sm font-medium" style={{ background: '#eef4e8', color: '#2d3d26', border: '1.5px solid #c6d9b5' }}>
          Opening
        </span>
      </div>

      {!hasRealData && (
        <div className="card mb-5" style={{ background: '#fef9ec', border: '1.5px solid #fbbf24' }}>
          <p className="text-sm" style={{ color: '#78350f' }}>No results data found. Please complete the assessment form first.</p>
        </div>
      )}

      {isGBO && hasRealData && (
        <>
          <div className="card mb-5">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Goals saved
            </h2>
            <div className="space-y-4">
              {filledGoals.map((g, i) => (
                <div key={i} className="rounded-xl p-4" style={{ background: '#faf6f0' }}>
                  <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#a0998f' }}>Goal {i + 1}</div>
                  <p className="text-sm font-medium mb-3" style={{ color: '#2d3d26' }}>{g.text}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs" style={{ color: '#6a655f' }}>Opening rating:</span>
                    <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ background: '#2d3d26', color: 'white' }}>{g.opening} / 10</span>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden ml-2" style={{ background: '#e8e0d4' }}>
                      <div className="h-full rounded-full" style={{ width: `${(g.opening / 10) * 100}%`, background: '#9fbd84' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl p-3 text-xs" style={{ background: '#eef4e8', color: '#3a5c2e' }}>
              These goals will be re-rated at the end of the work. The difference between opening and closing scores measures progress.
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>What happens next</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>Revisit goals</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>Check in on each goal during sessions and adjust the wording if the young person's priorities change.</div>
              </div>
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>Closing rating</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>Re-rate each goal at the end of the work to calculate how far they have moved.</div>
              </div>
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>School reports</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>Schools see only aggregate impact data — never the content of a child's individual goals.</div>
              </div>
            </div>
          </div>
        </>
      )}

      {!isGBO && hasRealData && (
        <>
          {/* Total score */}
          <div className="card mb-5">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              Total score
            </h2>
            <div className="flex gap-3 mb-3">
              <ScoreCard
                label="Score"
                score={score}
                band={band?.label}
                bandIdx={resolvedBandIdx}
                bandTotal={cutoffs?.length ?? 1}
                max={null}
              />
            </div>
            {cutoffs && (
              <div className="mt-2">
                <div className="flex gap-1 flex-wrap">
                  {cutoffs.map((c, i) => {
                    const isActive = i === resolvedBandIdx
                    const bc = getBandColor(i, cutoffs.length)
                    return (
                      <span key={i} className="text-xs px-3 py-1 rounded-full font-medium" style={isActive
                        ? { background: bc.bg, color: bc.text, border: `1.5px solid ${bc.bar}` }
                        : { background: '#f3f4f6', color: '#a0998f' }
                      }>
                        {c.label} {i === 0 ? `(0–${c.max})` : `(${cutoffs[i - 1].max + 1}–${c.max})`}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Subscales */}
          {subscaleScores && subscaleScores.length > 0 && (
            <div className="card mb-5">
              <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
                Subscales
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {subscaleScores.map(sub => {
                  const bi = sub.cutoffs.findIndex(c => sub.score <= c.max)
                  const resolvedBi = bi === -1 ? sub.cutoffs.length - 1 : bi
                  return (
                    <ScoreCard
                      key={sub.name}
                      label={sub.name}
                      score={sub.score}
                      band={sub.cutoffs[resolvedBi]?.label}
                      bandIdx={resolvedBi}
                      bandTotal={sub.cutoffs.length}
                      max={sub.max}
                    />
                  )
                })}
              </div>
              <p className="text-xs mt-3" style={{ color: '#a0998f' }}>
                Subscale scores are calculated from item responses. For measures with norm-referenced thresholds (e.g. RCADS), clinical significance typically requires T-score ≥ 65 using published age and sex norms.
              </p>
            </div>
          )}

          <div className="card">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
              What happens next
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>Closing assessment</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>
                  Complete the same measure at the end of the work to calculate change over time.
                </div>
              </div>
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>View in profile</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>
                  Results feed directly into the child's profile and the half-term summary report.
                </div>
              </div>
              <div className="card-cream">
                <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>School reports</div>
                <div className="text-sm" style={{ color: '#6a655f' }}>
                  Schools only ever see totals in the impact report — never a child's individual answers.
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
