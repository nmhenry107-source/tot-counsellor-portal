import { useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const ALL_KPI = [
  { label: 'Children seen', value: '19', sub: 'this term' },
  { label: 'Sessions completed', value: '62', sub: 'this term' },
  { label: 'Avg attendance rate', value: '89%', sub: 'counselling sessions' },
  { label: 'Avg wellbeing change', value: '+2.4', sub: 'opening → closing', highlight: true },
  { label: 'School attendance improvement', value: '+2.9%', sub: 'half-term before vs after', highlight: true },
  { label: 'Behaviour incidents reduction', value: '−2.0', sub: 'per pupil per term avg', highlight: true },
]

const SCHOOL_BREAKDOWN = [
  { school: 'Greenwood Primary',  children: 8, sessions: 24, wellbeing: '+2.6', attendance: '+3.2%',
    kpi: { children: '8', sessions: '24', rate: '91%', wellbeing: '+2.6', school_att: '+3.2%', behaviour: '−2.1' } },
  { school: "St Mary's C of E",   children: 7, sessions: 21, wellbeing: '+2.1', attendance: '+2.5%',
    kpi: { children: '7', sessions: '21', rate: '86%', wellbeing: '+2.1', school_att: '+2.5%', behaviour: '−1.8' } },
  { school: 'Riverside Academy',  children: 4, sessions: 17, wellbeing: '+2.5', attendance: '+3.0%',
    kpi: { children: '4', sessions: '17', rate: '88%', wellbeing: '+2.5', school_att: '+3.0%', behaviour: '−2.1' } },
]

const SCHOOLS = ['All schools', ...SCHOOL_BREAKDOWN.map(s => s.school)]
const TERM    = 'Autumn term 2026'

function kpiForSchool(selected) {
  if (selected === 'All schools') return ALL_KPI
  const s = SCHOOL_BREAKDOWN.find(x => x.school === selected)
  if (!s) return ALL_KPI
  return [
    { label: 'Children seen', value: s.kpi.children, sub: 'this term' },
    { label: 'Sessions completed', value: s.kpi.sessions, sub: 'this term' },
    { label: 'Avg attendance rate', value: s.kpi.rate, sub: 'counselling sessions' },
    { label: 'Avg wellbeing change', value: s.kpi.wellbeing, sub: 'opening → closing', highlight: true },
    { label: 'School attendance improvement', value: s.kpi.school_att, sub: 'half-term before vs after', highlight: true },
    { label: 'Behaviour incidents reduction', value: s.kpi.behaviour, sub: 'per pupil per term avg', highlight: true },
  ]
}

function downloadPDF(schoolFilter) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = 210

  // ── Branded header ──────────────────────────────────────
  doc.setFillColor(45, 61, 38)          // forest green #2d3d26
  doc.rect(0, 0, pageW, 32, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('Tea of Therapy CIC', 15, 13)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Impact Report · ' + TERM, 15, 21)

  if (schoolFilter !== 'All schools') {
    doc.text(schoolFilter, 15, 28)
  }

  // green accent stripe
  doc.setFillColor(159, 189, 132)       // #9fbd84
  doc.rect(0, 32, pageW, 2.5, 'F')

  // Date line
  doc.setTextColor(120, 120, 120)
  doc.setFontSize(8)
  const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  doc.text(`Generated ${dateStr}  ·  Confidential — not for wider distribution`, 15, 40)

  // ── KPI tiles ───────────────────────────────────────────
  doc.setTextColor(45, 61, 38)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Key performance indicators', 15, 50)

  const kpiData = kpiForSchool(schoolFilter)
  const tileW = 55, tileH = 24, cols = 3, margin = 15, gap = 5
  kpiData.forEach((k, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const x = margin + col * (tileW + gap)
    const y = 55 + row * (tileH + gap)

    // tile background
    const [tr, tg, tb] = k.highlight ? [198, 217, 181] : [250, 246, 240]
    doc.setFillColor(tr, tg, tb)
    doc.roundedRect(x, y, tileW, tileH, 3, 3, 'F')

    doc.setTextColor(45, 61, 38)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text(k.value, x + 4, y + 11)

    doc.setFontSize(7)
    doc.setFont('helvetica', 'bold')
    doc.text(k.label, x + 4, y + 16)

    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 100, 100)
    doc.text(k.sub, x + 4, y + 20)
  })

  // ── Per-school breakdown (all schools only) ─────────────
  const tableY = 120
  doc.setTextColor(45, 61, 38)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')

  const rows = schoolFilter === 'All schools'
    ? SCHOOL_BREAKDOWN
    : SCHOOL_BREAKDOWN.filter(r => r.school === schoolFilter)

  if (rows.length > 0) {
    doc.text(schoolFilter === 'All schools' ? 'Per-school breakdown' : 'Outcomes', 15, tableY)

    autoTable(doc, {
      startY: tableY + 4,
      head: [['School', 'Children', 'Sessions', 'Avg wellbeing change', 'Avg attendance improvement']],
      body: rows.map(r => [r.school, r.children, r.sessions, r.wellbeing, r.attendance]),
      theme: 'grid',
      headStyles: {
        fillColor: [45, 61, 38],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, textColor: [58, 58, 58] },
      alternateRowStyles: { fillColor: [250, 246, 240] },
      columnStyles: {
        3: { textColor: [58, 125, 68], fontStyle: 'bold' },
        4: { textColor: [58, 125, 68], fontStyle: 'bold' },
      },
      margin: { left: 15, right: 15 },
    })
  }

  // ── Footnote ────────────────────────────────────────────
  const finalY = doc.lastAutoTable?.finalY || tableY + 30
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(140, 140, 140)
  doc.text(
    'Averages across closed cases only. Children identified by code — no names stored. School attendance and behaviour data provided by schools at closing.',
    15, finalY + 8, { maxWidth: pageW - 30 }
  )

  // ── Footer on each page ─────────────────────────────────
  const pageCount = doc.getNumberOfPages()
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p)
    doc.setFillColor(45, 61, 38)
    doc.rect(0, 285, pageW, 12, 'F')
    doc.setTextColor(198, 217, 181)
    doc.setFontSize(7)
    doc.text('Tea of Therapy CIC  ·  hello@teaoftherapy.com  ·  Confidential', 15, 292)
    doc.setTextColor(159, 189, 132)
    doc.text(`Page ${p} of ${pageCount}`, pageW - 25, 292)
  }

  const filename = schoolFilter === 'All schools'
    ? `TOT-Impact-Report-${TERM.replace(/\s/g, '-')}.pdf`
    : `TOT-Impact-Report-${schoolFilter.replace(/\s/g, '-')}-${TERM.replace(/\s/g, '-')}.pdf`

  doc.save(filename)
}

export default function AdminReports() {
  const [selectedSchool, setSelectedSchool] = useState('All schools')
  const [downloading, setDownloading]       = useState(false)

  const kpiBlocks = kpiForSchool(selectedSchool)
  const tableRows = selectedSchool === 'All schools'
    ? SCHOOL_BREAKDOWN
    : SCHOOL_BREAKDOWN.filter(r => r.school === selectedSchool)

  const handleDownload = () => {
    setDownloading(true)
    setTimeout(() => {
      downloadPDF(selectedSchool)
      setDownloading(false)
    }, 400)
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">Impact reports</h1>
          <p className="page-subtitle">
            {selectedSchool === 'All schools' ? 'All schools · ' : `${selectedSchool} · `}{TERM}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input text-sm"
            style={{ width: 200 }}
            value={selectedSchool}
            onChange={e => setSelectedSchool(e.target.value)}
          >
            {SCHOOLS.map(s => <option key={s}>{s}</option>)}
          </select>
          <button
            className="btn-dark text-sm px-4 py-2 rounded-xl flex items-center gap-2"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? 'Preparing…' : '↓ Download PDF'}
          </button>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {kpiBlocks.map(k => (
          <div
            key={k.label}
            className="kpi-tile"
            style={k.highlight ? { background: '#c6d9b5' } : {}}
          >
            <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'Playfair Display, serif', color: '#2d3d26' }}>
              {k.value}
            </div>
            <div className="text-xs font-semibold mt-1" style={{ color: '#3a3a3a' }}>{k.label}</div>
            <div className="text-xs mt-0.5" style={{ color: '#6a655f' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Per-school breakdown */}
      <div className="card">
        <h2 className="font-semibold text-sm mb-4" style={{ color: '#2d3d26' }}>
          {selectedSchool === 'All schools' ? 'Per-school breakdown' : 'Outcomes'}
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid #e8e3dd' }}>
              {['School', 'Children', 'Sessions', 'Avg wellbeing change', 'Avg attendance improvement'].map(h => (
                <th key={h} className="pb-3 text-left text-xs font-semibold" style={{ color: '#6a655f' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.map((s, i) => (
              <tr key={s.school} style={{ borderBottom: i < tableRows.length - 1 ? '1px solid #e8e3dd' : 'none' }}>
                <td className="py-3 font-semibold text-sm" style={{ color: '#2d3d26' }}>{s.school}</td>
                <td className="py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.children}</td>
                <td className="py-3 text-xs" style={{ color: '#3a3a3a' }}>{s.sessions}</td>
                <td className="py-3 text-xs font-semibold" style={{ color: '#3a7d44' }}>{s.wellbeing}</td>
                <td className="py-3 text-xs font-semibold" style={{ color: '#3a7d44' }}>{s.attendance}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs mt-4 pt-3 border-t" style={{ color: '#6a655f', borderColor: '#e8e3dd' }}>
          Averages across closed cases only. School attendance and behaviour data provided by schools at closing evaluation. Children are always identified by code — no names are stored.
        </p>
      </div>
    </div>
  )
}
