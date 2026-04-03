import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { statusBadge, urgencyBadge } from '../../components/ui/Badge'
import { CheckCircle, FileText, Star } from 'lucide-react'
import { MOCK_REFERRALS, MOCK_WELLBEING_AUDITS, MOCK_REVIEWS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

const AUDIT_TOOLS = [
  { value: 'SDQ',       label: 'SDQ — Strengths & Difficulties Questionnaire (all ages 4–17)' },
  { value: 'RCADS',     label: 'RCADS — Revised Children\'s Anxiety & Depression Scale (6–18)' },
  { value: 'SDQ+RCADS', label: 'Both SDQ & RCADS' },
]

export default function CounsellorStudents() {
  const { user } = useAuth()
  const counsellorId = user?.counsellor_id || 'c-1'
  const myReferrals = MOCK_REFERRALS.filter(r => r.counsellor_id === counsellorId)
  const audits = MOCK_WELLBEING_AUDITS.filter(a =>
    myReferrals.some(r => r.id === a.referral_id)
  )
  const reviews = MOCK_REVIEWS.filter(r =>
    myReferrals.some(ref => ref.id === r.referral_id)
  )

  const [selected, setSelected] = useState(null)
  const [showAudit, setShowAudit] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [auditForm, setAuditForm] = useState({ type: 'before', score: '', tool_used: 'SDQ' })
  const [reviewForm, setReviewForm] = useState({ type: 'half_term', content: '', recommendation: '', outcome_category: '', transition_type: '', school_reported_improvement: '' })
  const [auditDone, setAuditDone] = useState(false)
  const [reviewDone, setReviewDone] = useState(false)

  const studentAudits = selected ? audits.filter(a => a.referral_id === selected.id) : []
  const hasBeforeAudit = studentAudits.some(a => a.type === 'before')
  const hasAfterAudit = studentAudits.some(a => a.type === 'after')

  return (
    <Layout title="My Students" subtitle="View assigned students and complete assessments">
      <div className="space-y-4">
        {myReferrals.map(r => (
          <div key={r.id} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="text-lg font-bold text-gray-800">{r.initials}</span>
                  <span className="text-sm text-gray-500">{r.year_group} · {r.school_name}</span>
                  {urgencyBadge(r.urgency)}
                  {statusBadge(r.status)}
                </div>
                <p className="text-sm text-gray-600 capitalize mb-3">
                  <span className="font-medium">Presenting concern:</span> {r.presenting_concern.replace('_', ' ')}
                </p>
                {r.presenting_detail && (
                  <p className="text-sm text-gray-500 mb-3 bg-gray-50 rounded-lg px-3 py-2">{r.presenting_detail}</p>
                )}

                {/* Session progress */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 max-w-xs">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Session progress</span>
                      <span>{r.sessions_completed}/{r.sessions_allocated}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tot-light rounded-full transition-all"
                        style={{ width: `${(r.sessions_completed / r.sessions_allocated) * 100}%` }}
                      />
                    </div>
                  </div>
                  {r.sessions_completed === 6 && r.status === 'at_review' && (
                    <span className="badge-blue text-xs">Review required</span>
                  )}
                </div>

                {/* Audit summary */}
                <div className="flex flex-wrap gap-2">
                  {studentAudits.map(a => (
                    <div key={a.id} className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${
                      a.type === 'before' ? 'bg-amber-50 text-amber-700' : 'bg-tot-mist text-tot-green'
                    }`}>
                      <Star size={10} />
                      {a.type === 'before' ? 'Before' : 'After'}: {a.score} ({a.tool_used})
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 flex-shrink-0">
                <button
                  onClick={() => { setSelected(r); setShowAudit(true); setAuditDone(false) }}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                >
                  <Star size={12} /> Wellbeing Audit
                </button>
                <button
                  onClick={() => { setSelected(r); setShowReview(true); setReviewDone(false) }}
                  className="btn-secondary text-xs flex items-center gap-1.5"
                >
                  <FileText size={12} /> Write Review
                </button>
              </div>
            </div>

            {/* Existing reviews */}
            {reviews.filter(rv => rv.referral_id === r.id).length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-50">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Reviews</p>
                {reviews.filter(rv => rv.referral_id === r.id).map(rv => (
                  <div key={rv.id} className="bg-gray-50 rounded-lg px-3 py-2.5 mb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        rv.type === 'half_term' ? 'bg-blue-50 text-blue-600' : 'bg-tot-mist text-tot-green'
                      }`}>
                        {rv.type === 'half_term' ? 'Half-Term Review' : 'Closing Notes'}
                      </span>
                      <span className="text-xs text-gray-400">{rv.created_at}</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{rv.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {myReferrals.length === 0 && (
          <div className="card p-12 text-center">
            <p className="text-gray-400">No students assigned yet. The TOT admin team will notify you when a student is matched to you.</p>
          </div>
        )}
      </div>

      {/* Wellbeing audit modal */}
      <Modal open={showAudit} onClose={() => setShowAudit(false)} title={`Wellbeing Audit — ${selected?.initials}`}>
        {auditDone ? (
          <div className="text-center py-4">
            <CheckCircle size={40} className="text-tot-green mx-auto mb-3" />
            <p className="font-semibold text-gray-800">Audit Recorded</p>
            <p className="text-sm text-gray-500 mt-1">Score saved against this student's referral.</p>
            <button onClick={() => setShowAudit(false)} className="btn-primary mt-4 px-8">Close</button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label">Audit Type</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { v: 'before', label: 'Before (Session 1)', disabled: hasBeforeAudit },
                  { v: 'after', label: 'After (Final Session)', disabled: hasAfterAudit },
                ].map(t => (
                  <button
                    key={t.v}
                    type="button"
                    disabled={t.disabled}
                    onClick={() => setAuditForm(f => ({ ...f, type: t.v }))}
                    className={`border-2 rounded-lg py-2.5 text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                      auditForm.type === t.v ? 'border-tot-green bg-tot-mist text-tot-green' : 'border-gray-200 text-gray-500'
                    }`}
                  >
                    {t.label}
                    {t.disabled && ' ✓'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Assessment Tool</label>
              <select
                className="input"
                value={auditForm.tool_used}
                onChange={e => setAuditForm(f => ({ ...f, tool_used: e.target.value }))}
              >
                {AUDIT_TOOLS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                SDQ: lower = better (0–40 total difficulties). RCADS: lower = better (anxiety/depression scale). Both track improvement.
              </p>
            </div>
            <div>
              <label className="label">Score</label>
              <input
                type="number"
                className="input"
                placeholder="Enter total score"
                value={auditForm.score}
                onChange={e => setAuditForm(f => ({ ...f, score: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowAudit(false)} className="btn-ghost flex-1">Cancel</button>
              <button
                disabled={!auditForm.score}
                onClick={() => setAuditDone(true)}
                className="btn-primary flex-1"
              >
                Save Audit Score
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Review modal */}
      <Modal open={showReview} onClose={() => setShowReview(false)} title={`Write Review — ${selected?.initials}`} size="lg">
        {reviewDone ? (
          <div className="text-center py-4">
            <CheckCircle size={40} className="text-tot-green mx-auto mb-3" />
            <p className="font-semibold text-gray-800">Review Saved</p>
            <p className="text-sm text-gray-500 mt-1">The school will see an anonymised summary.</p>
            <button onClick={() => setShowReview(false)} className="btn-primary mt-4 px-8">Close</button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label">Review Type</label>
              <select className="input" value={reviewForm.type} onChange={e => setReviewForm(f => ({ ...f, type: e.target.value }))}>
                <option value="half_term">Half-Term Review (session 6)</option>
                <option value="closing">Closing Notes (final session)</option>
              </select>
            </div>
            <div>
              <label className="label">Summary</label>
              <textarea
                className="input resize-none"
                rows={6}
                placeholder={reviewForm.type === 'half_term'
                  ? "Describe progress made in sessions 1–6, key themes explored, student engagement, and recommendation (close or extend to 12 sessions)…"
                  : "Describe overall progress, outcomes achieved, and next steps for the student (discharged, referred on, further support needed)…"}
                value={reviewForm.content}
                onChange={e => setReviewForm(f => ({ ...f, content: e.target.value }))}
              />
              <p className="text-xs text-gray-400 mt-1">
                This will be shared with the school as an anonymised summary. Do not include identifying information.
              </p>
            </div>
            {reviewForm.type === 'half_term' && (
              <div>
                <label className="label">Recommendation</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { v: 'close', label: 'Close case (6 sessions sufficient)' },
                    { v: 'extend', label: 'Extend to 12 sessions' },
                  ].map(r => (
                    <button
                      key={r.v}
                      type="button"
                      onClick={() => setReviewForm(f => ({ ...f, recommendation: r.v }))}
                      className={`border-2 rounded-lg py-2.5 px-3 text-sm font-medium transition-all text-left ${
                        reviewForm.recommendation === r.v
                          ? 'border-tot-green bg-tot-mist text-tot-green'
                          : 'border-gray-200 text-gray-500'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {reviewForm.type === 'closing' && (
              <div className="space-y-4 border-t border-gray-100 pt-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Closing Outcome</p>

                {/* Sessions completed vs allocated */}
                {selected && (
                  <div className="bg-gray-50 rounded-lg px-4 py-3 grid grid-cols-3 gap-3 text-center text-sm">
                    <div><p className="text-xs text-gray-400">Sessions Completed</p><p className="font-bold text-gray-800">{selected.sessions_completed}</p></div>
                    <div><p className="text-xs text-gray-400">Sessions Allocated</p><p className="font-bold text-gray-800">{selected.sessions_allocated}</p></div>
                    <div><p className="text-xs text-gray-400">Completion</p><p className="font-bold text-tot-green">{Math.round((selected.sessions_completed / selected.sessions_allocated) * 100)}%</p></div>
                  </div>
                )}

                <div>
                  <label className="label">Outcome Category</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: 'improved',     label: 'Improved',      cls: 'border-tot-green bg-tot-mist text-tot-green' },
                      { v: 'no_change',    label: 'No Change',     cls: 'border-gray-400 bg-gray-100 text-gray-700' },
                      { v: 'deteriorated', label: 'Deteriorated',  cls: 'border-red-400 bg-red-50 text-red-600' },
                    ].map(o => (
                      <button
                        key={o.v}
                        type="button"
                        onClick={() => setReviewForm(f => ({ ...f, outcome_category: o.v }))}
                        className={`border-2 rounded-lg py-2 text-sm font-medium transition-all ${
                          reviewForm.outcome_category === o.v ? o.cls : 'border-gray-200 text-gray-400'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Transition Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { v: 'discharged',     label: 'Discharged' },
                      { v: 'camhs',          label: 'Referred to CAMHS' },
                      { v: 'other_service',  label: 'Other Service' },
                      { v: 'universal',      label: 'Universal Support' },
                    ].map(t => (
                      <button
                        key={t.v}
                        type="button"
                        onClick={() => setReviewForm(f => ({ ...f, transition_type: t.v }))}
                        className={`border-2 rounded-lg py-2 text-sm font-medium transition-all ${
                          reviewForm.transition_type === t.v
                            ? 'border-tot-green bg-tot-mist text-tot-green'
                            : 'border-gray-200 text-gray-500'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">School-Reported Improvement</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: 'yes',     label: 'Yes',     cls: 'border-tot-green bg-tot-mist text-tot-green' },
                      { v: 'partial', label: 'Partial', cls: 'border-amber-400 bg-amber-50 text-amber-700' },
                      { v: 'no',      label: 'No',      cls: 'border-gray-400 bg-gray-100 text-gray-700' },
                    ].map(s => (
                      <button
                        key={s.v}
                        type="button"
                        onClick={() => setReviewForm(f => ({ ...f, school_reported_improvement: s.v }))}
                        className={`border-2 rounded-lg py-2 text-sm font-medium transition-all ${
                          reviewForm.school_reported_improvement === s.v ? s.cls : 'border-gray-200 text-gray-400'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowReview(false)} className="btn-ghost flex-1">Cancel</button>
              <button
                disabled={!reviewForm.content}
                onClick={() => setReviewDone(true)}
                className="btn-primary flex-1"
              >
                Save Review
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  )
}
