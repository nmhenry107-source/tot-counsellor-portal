# 🍵 TOT School Portal

**Tea of Therapy (CIC)** — Credit-based children's therapy management portal.

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Demo Logins

| Role | Email | Password |
|---|---|---|
| TOT Admin | `admin@teaoftherapy.co.uk` | `admin123` |
| School (DSL) | `dsl@greenfield.sch.uk` | `school123` |
| Counsellor | `emma@counsellor.com` | `counsel123` |

## Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS (TOT brand green theme)
- **Routing**: React Router v6
- **Backend/DB**: Supabase (PostgreSQL + Auth + RLS)
- **Payments**: Stripe (top-up credits)
- **Icons**: Lucide React

## Project Structure

```
src/
├── contexts/AuthContext.jsx     # Auth state (mock + Supabase)
├── lib/
│   ├── supabase.js              # Supabase client
│   └── mockData.js              # Demo data (used without Supabase)
├── components/
│   ├── layout/                  # Sidebar, Layout wrapper
│   └── ui/                      # StatCard, CreditBar, Badge, Modal
└── pages/
    ├── auth/Login.jsx
    ├── school/                  # Dashboard, Referrals, Reports, TopUp
    ├── admin/                   # Dashboard, Schools, Counsellors, Referrals, Payments, Reports
    └── counsellor/              # Dashboard, Students, Sessions, Payments
```

## Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Copy `.env.example` → `.env` and fill in your keys
4. Replace mock auth in `AuthContext.jsx` with real Supabase auth calls

## Connecting Stripe

1. Add your Stripe keys to `.env`
2. In `TopUp.jsx`, replace the simulated payment with `@stripe/stripe-js` integration
3. Deploy a webhook endpoint (e.g. Vercel Edge Function) to handle `payment_intent.succeeded`

## Key Features

- **3 role portals**: Admin, School, Counsellor (fully isolated via RLS)
- **Credit system**: Auto-deducts on session delivery; alerts at <12 credits
- **Referral flow**: School submits → Admin assigns counsellor → Counsellor logs sessions
- **Session 6 review**: Auto-flags for half-term review; extend to 12 or close
- **Wellbeing audits**: SDQ / WEMWBS / RCADS before/after scoring
- **Monthly reports**: PDF-ready, anonymised, theme tagging
- **Counsellor pay**: Sessions × £35 − £75 supervision = net pay
- **GDPR compliant**: Initials only, no full student names, encrypted session notes

## Deployment (Vercel)

```bash
npm run build
# deploy dist/ to Vercel, Netlify, or any static host
# add VITE_* env vars in your hosting dashboard
```
