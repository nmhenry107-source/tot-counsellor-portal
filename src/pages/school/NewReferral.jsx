import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../../components/layout/Layout'
import { CheckCircle } from 'lucide-react'
import { PRESENTING_CONCERNS, ETHNICITY_OPTIONS, REFERRAL_SOURCES } from '../../lib/mockData'

const YEAR_GROUPS = [
  'Reception', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6',
  'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12', 'Year 13',
]

const STEPS = ['Student & Concern', 'Background & Context', 'Consent & Submit']

function TriOption({ label, value, current, onChange }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {['yes', 'no', 'unknown'].map(v => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`border-2 rounded-lg py-2 text-sm font-medium transition-all capitalize ${
              current === v
                ? v === 'yes' ? 'border-tot-green bg-tot-mist text-tot-green'
                  : v === 'no' ? 'border-gray-400 bg-gray-100 text-gray-700'
                  : 'border-amber-400 bg-amber-50 text-amber-700'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

function YesNoOption({ label, value, onChange }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {['yes', 'no'].map(v => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={`border-2 rounded-lg py-2 text-sm font-medium transition-all capitalize ${
              value === v
                ? v === 'yes' ? 'border-tot-green bg-tot-mist text-tot-green' : 'border-gray-400 bg-gray-100 text-gray-700'
                : 'border-gray-200 text-gray-400'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function NewReferral() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    // Step 1
    initials: '',
    year_group: '',
    presenting_concern: '',
    presenting_detail: '',
    urgency: 'medium',
    sessions_requested: '6',
    // Step 2
    ethnicity: '',
    send_status: '',
    lac_status: '',
    fsm_eligible: '',
    eal: '',
    referral_source: '',
    camhs_waiting_list: '',
    previous_camhs: '',
    // Step 3
    consent_confirmed: false,
    safeguarding_noted: false,
  })
  const [errors, setErrors] = useState({})

  const set = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const validateStep1 = () => {
    const e = {}
    if (!form.initials.trim()) e.initials = 'Required'
    if (!form.year_group) e.year_group = 'Required'
    if (!form.presenting_concern) e.presenting_concern = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e = {}
    if (!form.referral_source) e.referral_source = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep3 = () => {
    const e = {}
    if (!form.consent_confirmed) e.consent_confirmed = 'Parent/guardian consent must be confirmed'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validateStep3()) return
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <Layout title="Referral Submitted" subtitle="Thank you">
        <div className="max-w-lg mx-auto card p-8 text-center">
          <div className="w-16 h-16 bg-tot-mist rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-tot-green" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Referral Received</h2>
          <p className="text-gray-600 text-sm mb-6">
            We've received your referral for <strong>{form.initials}</strong>.
            The TOT admin team will match a counsellor and be in touch within 2 working days.
          </p>
          <div className="bg-tot-mist rounded-lg px-4 py-3 text-sm text-tot-green font-medium mb-6">
            1 credit will be allocated when sessions begin.
          </div>
          <button onClick={() => navigate('/school/referrals')} className="btn-primary w-full">
            Back to Referrals
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="New Referral" subtitle="Refer a student for therapy support">
      <div className="max-w-2xl mx-auto">
        {/* Step indicator */}
        <div className="flex items-center gap-0 mb-8">
          {STEPS.map((label, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  step > i + 1 ? 'bg-tot-green text-white' : step === i + 1 ? 'bg-tot-green text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? 'text-tot-green' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-gray-200 mx-3" />}
            </React.Fragment>
          ))}
        </div>

        <div className="card p-6">
          {/* ── STEP 1: Student & Concern ── */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3 text-sm text-amber-700">
                <strong>Safeguarding reminder:</strong> No full student names are stored. Use initials only (e.g. A.B.). All data is UK-hosted and GDPR compliant.
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Student Initials <span className="text-red-400">*</span></label>
                  <input
                    className={`input ${errors.initials ? 'border-red-400' : ''}`}
                    placeholder="e.g. A.B."
                    value={form.initials}
                    onChange={e => set('initials', e.target.value)}
                  />
                  {errors.initials && <p className="text-xs text-red-500 mt-1">{errors.initials}</p>}
                  <p className="text-xs text-gray-400 mt-1">Initials only — no full names</p>
                </div>
                <div>
                  <label className="label">Year Group <span className="text-red-400">*</span></label>
                  <select
                    className={`input ${errors.year_group ? 'border-red-400' : ''}`}
                    value={form.year_group}
                    onChange={e => set('year_group', e.target.value)}
                  >
                    <option value="">Select year group</option>
                    {YEAR_GROUPS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                  {errors.year_group && <p className="text-xs text-red-500 mt-1">{errors.year_group}</p>}
                </div>
              </div>

              <div>
                <label className="label">Presenting Concern <span className="text-red-400">*</span></label>
                <select
                  className={`input ${errors.presenting_concern ? 'border-red-400' : ''}`}
                  value={form.presenting_concern}
                  onChange={e => set('presenting_concern', e.target.value)}
                >
                  <option value="">Select primary concern</option>
                  {PRESENTING_CONCERNS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
                {errors.presenting_concern && <p className="text-xs text-red-500 mt-1">{errors.presenting_concern}</p>}
              </div>

              <div>
                <label className="label">Additional Context</label>
                <textarea
                  className="input resize-none"
                  rows={4}
                  placeholder="Describe the student's difficulties, any recent events, or context that would help the counsellor prepare…"
                  value={form.presenting_detail}
                  onChange={e => set('presenting_detail', e.target.value)}
                />
                <p className="text-xs text-gray-400 mt-1">Visible to TOT admin and the assigned counsellor only.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Urgency Level</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { v: 'low',    color: 'border-tot-green text-tot-green bg-tot-mist' },
                      { v: 'medium', color: 'border-amber-400 text-amber-600 bg-amber-50' },
                      { v: 'high',   color: 'border-red-400 text-red-600 bg-red-50' },
                    ].map(u => (
                      <button
                        key={u.v}
                        type="button"
                        onClick={() => set('urgency', u.v)}
                        className={`border-2 rounded-lg py-2 text-sm font-medium capitalize transition-all ${
                          form.urgency === u.v ? u.color : 'border-gray-200 text-gray-400'
                        }`}
                      >
                        {u.v}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Initial Sessions</label>
                  <select
                    className="input"
                    value={form.sessions_requested}
                    onChange={e => set('sessions_requested', e.target.value)}
                  >
                    <option value="6">6 sessions (minimum)</option>
                    <option value="8">8 sessions</option>
                    <option value="10">10 sessions</option>
                    <option value="12">12 sessions (maximum)</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Review at session 6 — can extend to 12</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => { if (validateStep1()) setStep(2) }}
                  className="btn-primary px-8"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: Background & Context ── */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-700">
                This information is collected for equity monitoring and impact reporting only. It is anonymised in all reports and never shared in identifiable form.
              </div>

              <div>
                <label className="label">Ethnicity (UK Census 2021)</label>
                <select
                  className="input"
                  value={form.ethnicity}
                  onChange={e => set('ethnicity', e.target.value)}
                >
                  <option value="">Select or prefer not to say</option>
                  {ETHNICITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <TriOption label="SEND Status" value={form.send_status} current={form.send_status} onChange={v => set('send_status', v)} />
                <TriOption label="Looked After Child (LAC)" value={form.lac_status} current={form.lac_status} onChange={v => set('lac_status', v)} />
                <TriOption label="Free School Meals (FSM)" value={form.fsm_eligible} current={form.fsm_eligible} onChange={v => set('fsm_eligible', v)} />
                <YesNoOption label="English as Additional Language (EAL)" value={form.eal} onChange={v => set('eal', v)} />
              </div>

              <div>
                <label className="label">Referral Source <span className="text-red-400">*</span></label>
                <select
                  className={`input ${errors.referral_source ? 'border-red-400' : ''}`}
                  value={form.referral_source}
                  onChange={e => set('referral_source', e.target.value)}
                >
                  <option value="">Who is making this referral?</option>
                  {REFERRAL_SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                {errors.referral_source && <p className="text-xs text-red-500 mt-1">{errors.referral_source}</p>}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-4">
                <p className="text-sm font-semibold text-gray-700">CAMHS History</p>
                <div className="grid grid-cols-2 gap-4">
                  <TriOption label="Currently on CAMHS waiting list" value={form.camhs_waiting_list} current={form.camhs_waiting_list} onChange={v => set('camhs_waiting_list', v)} />
                  <TriOption label="Previous CAMHS referral" value={form.previous_camhs} current={form.previous_camhs} onChange={v => set('previous_camhs', v)} />
                </div>
              </div>

              <div className="flex justify-between gap-3">
                <button type="button" onClick={() => setStep(1)} className="btn-ghost">← Back</button>
                <button
                  type="button"
                  onClick={() => { if (validateStep2()) setStep(3) }}
                  className="btn-primary px-8"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Consent & Submit ── */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-2">
                <h3 className="font-semibold text-gray-700 mb-3">Referral Summary</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><span className="text-gray-500">Student:</span> <span className="font-medium">{form.initials}</span></div>
                  <div><span className="text-gray-500">Year:</span> <span className="font-medium">{form.year_group}</span></div>
                  <div><span className="text-gray-500">Concern:</span> <span className="font-medium capitalize">{form.presenting_concern.replace('_', ' ')}</span></div>
                  <div><span className="text-gray-500">Urgency:</span> <span className="font-medium capitalize">{form.urgency}</span></div>
                  <div><span className="text-gray-500">Sessions:</span> <span className="font-medium">{form.sessions_requested}</span></div>
                  <div><span className="text-gray-500">SEND:</span> <span className="font-medium capitalize">{form.send_status || '—'}</span></div>
                  <div><span className="text-gray-500">FSM:</span> <span className="font-medium capitalize">{form.fsm_eligible || '—'}</span></div>
                  <div><span className="text-gray-500">CAMHS waiting:</span> <span className="font-medium capitalize">{form.camhs_waiting_list || '—'}</span></div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-tot-green focus:ring-tot-light"
                    checked={form.consent_confirmed}
                    onChange={e => set('consent_confirmed', e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    <strong>Parent/guardian consent confirmed.</strong> I confirm that written consent has been obtained from the student's parent or guardian for them to receive therapeutic support through Tea of Therapy. This consent form is held on the school's safeguarding file.
                  </span>
                </label>
                {errors.consent_confirmed && (
                  <p className="text-xs text-red-500 ml-7">{errors.consent_confirmed}</p>
                )}

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-tot-green focus:ring-tot-light"
                    checked={form.safeguarding_noted}
                    onChange={e => set('safeguarding_noted', e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    I confirm there are no active safeguarding concerns that require immediate referral to CAMHS or statutory services. If this changes, I will notify TOT admin immediately.
                  </span>
                </label>
              </div>

              <div className="bg-tot-mist rounded-lg px-4 py-3 text-sm text-tot-green">
                <strong>Credits:</strong> This referral will use <strong>{form.sessions_requested} credits</strong> from your school's balance when sessions begin.
              </div>

              <div className="flex justify-between gap-3">
                <button type="button" onClick={() => setStep(2)} className="btn-ghost">← Back</button>
                <button type="submit" className="btn-primary px-8">Submit Referral</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  )
}
