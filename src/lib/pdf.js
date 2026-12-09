/**
 * TOT PDF generation utilities
 * Uses jsPDF (already installed). Call generateInvoicePDF or generateReportPDF.
 */

// Brand palette — matches teaoftherapy.com
const GREEN      = [45,  61,  38]   // forest green  #2d3d26
const SAGE       = [122, 158, 101]  // sage-dark     #7a9e65
const SAGE_LIGHT = [198, 217, 181]  // sage-light    #c6d9b5
const CREAM      = [255, 247, 237]  // cream         #fff7ed
const CHARCOAL   = [58,  58,  58]   // charcoal      #3a3a3a
const GRAY       = [106, 101, 95]   // warm-dark     #6a655f
const LIGHTGRAY  = [240, 240, 240]
// Keep ORANGE as alias so existing call-sites don't break
const ORANGE     = SAGE

// Fetch the TOT logo as a base64 data URL for embedding in PDFs
export async function fetchLogoDataUrl() {
  try {
    const res  = await fetch('/logo.png')
    const blob = await res.blob()
    return await new Promise(resolve => {
      const reader = new FileReader()
      reader.onload  = e => resolve(e.target.result)
      reader.onerror = ()  => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch { return null }
}

function setFont(doc, size = 10, style = 'normal', color = CHARCOAL) {
  doc.setFontSize(size)
  doc.setFont('helvetica', style)
  doc.setTextColor(...color)
}

function headerBand(doc, title, subtitle, logoUrl = null) {
  const W = doc.internal.pageSize.getWidth()
  doc.setFillColor(...GREEN)
  doc.rect(0, 0, W, 32, 'F')
  doc.setFillColor(...ORANGE)
  doc.rect(0, 32, W, 3, 'F')

  // Logo image (top-left)
  if (logoUrl) {
    try { doc.addImage(logoUrl, 'PNG', 12, 3, 26, 26) } catch {}
  }

  // Brand name (beside logo)
  const textX = logoUrl ? 42 : 14
  doc.setFontSize(15)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(255, 255, 255)
  doc.text('Tea of Therapy', textX, 14)

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...SAGE_LIGHT)
  doc.text('TEA Wellbeing Systems — Confidential', textX, 22)

  // Title on right
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(255, 255, 255)
  doc.text(title, W - 14, 16, { align: 'right' })

  if (subtitle) {
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(200, 220, 210)
    doc.text(subtitle, W - 14, 24, { align: 'right' })
  }
}

function gdprFooter(doc) {
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  doc.setDrawColor(...LIGHTGRAY)
  doc.line(14, H - 18, W - 14, H - 18)
  setFont(doc, 7, 'normal', GRAY)
  doc.text(
    'Tea of Therapy (TOT) LTD  ·  Data handled under UK GDPR  ·  Confidential — not for onward distribution',
    W / 2, H - 11, { align: 'center' }
  )
}

// ─── Invoice PDF ─────────────────────────────────────────────────────────────

export async function generateInvoicePDF(invoice) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const logoUrl = await fetchLogoDataUrl()

  headerBand(doc, 'INVOICE', invoice.id?.toUpperCase() || '', logoUrl)

  let y = 44

  // Invoice meta grid
  const metaLeft = [
    ['Bill To:', invoice.school_name || 'School'],
    ['Date Issued:', invoice.sent_at || new Date().toISOString().split('T')[0]],
    ['Due Date:', invoice.due_date || ''],
  ]
  const metaRight = [
    ['Invoice No:', invoice.id?.toUpperCase() || ''],
    ['Status:', (invoice.status || 'draft').toUpperCase()],
    ['Reference:', invoice.type?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || ''],
  ]

  metaLeft.forEach(([label, val]) => {
    setFont(doc, 8, 'bold', GRAY)
    doc.text(label, 14, y)
    setFont(doc, 9, 'normal', CHARCOAL)
    doc.text(String(val), 44, y)
    y += 6
  })

  y = 44
  metaRight.forEach(([label, val]) => {
    setFont(doc, 8, 'bold', GRAY)
    doc.text(label, W / 2 + 4, y)
    setFont(doc, 9, 'normal', CHARCOAL)
    doc.text(String(val), W / 2 + 32, y)
    y += 6
  })

  y += 6

  // Line items header
  doc.setFillColor(...LIGHTGRAY)
  doc.rect(14, y, W - 28, 8, 'F')
  setFont(doc, 8, 'bold', CHARCOAL)
  doc.text('Description', 18, y + 5.5)
  doc.text('Qty', W - 70, y + 5.5, { align: 'right' })
  doc.text('Unit Price', W - 44, y + 5.5, { align: 'right' })
  doc.text('Amount', W - 14, y + 5.5, { align: 'right' })
  y += 12

  // Line items
  const lines = buildLineItems(invoice)
  lines.forEach((line, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(250, 250, 250)
      doc.rect(14, y - 4, W - 28, 8, 'F')
    }
    setFont(doc, 9, 'normal', CHARCOAL)
    doc.text(line.desc, 18, y + 0.5)
    setFont(doc, 9, 'normal', GRAY)
    doc.text(String(line.qty),            W - 70, y + 0.5, { align: 'right' })
    doc.text(`£${line.unit.toLocaleString()}`, W - 44, y + 0.5, { align: 'right' })
    setFont(doc, 9, 'bold', CHARCOAL)
    doc.text(`£${line.total.toLocaleString()}`, W - 14, y + 0.5, { align: 'right' })
    y += 8
  })

  // Subtotal / VAT / Total
  y += 4
  doc.setDrawColor(...LIGHTGRAY)
  doc.line(W - 80, y, W - 14, y)
  y += 6

  const subtotal = lines.reduce((s, l) => s + l.total, 0)
  ;[
    ['Subtotal', `£${subtotal.toLocaleString()}`],
    ['VAT (0%)', '£0'],
  ].forEach(([label, val]) => {
    setFont(doc, 9, 'normal', GRAY)
    doc.text(label, W - 50, y, { align: 'right' })
    setFont(doc, 9, 'normal', CHARCOAL)
    doc.text(val, W - 14, y, { align: 'right' })
    y += 7
  })

  // Total box
  doc.setFillColor(...GREEN)
  doc.roundedRect(W - 80, y - 2, 66, 11, 2, 2, 'F')
  setFont(doc, 10, 'bold', [255, 255, 255])
  doc.text('Total Due', W - 50, y + 5.5, { align: 'right' })
  doc.text(`£${invoice.amount?.toLocaleString() || subtotal.toLocaleString()}`, W - 14, y + 5.5, { align: 'right' })

  y += 22
  // Payment terms
  setFont(doc, 8, 'bold', CHARCOAL)
  doc.text('Payment Terms', 14, y)
  y += 5
  setFont(doc, 8, 'normal', GRAY)
  doc.text('Payment is due within 30 days of invoice date. Please reference the invoice number on your bank transfer.', 14, y, { maxWidth: W - 28 })

  gdprFooter(doc)
  doc.save(`TOT-Invoice-${invoice.id || 'download'}.pdf`)
}

function buildLineItems(invoice) {
  if (invoice.type?.startsWith('supervision')) {
    const qty = invoice.counsellors_covered || 1
    const unit = Math.round((invoice.amount || 0) / qty)
    const termMap = {
      supervision_autumn: 'Clinical Governance — Autumn Term (Sep–Dec)',
      supervision_spring: 'Clinical Governance — Spring Term (Jan–Apr)',
      supervision_summer: 'Clinical Governance — Summer Term (May–Jul)',
    }
    return [{ desc: termMap[invoice.type] || 'Clinical Governance', qty, unit, total: invoice.amount || 0 }]
  }
  if (invoice.type === 'credit_pack') {
    const credits = invoice.credits || 0
    const unit = credits ? Math.round((invoice.amount || 0) / credits) : 75
    return [
      { desc: invoice.description || 'Credit Pack', qty: credits || 1, unit, total: invoice.amount || 0 },
    ]
  }
  if (invoice.type === 'top_up') {
    const credits = invoice.credits || 0
    const unit = credits ? Math.round((invoice.amount || 0) / credits) : 75
    return [
      { desc: invoice.description || 'Credit Top-Up', qty: credits || 1, unit, total: invoice.amount || 0 },
    ]
  }
  return [{ desc: invoice.description || 'Service', qty: 1, unit: invoice.amount || 0, total: invoice.amount || 0 }]
}

// ─── Report PDF ───────────────────────────────────────────────────────────────

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

export async function generateReportPDF(report, audits = []) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const logoUrl = await fetchLogoDataUrl()

  const monthLabel = `${MONTHS[report.month] || ''} ${report.year || ''}`
  headerBand(doc, 'MONTHLY REPORT', monthLabel, logoUrl)

  let y = 44

  // School + date
  setFont(doc, 13, 'bold', GREEN)
  doc.text(report.school_name || 'School', 14, y)
  y += 7
  setFont(doc, 9, 'normal', GRAY)
  doc.text(`Report period: ${monthLabel}  ·  Generated: ${report.generated_at || new Date().toISOString().split('T')[0]}`, 14, y)
  y += 10

  // KPI tiles
  const kpis = [
    { label: 'Credits Used',     value: String(report.credits_used    ?? '—') },
    { label: 'Students Active',  value: String(report.students_active ?? '—') },
    { label: 'Themes Identified',value: String(report.themes?.length ?? '—') },
  ]
  const tileW = (W - 28 - 8) / 3
  kpis.forEach((k, i) => {
    const x = 14 + i * (tileW + 4)
    doc.setFillColor(...CREAM)
    doc.setDrawColor(...GREEN)
    doc.setLineWidth(0.5)
    doc.roundedRect(x, y, tileW, 18, 2, 2, 'FD')
    setFont(doc, 16, 'bold', GREEN)
    doc.text(k.value, x + tileW / 2, y + 10, { align: 'center' })
    setFont(doc, 7, 'normal', GRAY)
    doc.text(k.label, x + tileW / 2, y + 16, { align: 'center' })
  })
  y += 26

  // Themes
  if (report.themes?.length) {
    setFont(doc, 9, 'bold', CHARCOAL)
    doc.text('Presenting Themes', 14, y)
    y += 5
    const themeStr = report.themes.map(t => t.replace(/_/g, ' ')).join('  ·  ')
    setFont(doc, 8, 'normal', GRAY)
    const wrapped = doc.splitTextToSize(themeStr, W - 28)
    doc.text(wrapped, 14, y)
    y += wrapped.length * 5 + 6
  }

  // Wellbeing audit table
  if (audits.length) {
    setFont(doc, 9, 'bold', CHARCOAL)
    doc.text('Wellbeing Audit Data', 14, y)
    y += 5

    const cols = ['Student', 'Tools', 'SDQ Before', 'SDQ After', 'RCADS Before', 'RCADS After']
    const colW = [(W - 28) * 0.15, (W - 28) * 0.25, (W - 28) * 0.15, (W - 28) * 0.15, (W - 28) * 0.15, (W - 28) * 0.15]

    // Header row
    doc.setFillColor(...LIGHTGRAY)
    doc.rect(14, y, W - 28, 7, 'F')
    let x = 14
    cols.forEach((col, ci) => {
      setFont(doc, 7, 'bold', CHARCOAL)
      doc.text(col, x + 2, y + 5)
      x += colW[ci]
    })
    y += 8

    // Data rows
    const beforeAudits = audits.filter(a => a.type === 'before')
    beforeAudits.forEach((b, ri) => {
      const after = audits.find(a => a.type === 'after' && a.referral_id === b.referral_id)
      if (ri % 2 === 0) {
        doc.setFillColor(250, 250, 250)
        doc.rect(14, y - 3, W - 28, 7, 'F')
      }
      const cells = [
        b.initials || '—',
        (b.tools_used || []).join(', ') || '—',
        b.sdq_score != null   ? String(b.sdq_score)   : '—',
        after?.sdq_score != null   ? String(after.sdq_score)   : 'Pending',
        b.rcads_score != null ? String(b.rcads_score) : '—',
        after?.rcads_score != null ? String(after.rcads_score) : 'Pending',
      ]
      x = 14
      cells.forEach((cell, ci) => {
        setFont(doc, 7, 'normal', CHARCOAL)
        doc.text(cell, x + 2, y + 2)
        x += colW[ci]
      })
      y += 7
    })
    y += 6
  }

  // Notes
  y += 2
  doc.setFillColor(248, 248, 248)
  doc.roundedRect(14, y, W - 28, 22, 2, 2, 'F')
  setFont(doc, 8, 'bold', CHARCOAL)
  doc.text('Report Notes', 18, y + 7)
  setFont(doc, 7, 'normal', GRAY)
  doc.text(
    'This report contains anonymised data only. No student identifying information is included.\nSession notes and full clinical records are held by individual counsellors.\nData retained for 5 years in line with safeguarding requirements.',
    18, y + 13, { maxWidth: W - 40 }
  )

  gdprFooter(doc)
  doc.save(`TOT-Report-${report.school_name?.replace(/\s+/g, '-') || 'school'}-${monthLabel.replace(' ', '-')}.pdf`)
}

// ─── WEMWBS PDF ───────────────────────────────────────────────────────────────

const WEMWBS_ITEMS = [
  "I've been feeling optimistic about the future",
  "I've been feeling useful",
  "I've been feeling relaxed",
  "I've been feeling interested in other people",
  "I've had energy to spare",
  "I've been dealing with problems well",
  "I've been thinking clearly",
  "I've been feeling good about myself",
  "I've been feeling close to other people",
  "I've been feeling confident",
  "I've been able to make up my own mind about things",
  "I've been feeling loved",
  "I've been interested in new things",
  "I've been feeling cheerful",
]

const RESPONSE_LABELS = ['', 'None of the time', 'Rarely', 'Some of the time', 'Often', 'All of the time']

function wemwbsInterpretation(score) {
  if (score >= 52) return 'Good wellbeing'
  if (score >= 40) return 'Average wellbeing'
  return 'Wellbeing concerns'
}

export async function generateWEMWBSPDF({ referral, point, responses, totalScore, notes, history = [] }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const logoUrl = await fetchLogoDataUrl()

  const pointLabel = point ? point.charAt(0).toUpperCase() + point.slice(1) : 'Assessment'
  headerBand(doc, 'WEMWBS', `${pointLabel} Assessment`, logoUrl)

  let y = 44

  // Student info
  setFont(doc, 12, 'bold', GREEN)
  doc.text(referral?.initials || 'Unknown', 14, y)
  setFont(doc, 9, 'normal', GRAY)
  doc.text(`${referral?.year_group || ''}  ·  ${referral?.school_name || ''}  ·  Assessment: ${pointLabel}`, 14, y + 6)
  doc.text(`Date: ${new Date().toISOString().split('T')[0]}  ·  Counsellor: ${referral?.counsellor_name || ''}`, 14, y + 12)
  y += 22

  // Score summary box
  const interp = wemwbsInterpretation(totalScore)
  doc.setFillColor(...CREAM)
  doc.setDrawColor(...GREEN)
  doc.setLineWidth(0.5)
  doc.roundedRect(14, y, W - 28, 18, 2, 2, 'FD')
  setFont(doc, 22, 'bold', GREEN)
  doc.text(String(totalScore), 30, y + 12)
  setFont(doc, 9, 'bold', CHARCOAL)
  doc.text(`/ 70  —  ${interp}`, 44, y + 12)
  setFont(doc, 7, 'normal', GRAY)
  doc.text('Score range: 14 (low) to 70 (high). Below 40 = concerns; 40–52 = average; above 52 = good wellbeing.', 14, y + 20, { maxWidth: W - 28 })
  y += 28

  // History comparison
  if (history.length > 0) {
    setFont(doc, 8, 'bold', CHARCOAL)
    doc.text('Score History', 14, y)
    y += 5
    doc.setFillColor(...LIGHTGRAY)
    doc.rect(14, y, W - 28, 7, 'F')
    setFont(doc, 7, 'bold', CHARCOAL)
    doc.text('Assessment Point', 18, y + 5)
    doc.text('Date', W / 2 - 20, y + 5)
    doc.text('Score', W - 30, y + 5)
    doc.text('Interpretation', W - 60, y + 5)
    y += 8
    history.forEach((h, i) => {
      if (i % 2 === 0) { doc.setFillColor(250,250,250); doc.rect(14, y - 3, W - 28, 7, 'F') }
      setFont(doc, 7, 'normal', CHARCOAL)
      const cap = h.assessment_point ? h.assessment_point.charAt(0).toUpperCase() + h.assessment_point.slice(1) : ''
      doc.text(cap, 18, y + 2)
      doc.text(h.completed_at?.split('T')[0] || '', W / 2 - 20, y + 2)
      doc.text(String(h.total_score), W - 30, y + 2)
      doc.text(wemwbsInterpretation(h.total_score), W - 60, y + 2)
      y += 7
    })
    y += 4
  }

  // Response table
  setFont(doc, 8, 'bold', CHARCOAL)
  doc.text('Item Responses', 14, y)
  y += 5

  doc.setFillColor(...LIGHTGRAY)
  doc.rect(14, y, W - 28, 7, 'F')
  setFont(doc, 7, 'bold', CHARCOAL)
  doc.text('#', 17, y + 5)
  doc.text('Statement', 24, y + 5)
  doc.text('Score', W - 30, y + 5)
  doc.text('Response', W - 60, y + 5)
  y += 8

  responses.forEach((r, i) => {
    // New page if needed
    if (y > 265) {
      gdprFooter(doc)
      doc.addPage()
      y = 20
    }
    if (i % 2 === 0) { doc.setFillColor(250,250,250); doc.rect(14, y - 3, W - 28, 7, 'F') }
    setFont(doc, 6.5, 'normal', CHARCOAL)
    doc.text(String(i + 1), 17, y + 2)
    const truncated = doc.splitTextToSize(WEMWBS_ITEMS[i], W - 80)
    doc.text(truncated[0], 24, y + 2)
    setFont(doc, 7, 'bold', r >= 4 ? GREEN : r <= 2 ? [180,60,60] : CHARCOAL)
    doc.text(String(r || '—'), W - 30, y + 2)
    setFont(doc, 6.5, 'normal', GRAY)
    doc.text(r ? RESPONSE_LABELS[r] : '—', W - 60, y + 2)
    y += 7
  })

  // Notes
  if (notes) {
    if (y > 250) { gdprFooter(doc); doc.addPage(); y = 20 }
    y += 4
    doc.setFillColor(248, 248, 248)
    doc.roundedRect(14, y, W - 28, 20, 2, 2, 'F')
    setFont(doc, 8, 'bold', CHARCOAL)
    doc.text('Clinical Notes', 18, y + 7)
    setFont(doc, 7, 'normal', GRAY)
    const noteLines = doc.splitTextToSize(notes, W - 36)
    doc.text(noteLines, 18, y + 13)
    y += 24
  }

  // Ofsted note
  if (y > 255) { gdprFooter(doc); doc.addPage(); y = 20 }
  y += 2
  doc.setFillColor(235, 244, 255)
  doc.roundedRect(14, y, W - 28, 14, 2, 2, 'F')
  setFont(doc, 7, 'normal', [30, 80, 160])
  doc.text('The WEMWBS is recognised by NHS England, Public Health England and Ofsted for evaluating SEMH provision.', 18, y + 5, { maxWidth: W - 36 })
  doc.text('Scores are validated for inclusion in annual impact reports.', 18, y + 10)

  gdprFooter(doc)
  doc.save(`TOT-WEMWBS-${referral?.initials || 'student'}-${pointLabel}-${new Date().toISOString().split('T')[0]}.pdf`)
}

// ─── End of Client Report PDF ─────────────────────────────────────────────────

export async function generateEndOfClientPDF({ referral, audits = [], reviews = [], wemwbs = [], sessions = [], closingReview }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const logoUrl = await fetchLogoDataUrl()

  headerBand(doc, 'END OF CLIENT', 'Case Closure Summary', logoUrl)

  let y = 44

  // Student header
  setFont(doc, 13, 'bold', GREEN)
  doc.text(`${referral?.initials || 'Unknown'}  —  ${referral?.year_group || ''}`, 14, y)
  y += 7
  setFont(doc, 8, 'normal', GRAY)
  doc.text(`School: ${referral?.school_name || '—'}   ·   Counsellor: ${referral?.counsellor_name || '—'}   ·   Date: ${new Date().toISOString().split('T')[0]}`, 14, y)
  y += 5
  doc.text(`Concern: ${(referral?.presenting_concern || '—').replace(/_/g, ' ')}   ·   Sessions: ${referral?.sessions_completed || 0}/${referral?.sessions_allocated || 0} completed`, 14, y)
  y += 10

  // Outcome tiles
  const tiles = [
    { label: 'Sessions',   value: `${referral?.sessions_completed || 0}/${referral?.sessions_allocated || 0}` },
    { label: 'Outcome',    value: closingReview?.outcome_category || '—' },
    { label: 'Transition', value: closingReview?.transition_type || '—' },
    { label: 'Improvement', value: closingReview?.school_reported_improvement || '—' },
  ]
  const tW = (W - 28 - 12) / 4
  tiles.forEach((t, i) => {
    const x = 14 + i * (tW + 4)
    doc.setFillColor(...CREAM)
    doc.setDrawColor(...GREEN)
    doc.setLineWidth(0.4)
    doc.roundedRect(x, y, tW, 16, 2, 2, 'FD')
    setFont(doc, 9, 'bold', GREEN)
    const val = String(t.value).charAt(0).toUpperCase() + String(t.value).slice(1)
    doc.text(val, x + tW / 2, y + 8, { align: 'center', maxWidth: tW - 4 })
    setFont(doc, 6, 'normal', GRAY)
    doc.text(t.label, x + tW / 2, y + 13, { align: 'center' })
  })
  y += 24

  // SDQ comparison
  const beforeAudit = audits.find(a => a.type === 'before')
  const afterAudit  = audits.find(a => a.type === 'after')
  const initialW    = wemwbs.find(w => w.assessment_point === 'initial')
  const finalW      = wemwbs.find(w => w.assessment_point === 'final')

  setFont(doc, 9, 'bold', CHARCOAL)
  doc.text('Wellbeing Measurement', 14, y)
  y += 5

  // SDQ box
  doc.setFillColor(248, 248, 248)
  doc.roundedRect(14, y, (W - 32) / 2, 22, 2, 2, 'F')
  setFont(doc, 7, 'bold', GRAY)
  doc.text('SDQ Score', 18, y + 6)
  setFont(doc, 7, 'normal', CHARCOAL)
  doc.text(`Before: ${beforeAudit?.sdq_score ?? '—'}`, 18, y + 12)
  doc.text(`After:  ${afterAudit?.sdq_score ?? '—'}`, 18, y + 17)
  if (beforeAudit?.sdq_score != null && afterAudit?.sdq_score != null) {
    const diff = afterAudit.sdq_score - beforeAudit.sdq_score
    setFont(doc, 7, 'bold', diff < 0 ? [0,140,80] : [180,60,60])
    doc.text(`Change: ${diff > 0 ? '+' : ''}${diff}  (${diff < 0 ? 'Improvement' : 'Increased'})`, 18, y + 22)
  }

  // WEMWBS box
  const wx = 14 + (W - 32) / 2 + 4
  doc.setFillColor(248, 248, 248)
  doc.roundedRect(wx, y, (W - 32) / 2, 22, 2, 2, 'F')
  setFont(doc, 7, 'bold', GRAY)
  doc.text('WEMWBS Score', wx + 4, y + 6)
  setFont(doc, 7, 'normal', CHARCOAL)
  doc.text(`Initial: ${initialW?.total_score ?? '—'}`, wx + 4, y + 12)
  doc.text(`Final:   ${finalW?.total_score ?? '—'}`, wx + 4, y + 17)
  if (initialW?.total_score != null && finalW?.total_score != null) {
    const diff = finalW.total_score - initialW.total_score
    setFont(doc, 7, 'bold', diff > 0 ? [0,140,80] : [180,60,60])
    doc.text(`Change: ${diff > 0 ? '+' : ''}${diff}  (${diff > 0 ? 'Improvement' : 'Declined'})`, wx + 4, y + 22)
  }
  y += 30

  // Session reviews
  if (reviews.length > 0) {
    setFont(doc, 9, 'bold', CHARCOAL)
    doc.text('Session Review Notes', 14, y)
    y += 6

    reviews.forEach(rv => {
      if (y > 255) { gdprFooter(doc); doc.addPage(); y = 20 }
      const typeLabel = (rv.type || '').replace(/_/g,' ')
      const cap = typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)
      doc.setFillColor(252, 252, 252)
      doc.setDrawColor(...LIGHTGRAY)
      doc.setLineWidth(0.3)

      const contentLines = doc.splitTextToSize(rv.content || '', W - 40)
      const boxH = 10 + contentLines.length * 5 + (rv.recommendation ? 8 : 0)
      doc.roundedRect(14, y, W - 28, boxH, 2, 2, 'FD')

      setFont(doc, 7, 'bold', CHARCOAL)
      doc.text(`${cap} Review`, 18, y + 6)
      setFont(doc, 6, 'normal', GRAY)
      doc.text(rv.created_at?.split('T')[0] || '', W - 16, y + 6, { align: 'right' })
      setFont(doc, 7, 'normal', CHARCOAL)
      doc.text(contentLines, 18, y + 12)
      if (rv.recommendation) {
        const recY = y + 12 + contentLines.length * 5
        setFont(doc, 7, 'bold', GREEN)
        doc.text(`→ ${rv.recommendation}`, 18, recY + 2)
      }
      y += boxH + 4
    })
  }

  // Safeguarding / GDPR note
  if (y > 250) { gdprFooter(doc); doc.addPage(); y = 20 }
  y += 4
  doc.setFillColor(248, 248, 248)
  doc.roundedRect(14, y, W - 28, 26, 2, 2, 'F')
  setFont(doc, 8, 'bold', CHARCOAL)
  doc.text('Confidentiality Notice', 18, y + 7)
  setFont(doc, 6.5, 'normal', GRAY)
  doc.text(
    'This report is generated from anonymised clinical data. Student identifiers are limited to initials and year group.\n' +
    'Full session notes are held by the counsellor in line with BACP ethical guidelines and stored securely for 5 years\n' +
    'as per safeguarding requirements. CLASSIFIED CONFIDENTIAL — not for onward distribution beyond the school DSL.',
    18, y + 13, { maxWidth: W - 36 }
  )

  gdprFooter(doc)
  doc.save(`TOT-EndOfClient-${referral?.initials || 'student'}-${new Date().toISOString().split('T')[0]}.pdf`)
}
