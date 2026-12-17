// Adds a school interest form submission to MailerLite (group "School interest form").
// Needs env var MAILERLITE_API_KEY in Vercel. Without it this does nothing and returns 503.
const GROUP_ID = process.env.MAILERLITE_GROUP_ID || '207092553421423786';
const t = (v, n = 1000) => String(v ?? '').trim().slice(0, n);
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const key = process.env.MAILERLITE_API_KEY;
  if (!key) return res.status(503).json({ ok: false, error: 'not configured' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b._gotcha) return res.status(200).json({ ok: true });
  const email = t(b.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ ok: false });
  const [first = '', ...rest] = t(b.name, 200).split(/\s+/);
  const r = await fetch('https://connect.mailerlite.com/api/subscribers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      email,
      groups: [GROUP_ID],
      fields: {
        name: first, last_name: rest.join(' '),
        company: t(b.school_name, 200), phone: t(b.telephone, 50),
        role: t(b.role, 200), borough: t(b.borough, 100), phase: t(b.phase, 100),
        days_per_week: t(b.days_per_week, 50), concerns: t(b.concerns),
        budget: t(b.budget, 100), start_timing: t(b.start, 100),
        school_brief: t(b.school_brief), lead_source: t(b.source, 100)
      }
    })
  });
  return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
}
