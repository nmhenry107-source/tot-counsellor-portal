import React, { useState } from 'react'
import Layout from '../../components/layout/Layout'
import Modal from '../../components/ui/Modal'
import { Plus, CheckCircle, Lock } from 'lucide-react'
import { MOCK_SESSIONS, MOCK_REFERRALS } from '../../lib/mockData'
import { useAuth } from '../../contexts/AuthContext'

export default function CounsellorSessions() {
  const { user } = useAuth()
  const counsellorId = user?.counsellor_id || 'c-1'
  const myReferrals = MOCK_REFERRALS.filter(r => r.counsellor_id === counsellorId)
  const [sessions, setSessions] = useState(MOCK_SESSIONS.filter(s => s.counsellor_id === counsellorId))
  const [showLog, setShowLog] = useState(false)
  const [logDone, setLogDone] = useState(false)
  const [form, setForm] = useState({ referral_id: '', date: '', notes: '' })
  const [selectedReferral, setSelectedReferral] = useState(null)

  const handleReferralChange = (id) => {
    const ref = myReferrals.find(r => r.id === id)
    setSelectedReferral(ref || null)
    setForm(f => ({ ...f, referral_id: id }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const existingSessions = sessions.filter(s => s.referral_id === form.referral_id)
    const newSession = {
      id: `s-new-${Date.now()}`,
      referral_id: form.referral_id,
      counsellor_id: counsellorId,
      session_number: existingSessions.length + 1,
      date: form.date,
      notes: form.notes,
      credit_deducted: true,
    }
    setSessions(prev => [...prev, newSession])
    setLogDone(true)
  }

  // Group sessions by student
  const sessionsByStudent = myReferrals.map(r => ({
    referral: r,
    sessions: sessions.filter(s => s.referral_id === r.id).sort((a, b) => a.session_number - b.session_number),
  }))

  return (
    <Layout title="Sessions" subtitle="Log and review all therapy sessions">
      <div className="flex justify-end mb-6">
        <button
          onClick={() => { setShowLog(true); setLogDone(false); setForm({ referral_id: '', date: '', notes: '' }); setSelectedReferral(null) }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={15} /> Log Session
        </button>
      </div>

      <div className="space-y-6">
        {sessionsByStudent.map(({ referral: r, sessions: sList }) => (
          <div key={r.id} className="card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-800">{r.initials}</h3>
                  <span className="text-xs text-gray-400">{r.year_group} · {r.school_name}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {sList.length} sessions logged · {r.sessions_allocated - sList.length} remaining
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {Array.from({ length: r.sessions_allocated }, (_, i) => (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded-sm transition-colors ${
                        i < sList.length ? 'bg-tot-green' : 'bg-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-500 ml-1">{sList.length}/{r.sessions_allocated}</span>
              </div>
            </div>

            {sList.length === 0 ? (
              <div className="px-5 py-6 text-sm text-gray-400 text-center">No sessions logged yet.</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {sList.map(s => (
                  <div key={s.id} className="px-5 py-3.5">
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 bg-tot-mist rounded-full flex items-center justify-center text-tot-green text-xs font-bold flex-shrink-0 mt-0.5">
                        {s.session_number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-gray-700">Session {s.session_number}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">{s.date}</span>
                            <CheckCircle size={13} className="text-tot-green" />
                          </div>
                        </div>
                        <div className="flex items-start gap-1.5 mt-1">
                          <Lock size={11} className="text-gray-300 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-gray-500 italic leading-relaxed">{s.notes}</p>
                        </div>
                        {s.session_number === 6 && (
                          <span className="badge-blue text-xs mt-1.5 inline-block">Half-term review point</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Log session modal */}
      <Modal open={showLog} onClose={() => setShowLog(false)} title="Log a Session" size="lg">
        {logDone ? (
          <div className="text-center py-4">
            <CheckCircle size={40} className="text-tot-green mx-auto mb-3" />
            <p className="font-semibold text-gray-800">Session Logged</p>
            <p className="text-sm text-gray-500 mt-1">1 credit has been deducted from the school's balance.</p>
            <button onClick={() => setShowLog(false)} className="btn-primary mt-4 px-8">Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 text-xs text-amber-700 flex items-center gap-2">
              <Lock size={12} /> Session notes are encrypted and only visible to you and TOT admin.
            </div>
            <div>
              <label className="label">Student</label>
              <select
                className="input"
                value={form.referral_id}
                onChange={e => handleReferralChange(e.target.value)}
                required
              >
                <option value="">Select student…</option>
                {myReferrals.filter(r => r.status === 'active' || r.status === 'at_review').map(r => (
                  <option key={r.id} value={r.id}>
                    {r.initials} — {r.year_group}, {r.school_name}
                    ({sessions.filter(s => s.referral_id === r.id).length + 1} of {r.sessions_allocated})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Session Date</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label">Session Notes</label>
              <textarea
                className="input resize-none"
                rows={5}
                placeholder="Clinical notes for this session. These are confidential and encrypted. Include key themes, interventions used, student response, and any concerns…"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                required
              />
              <p className="text-xs text-gray-400 mt-1">
                Notes are stored encrypted. They will be destroyed after 5 years per safeguarding policy.
              </p>
            </div>
            {selectedReferral?.sessions_completed === 5 && (
              <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs text-blue-700">
                ⚠ This will be Session 6 — a half-term review will be required after this session.
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowLog(false)} className="btn-ghost flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Save Session</button>
            </div>
          </form>
        )}
      </Modal>
    </Layout>
  )
}
