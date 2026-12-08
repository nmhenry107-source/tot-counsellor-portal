import { Link, useParams } from 'react-router-dom'

function ScoreCard({ label, score, band }) {
  const bandColors = {
    'Expected range':          { bar: '#87aa6a', text: '#3a5c2e', bg: '#eef4e8' },
    'Borderline':              { bar: '#fbbf24', text: '#78350f', bg: '#fef9ec' },
    'Clinically significant':  { bar: '#ef4444', text: '#991b1b', bg: '#fef2f2' },
  }
  const bc = bandColors[band] || bandColors['Expected range']

  return (
    <div className="card-cream flex-1">
      <div className="text-xs mb-1" style={{ color: '#6a655f' }}>{label}</div>
      <div className="text-3xl font-bold mb-1" style={{ color: '#2d3d26' }}>
        {score ?? '[00]'}
      </div>
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
        style={{ background: bc.bg, color: bc.text }}
      >
        {band}
      </span>
    </div>
  )
}

function BandBar({ value, max = 100 }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const barColor = pct < 40 ? '#87aa6a' : pct < 70 ? '#fbbf24' : '#ef4444'

  return (
    <div className="mt-3">
      <div className="relative h-2 rounded-full overflow-hidden" style={{ background: '#e8e0d4' }}>
        <div
          className="h-full rounded-full"
          style={{ width: pct + '%', background: barColor }}
        />
      </div>
      <div className="flex justify-between text-xs mt-1" style={{ color: '#a0998f' }}>
        <span>Expected</span>
        <span>Borderline</span>
        <span>Clinically significant</span>
      </div>
    </div>
  )
}

export default function AssessmentResults() {
  const { code } = useParams()

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link to="/teaportal/counsellor/assessments">Assessments</Link>
        <span>/</span>
        <span style={{ color: '#3a3a3a' }}>Results</span>
      </div>

      {/* Title row */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Me and My Feelings · {code || 'GRN-021'}</h1>
          <p className="text-sm" style={{ color: '#6a655f' }}>
            Scored automatically the moment the child finishes · Sample results
          </p>
        </div>
        <span
          className="px-4 py-2 rounded-full text-sm font-medium"
          style={{ background: '#eef4e8', color: '#2d3d26', border: '1.5px solid #c6d9b5' }}
        >
          Opening and closing
        </span>
      </div>

      {/* Score sections */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        {/* Emotional difficulties */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Emotional difficulties
          </h2>
          <div className="flex gap-3 mb-2">
            <ScoreCard label="Opening" score={null} band="Borderline" />
            <ScoreCard label="Closing"  score={null} band="Expected range" />
          </div>
          <BandBar value={45} />
        </div>

        {/* Behavioural difficulties */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
            Behavioural difficulties
          </h2>
          <div className="flex gap-3 mb-2">
            <ScoreCard label="Opening" score={null} band="Expected range" />
            <ScoreCard label="Closing"  score={null} band="Expected range" />
          </div>
          <BandBar value={25} />
        </div>
      </div>

      {/* What the counsellor sees */}
      <div className="card">
        <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: '#2d3d26' }}>
          What the counsellor sees
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="card-cream">
            <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>The score and band</div>
            <div className="text-sm" style={{ color: '#6a655f' }}>
              Worked out instantly using the measure's official scoring guide, so no hand-scoring.
            </div>
          </div>
          <div className="card-cream">
            <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>The change</div>
            <div className="text-sm" style={{ color: '#6a655f' }}>
              Opening vs closing side by side, and whether the change is big enough to count.
            </div>
          </div>
          <div className="card-cream">
            <div className="text-sm font-semibold mb-2" style={{ color: '#2d3d26' }}>The answers</div>
            <div className="text-sm" style={{ color: '#6a655f' }}>
              Each question the child answered, so you can talk it through with them.
            </div>
          </div>
        </div>

        <p className="text-xs mt-4" style={{ color: '#a0998f' }}>
          Scores feed the KPI dashboard automatically. Schools only ever see totals in the impact report, never a child's answers.
        </p>
      </div>
    </div>
  )
}
