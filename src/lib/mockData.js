// Mock data for demo mode (used when Supabase is not configured)

export const MOCK_USERS = [
  { id: 'admin-1',       email: 'hello@teaoftherapy.com',  password: 'TotAdmin2025!',      role: 'admin',      name: 'Nicole Henry' },
  { id: 'counsellor-1', email: 'nmhenry92@outlook.com',    password: 'TOTCounsellor2025!', role: 'counsellor', name: 'Nicole Browne', counsellor_id: 'c-1' },
]

export const MOCK_SCHOOLS = []

export const MOCK_COUNSELLORS = []

export const MOCK_REFERRALS = []

export const MOCK_SESSIONS = []

export const MOCK_WELLBEING_AUDITS = []

export const MOCK_REVIEWS = []

export const MOCK_MONTHLY_REPORTS = []

// Counsellor pay: sessions × £40 = net pay. TOT provides clinical governance & insurance — NOT deducted from pay.
export const MOCK_COUNSELLOR_PAYMENTS = []

// Credit packs — volume-discounted pricing (Full Service)
// Starter & Primary Core: £65/credit (no discount)
// Primary Plus: £62/credit | Secondary Core: £60/credit | Secondary Plus: £57/credit | Whole School: £55/credit
export const CREDIT_PACKS = [
  { id: 'p-1', pack_name: 'Starter',        credits: 36,  price_per_credit: 65, price: 2340,  students: 3,  school_type: 'primary',   saving: 0 },
  { id: 'p-2', pack_name: 'Primary Core',   credits: 72,  price_per_credit: 65, price: 4680,  students: 6,  school_type: 'primary',   saving: 0 },
  { id: 'p-3', pack_name: 'Primary Plus',   credits: 108, price_per_credit: 62, price: 6696,  students: 9,  school_type: 'primary',   saving: 324 },
  { id: 'p-4', pack_name: 'Secondary Core', credits: 144, price_per_credit: 60, price: 8640,  students: 12, school_type: 'secondary', saving: 720 },
  { id: 'p-5', pack_name: 'Secondary Plus', credits: 240, price_per_credit: 57, price: 13680, students: 20, school_type: 'secondary', saving: 1920 },
  { id: 'p-6', pack_name: 'Whole School',   credits: 360, price_per_credit: 55, price: 19800, students: 30, school_type: 'all',       saving: 3600 },
]

// Top-up packs — always at £65/credit, no volume discount applies
export const TOPUP_PACKS = [
  { id: 'tp-1', credits: 12,  price: 780,  price_per_credit: 65, label: 'Small',          description: 'A quick boost when you need a few extra sessions.',           badge: null },
  { id: 'tp-2', credits: 20,  price: 1300, price_per_credit: 65, label: 'Standard',       description: 'Our most popular top-up for ongoing support.',                 badge: 'Most popular' },
  { id: 'tp-3', credits: 36,  price: 2340, price_per_credit: 65, label: 'Growth',         description: 'Covers a half-term\'s worth of regular weekly sessions.',      badge: null },
  { id: 'tp-4', credits: 72,  price: 4536, price_per_credit: 63, label: 'Primary Core',   description: 'A full term\'s provision — ideal for primary settings.',        badge: 'Save £144' },
  { id: 'tp-5', credits: 108, price: 6696, price_per_credit: 62, label: 'Secondary Core', description: 'Larger caseload capacity across a full term.',                  badge: 'Save £324' },
  { id: 'tp-6', credits: 144, price: 8640, price_per_credit: 60, label: 'Full Year',      description: 'Maximum value for schools with sustained high demand.',         badge: 'Best value' },
]

// Platform Only Licence — for schools using the platform without a TOT counsellor placement
// No clinical governance fee applies (no counsellor placed)
// Flat annual fee by school size. State/Academy: VAT exempt. Independent/Private: +20% VAT.
export const PLATFORM_LICENCES = [
  { id: 'pl-1', tier: 'Small',  description: 'Up to 300 pupils',  annual_fee: 2500 },
  { id: 'pl-2', tier: 'Medium', description: '301–700 pupils',    annual_fee: 3800 },
  { id: 'pl-3', tier: 'Large',  description: '701+ pupils',       annual_fee: 5000 },
]

// Clinical Governance — charged to schools termly, per counsellor assigned (£75/session)
// Annual: 11 months × £75 = £825 per counsellor
export const SUPERVISION_RATES = {
  per_month: 75,
  autumn: { months: 4, amount: 300, label: 'Autumn Term', period: 'September – December' },
  spring: { months: 4, amount: 300, label: 'Spring Term', period: 'January – April' },
  summer: { months: 3, amount: 225, label: 'Summer Term', period: 'May – July' },
  annual: 825,
}

export const MOCK_INVOICES = []

export const PRESENTING_CONCERNS = [
  { value: 'anxiety', label: 'Anxiety' },
  { value: 'depression', label: 'Depression / Low Mood' },
  { value: 'low_self_esteem', label: 'Low Self-Esteem' },
  { value: 'bereavement', label: 'Bereavement / Loss' },
  { value: 'family_breakdown', label: 'Family Breakdown' },
  { value: 'trauma', label: 'Trauma' },
  { value: 'anger', label: 'Anger / Behaviour' },
  { value: 'social_difficulties', label: 'Social Difficulties' },
  { value: 'exam_stress', label: 'Exam Stress' },
  { value: 'eating_difficulties', label: 'Eating Difficulties' },
  { value: 'self_harm', label: 'Self-Harm (non-crisis)' },
  { value: 'other', label: 'Other (describe below)' },
]

// UK Census 2021 ethnicity categories
export const ETHNICITY_OPTIONS = [
  { value: 'white_british',              label: 'White — English / Welsh / Scottish / Northern Irish / British' },
  { value: 'white_irish',                label: 'White — Irish' },
  { value: 'white_gypsy',                label: 'White — Gypsy or Irish Traveller' },
  { value: 'white_other',                label: 'White — Any other White background' },
  { value: 'mixed_white_black_caribbean',label: 'Mixed — White and Black Caribbean' },
  { value: 'mixed_white_black_african',  label: 'Mixed — White and Black African' },
  { value: 'mixed_white_asian',          label: 'Mixed — White and Asian' },
  { value: 'mixed_other',                label: 'Mixed — Any other Mixed or multiple ethnic background' },
  { value: 'asian_indian',               label: 'Asian — Indian' },
  { value: 'asian_pakistani',            label: 'Asian — Pakistani' },
  { value: 'asian_bangladeshi',          label: 'Asian — Bangladeshi' },
  { value: 'asian_chinese',              label: 'Asian — Chinese' },
  { value: 'asian_other',               label: 'Asian — Any other Asian background' },
  { value: 'black_african',             label: 'Black — African' },
  { value: 'black_caribbean',           label: 'Black — Caribbean' },
  { value: 'black_other',               label: 'Black — Any other Black, African or Caribbean background' },
  { value: 'arab',                       label: 'Other — Arab' },
  { value: 'other',                      label: 'Other — Any other ethnic group' },
  { value: 'not_stated',                 label: 'Prefer not to say / Not stated' },
]

export const REFERRAL_SOURCES = [
  { value: 'senco',         label: 'SENCO / Inclusion Team' },
  { value: 'teacher',       label: 'Class Teacher' },
  { value: 'head',          label: 'Head Teacher / Senior Leadership' },
  { value: 'parent',        label: 'Parent / Guardian' },
  { value: 'self',          label: 'Self-referral (student)' },
  { value: 'gp',            label: 'GP' },
  { value: 'social_worker', label: 'Social Worker' },
  { value: 'other',         label: 'Other' },
]

// ─── WEMWBS Assessments ───────────────────────────────────────────────────────
// responses: array of 14 integers (1–5). total_score range: 14–70
export const MOCK_WEMWBS = []

// ─── Check-In Questions (Traffic Light — rotates daily) ──────────────────────
// Answered yes (green) / unsure (amber) / no (red)
export const CHECKIN_QUESTIONS = [
  { key: 'calm_body',       text: 'Do I feel calm and relaxed in my body right now?',                       emoji: '🌿', category: 'wellbeing'  },
  { key: 'handle_feelings', text: 'Am I able to handle my feelings without them getting too big?',          emoji: '💭', category: 'wellbeing'  },
  { key: 'coping_strategy', text: 'Do I know one thing I can do right now to help myself feel better?',    emoji: '💡', category: 'wellbeing'  },
  { key: 'talk_to_someone', text: 'Do I feel like I can talk to someone about how I am feeling?',          emoji: '🗣️', category: 'wellbeing'  },
  { key: 'managing_ok',     text: 'Do I feel like I am managing okay today?',                              emoji: '⚖️', category: 'wellbeing'  },
  { key: 'belonging',       text: 'Do I feel like I belong and am welcome in this group today?',           emoji: '🤝', category: 'belonging'  },
  { key: 'adult_looking_out',text: 'Do I feel like there is an adult here who is looking out for me?',    emoji: '🛡️', category: 'belonging'  },
]

// ─── Daily Check-Ins (Waiting Room) ──────────────────────────────────────────
export const MOCK_CHECKINS = []

// ─── Early Warning System ─────────────────────────────────────────────────────
export const MOCK_EARLY_WARNINGS = []

// ─── Safeguarding Concerns ────────────────────────────────────────────────────
// Logged by counsellors; visible to School Contact / DSL
export const SAFEGUARDING_CONCERN_TYPES = [
  { value: 'physical_abuse',     label: 'Physical Abuse' },
  { value: 'emotional_abuse',    label: 'Emotional Abuse' },
  { value: 'sexual_abuse',       label: 'Sexual Abuse' },
  { value: 'neglect',            label: 'Neglect' },
  { value: 'domestic_violence',  label: 'Domestic Violence / Abuse' },
  { value: 'self_harm',          label: 'Self-Harm / Suicidal Ideation' },
  { value: 'risk_from_others',   label: 'Risk from Others' },
  { value: 'online_safety',      label: 'Online Safety / Exploitation' },
  { value: 'county_lines',       label: 'County Lines / Exploitation' },
  { value: 'other',              label: 'Other Concern' },
]

export const MOCK_SAFEGUARDING = []

// ─── My Space — student self-report trigger-word scanning (demo keyword list) ──
// NOTE: this is a simple client-side keyword match for prototyping the flow.
// A real deployment needs a DSL/clinically-reviewed word list (and ideally a
// server-side check, since a client-only list can be inspected or bypassed).
export const TRIGGER_WORD_CATEGORIES = [
  {
    concern_type: 'self_harm',
    risk_level: 'high',
    keywords: [
      'kill myself', 'end my life', 'want to die', "don't want to be here",
      'no reason to live', "can't go on", 'self harm', 'self-harm', 'selfharm',
      'cutting myself', 'hurt myself', 'hurting myself', 'overdose', 'suicide', 'suicidal',
    ],
  },
  {
    concern_type: 'sexual_abuse',
    risk_level: 'high',
    keywords: [
      'touched me', 'touching me', 'made me touch', 'inappropriately touched',
      'abused me', 'sexually abused', "made me watch", 'private parts',
    ],
  },
  {
    concern_type: 'physical_abuse',
    risk_level: 'high',
    keywords: [
      'hits me', 'hit me', 'beats me', 'beat me', 'punched me', 'punches me',
      'bruises from', 'threw me', 'strangled me', 'burns me',
    ],
  },
  {
    concern_type: 'domestic_violence',
    risk_level: 'high',
    keywords: [
      'dad hits mum', 'mum hits dad', 'dad hits my mum', 'mum hits my dad',
      'parents fighting violently', 'scared of my dad', 'scared of my mum',
      'scared when dad comes home', 'scared when mum comes home',
    ],
  },
  {
    concern_type: 'neglect',
    risk_level: 'medium',
    keywords: [
      'no food at home', 'nothing to eat at home', 'left alone all night',
      'nobody looks after me', 'no one looks after me', 'left home alone',
    ],
  },
  {
    concern_type: 'risk_from_others',
    risk_level: 'high',
    keywords: [
      'going to hurt me', 'threatening to hurt me', 'someone is threatening me',
      'afraid he will hurt me', 'afraid she will hurt me', 'said they would kill me',
    ],
  },
  {
    concern_type: 'online_safety',
    risk_level: 'high',
    keywords: [
      'someone online asked me', 'a stranger online', 'sent me photos',
      'asked me for photos', 'asked for pictures of me', 'wants to meet me from online',
    ],
  },
  {
    concern_type: 'county_lines',
    risk_level: 'high',
    keywords: [
      'asked me to carry', 'carrying something for', 'older boys make me',
      'they made me hide drugs', 'owe them money',
    ],
  },
]

// Scans free text for a trigger-word match. Returns null (no concern found)
// or { concern_type, risk_level, matched } for the FIRST category matched.
export function scanForConcern(text) {
  if (!text) return null
  const normalised = text.toLowerCase()
  for (const category of TRIGGER_WORD_CATEGORIES) {
    const matched = category.keywords.find(k => normalised.includes(k))
    if (matched) {
      return { concern_type: category.concern_type, risk_level: category.risk_level, matched }
    }
  }
  return null
}

// Writes a student self-report straight into the safeguarding log (same list
// the school DSL and TOT admin already review), so it appears immediately on
// the School Safeguarding page. In-memory only for this mock/demo build —
// a real backend would insert into Supabase and trigger a DSL email/SMS.
export function addSelfReportedSafeguardingLog({ student, school, concern }) {
  const now = new Date().toISOString()
  const entry = {
    id: `sg-sr-${Date.now()}`,
    school_id: school?.id,
    school_name: school?.name,
    counsellor_id: null,
    counsellor_name: 'Self-reported (My Space)',
    source: 'student_self_report',
    anon_username: student?.anon_username,
    student_real_name: student?.name,
    referral_id: null,
    student_initials: student?.name ? student.name.split(' ').map(n => n[0]).join('.') + '.' : '—',
    year_group: student?.year_group || '—',
    date_disclosed: now.split('T')[0],
    date_logged: now,
    concern_type: concern.concern_type,
    description: concern.description,
    immediate_action: 'Automatically flagged from a "My Space" entry (keyword match) — no adult has read the original text. DSL should contact the student directly as the first step.',
    risk_level: concern.risk_level,
    status: 'open',
    notified: ['head'],
    follow_ups: [],
    closed_at: null,
    closed_by: null,
    closure_notes: null,
  }
  MOCK_SAFEGUARDING.unshift(entry)
  return entry
}

// "I want to talk to someone" — a no-text-required request for support. Also
// lands in the safeguarding log so the DSL sees it alongside everything else.
export function addTalkRequestLog({ student, school }) {
  const now = new Date().toISOString()
  const entry = {
    id: `sg-talk-${Date.now()}`,
    school_id: school?.id,
    school_name: school?.name,
    counsellor_id: null,
    counsellor_name: 'Student request (My Space)',
    source: 'student_talk_request',
    anon_username: student?.anon_username,
    student_real_name: student?.name,
    referral_id: null,
    student_initials: student?.name ? student.name.split(' ').map(n => n[0]).join('.') + '.' : '—',
    year_group: student?.year_group || '—',
    date_disclosed: now.split('T')[0],
    date_logged: now,
    concern_type: 'other',
    description: "Student used the \"I want to talk to someone\" button in My Space. No written detail was given — please check in with the student directly.",
    immediate_action: 'Awaiting DSL contact with student.',
    risk_level: 'medium',
    status: 'open',
    notified: ['head'],
    follow_ups: [],
    closed_at: null,
    closed_by: null,
    closure_notes: null,
  }
  MOCK_SAFEGUARDING.unshift(entry)
  return entry
}

// ─── Core-10 assessments ───────────────────────────────────────────────────────
// 10 items scored 0–4 (Not at all → All the time). Clinical cutoff ≥ 11
export const CORE10_QUESTIONS = [
  { id: 'q1',  text: 'I have felt terribly alone and isolated.' },
  { id: 'q2',  text: 'I have felt tense, anxious or nervous.' },
  { id: 'q3',  text: 'I have felt I have someone to turn to for support when needed.' },
  { id: 'q4',  text: 'I have felt okay about myself.' },
  { id: 'q5',  text: 'I have felt totally lacking in energy and enthusiasm.' },
  { id: 'q6',  text: 'I have been physically violent towards others.' },
  { id: 'q7',  text: 'I have felt able to cope when things go wrong.' },
  { id: 'q8',  text: 'I have been troubled by aches, pains or other physical problems.' },
  { id: 'q9',  text: 'I have thought of hurting myself.' },
  { id: 'q10', text: 'Talking to people has felt too much for me.' },
]
// Questions 3, 4, 7 are reverse-scored (higher = better wellbeing, subtract from 4)
export const CORE10_REVERSE = ['q3', 'q4', 'q7']

export const MOCK_CORE10 = []

// ── Support / Issue Reports ──────────────────────────────────────────────────
// Submitted by any user (school contact, counsellor, teacher); alerted to admin
export const MOCK_SUPPORT_TICKETS = []

export const SUPPORT_TICKET_TYPES = [
  { value: 'technical',   label: 'Technical Issue' },
  { value: 'billing',     label: 'Billing Query' },
  { value: 'safeguarding',label: 'Safeguarding Support' },
  { value: 'referral',    label: 'Referral / Student Concern' },
  { value: 'other',       label: 'Other' },
]
