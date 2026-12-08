// Mock data for demo mode (used when Supabase is not configured)

export const MOCK_USERS = [
  // ── Real accounts ────────────────────────────────────────────────────────
  { id: 'admin-1',      email: 'hello@teaoftherapy.com',    password: 'TotAdmin2025!',       role: 'admin',      name: 'Nicole Henry' },
  { id: 'school-1',    email: 'nmhenry92@outlook.com',      password: 'TOTSchool2025!',      role: 'school',     name: 'Nicole Henry', school_id: 'school-1', sub_role: 'head' },
  { id: 'counsellor-1',email: 'nmhenry92@outlook.com',      password: 'TOTCounsellor2025!',  role: 'counsellor', name: 'Nicole Browne', counsellor_id: 'c-1' },
  { id: 'counsellor-2',email: 'nh@thenicolehenry.com',      password: 'TOTCounsellor2025!',  role: 'counsellor', name: 'Nicole Henry',  counsellor_id: 'c-2' },
  { id: 'teacher-1',   email: 'nmhenry107@gmail.com',       password: 'TOTTeacher2025!',     role: 'school',     name: 'Nicole Henry', school_id: 'school-1', sub_role: 'teacher' },
  // ── Student account (My Space) — real identity for login/safeguarding, but
  //    students are only ever shown their anon_username inside the product ──
  { id: 'student-1',  email: 'amelia.t@greenfield.sch.uk',  password: 'MySpace2025!',        role: 'student',    name: 'Amelia Turner', school_id: 'school-1', year_group: 'Year 5', anon_username: 'BlueFox82' },
]

export const MOCK_SCHOOLS = [
  {
    id: 'school-1',
    urn: '123456',
    name: 'Greenfield Primary School',
    address: '12 Elm Road, Manchester, M1 2AB',
    contact_name: 'Sarah Mitchell',
    email: 'dsl@greenfield.sch.uk',
    phone: '0161 234 5678',
    pack_type: 'Primary Core',
    product_type: 'full_service',   // TOT places counsellor
    school_type:  'state',          // VAT exempt
    credits_allocated: 72,
    credits_used: 48,
    credits_remaining: 24,
    finance_email: 'finance@greenfield.sch.uk',
    teacher_email: 'nmhenry107@gmail.com',
    teacher_password: 'TOTTeacher2025!',
    created_at: '2024-09-01',
    status: 'active',
  },
  {
    id: 'school-2',
    urn: '123457',
    name: 'Oakwood Secondary Academy',
    address: '55 Oak Lane, Manchester, M3 7CD',
    contact_name: 'James Patel',
    email: 'senco@oakwood.sch.uk',
    phone: '0161 987 6543',
    pack_type: 'Secondary Core',
    product_type: 'full_service',
    school_type:  'state',
    credits_allocated: 144,
    credits_used: 96,
    credits_remaining: 48,
    created_at: '2024-09-01',
    status: 'active',
  },
  {
    id: 'school-3',
    urn: '123458',
    name: 'St. Mary\'s C of E Primary',
    address: '8 Church Street, Salford, M5 3EF',
    contact_name: 'Helen Brooks',
    email: 'head@stmarys.sch.uk',
    phone: '0161 111 2222',
    pack_type: 'Starter',
    product_type: 'full_service',
    school_type:  'independent',    // VAT applies (20%)
    credits_allocated: 36,
    credits_used: 30,
    credits_remaining: 6,
    created_at: '2024-09-15',
    status: 'active',
  },
  {
    id: 'school-4',
    urn: '123459',
    name: 'Birchwood Junior School',
    address: '22 Birch Avenue, Stockport, SK1 4GH',
    contact_name: 'Tom Henderson',
    email: 'admin@birchwood.sch.uk',
    phone: '0161 333 4444',
    pack_type: 'Platform Licence — Medium',
    product_type: 'platform_licence',  // School's own counsellor — no credits
    school_type:  'state',
    credits_allocated: 0,
    credits_used: 0,
    credits_remaining: 0,
    created_at: '2024-10-01',
    status: 'active',
  },
  {
    id: 'school-5',
    urn: '123460',
    name: 'Riverside Community School',
    address: '3 Riverside Way, Bolton, BL1 5JK',
    contact_name: 'Amanda Clarke',
    email: 'head@riverside.sch.uk',
    phone: '01204 567 890',
    pack_type: '30-Day Trial',
    product_type: 'full_service',
    school_type: 'state',
    credits_allocated: 9999,
    credits_used: 12,
    credits_remaining: 9987,
    is_trial: true,
    trial_start: '2025-04-22',
    trial_end: '2025-05-23',
    created_at: '2025-04-22',
    status: 'active',
  },
]

export const MOCK_COUNSELLORS = [
  { id: 'c-1', name: 'Emma Clarke',   email: 'emma@counsellor.com',   tier: 'Accredited', employed_by: 'tot',    school_id: 'school-1', pay_per_session: 40, dbs_checked: true,  bacp_member: true,  insurance_covered: true, governance_covered: true, status: 'active',   sessions_this_month: 14 },
  { id: 'c-2', name: 'James Wright',  email: 'james@counsellor.com',  tier: 'Associate',  employed_by: 'tot',    school_id: 'school-2', pay_per_session: 40, dbs_checked: true,  bacp_member: true,  insurance_covered: true, governance_covered: true, status: 'active',   sessions_this_month: 9  },
  { id: 'c-3', name: 'Priya Sharma',  email: 'priya@counsellor.com',  tier: 'Senior',     employed_by: 'school', school_id: 'school-3', pay_per_session: 40, dbs_checked: true,  bacp_member: true,  insurance_covered: true, governance_covered: true, status: 'active',   sessions_this_month: 11 },
  { id: 'c-4', name: 'Daniel Cooper', email: 'daniel@counsellor.com', tier: 'Associate',  employed_by: 'school', school_id: 'school-4', pay_per_session: 40, dbs_checked: false, bacp_member: false, insurance_covered: true, governance_covered: true, status: 'inactive', sessions_this_month: 0  },
]

export const MOCK_REFERRALS = [
  {
    id: 'ref-1',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: 'c-1',
    counsellor_name: 'Emma Clarke',
    initials: 'A.B.',
    year_group: 'Year 4',
    presenting_concern: 'anxiety',
    presenting_detail: 'Persistent worry about school performance and social situations',
    urgency: 'high',
    status: 'active',
    sessions_allocated: 12,
    sessions_completed: 7,
    created_at: '2024-10-05',
    consent_confirmed: true,
    // Demographics
    gender: 'female',
    ethnicity: 'white_british',
    ethnicity_label: 'White — British',
    send_status: 'no',
    lac_status: 'no',
    fsm_eligible: 'yes',
    eal: 'no',
    referral_source: 'teacher',
    camhs_waiting_list: 'no',
    previous_camhs: 'no',
  },
  {
    id: 'ref-2',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: 'c-1',
    counsellor_name: 'Emma Clarke',
    initials: 'C.D.',
    year_group: 'Year 6',
    presenting_concern: 'low_self_esteem',
    presenting_detail: 'Negative self-talk, avoidance of group activities',
    urgency: 'medium',
    status: 'at_review',
    sessions_allocated: 6,
    sessions_completed: 6,
    created_at: '2024-10-12',
    consent_confirmed: true,
    // Demographics
    gender: 'male',
    ethnicity: 'mixed_white_asian',
    ethnicity_label: 'Mixed — White and Asian',
    send_status: 'yes',
    lac_status: 'no',
    fsm_eligible: 'no',
    eal: 'no',
    referral_source: 'senco',
    camhs_waiting_list: 'no',
    previous_camhs: 'no',
  },
  {
    id: 'ref-3',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: 'c-2',
    counsellor_name: 'James Wright',
    initials: 'E.F.',
    year_group: 'Year 5',
    presenting_concern: 'bereavement',
    presenting_detail: 'Loss of grandparent, withdrawal from peers',
    urgency: 'medium',
    status: 'active',
    sessions_allocated: 8,
    sessions_completed: 3,
    created_at: '2024-11-01',
    consent_confirmed: true,
    // Demographics
    gender: 'female',
    ethnicity: 'white_british',
    ethnicity_label: 'White — British',
    send_status: 'no',
    lac_status: 'no',
    fsm_eligible: 'yes',
    eal: 'no',
    referral_source: 'parent',
    camhs_waiting_list: 'no',
    previous_camhs: 'no',
  },
  {
    id: 'ref-4',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: null,
    counsellor_name: null,
    initials: 'G.H.',
    year_group: 'Year 3',
    presenting_concern: 'family_breakdown',
    presenting_detail: 'Parents recently separated, behavioural changes at school',
    urgency: 'high',
    status: 'pending',
    sessions_allocated: 6,
    sessions_completed: 0,
    created_at: '2024-11-20',
    consent_confirmed: true,
    // Demographics
    gender: 'male',
    ethnicity: 'black_caribbean',
    ethnicity_label: 'Black — Caribbean',
    send_status: 'unknown',
    lac_status: 'yes',
    fsm_eligible: 'yes',
    eal: 'no',
    referral_source: 'senco',
    camhs_waiting_list: 'unknown',
    previous_camhs: 'no',
  },
  {
    id: 'ref-5',
    school_id: 'school-2',
    school_name: 'Oakwood Secondary Academy',
    counsellor_id: 'c-3',
    counsellor_name: 'Priya Sharma',
    initials: 'I.J.',
    year_group: 'Year 9',
    presenting_concern: 'depression',
    presenting_detail: 'Low mood, loss of interest in activities',
    urgency: 'high',
    status: 'active',
    sessions_allocated: 12,
    sessions_completed: 5,
    created_at: '2024-10-10',
    consent_confirmed: true,
    // Demographics
    gender: 'female',
    ethnicity: 'asian_pakistani',
    ethnicity_label: 'Asian — Pakistani',
    send_status: 'no',
    lac_status: 'no',
    fsm_eligible: 'no',
    eal: 'yes',
    referral_source: 'self',
    camhs_waiting_list: 'yes',
    previous_camhs: 'yes',
  },
  {
    id: 'ref-6',
    school_id: 'school-2',
    school_name: 'Oakwood Secondary Academy',
    counsellor_id: null,
    counsellor_name: null,
    initials: 'K.L.',
    year_group: 'Year 10',
    presenting_concern: 'anxiety',
    presenting_detail: 'Exam anxiety, panic attacks',
    urgency: 'medium',
    status: 'pending',
    sessions_allocated: 6,
    sessions_completed: 0,
    created_at: '2024-11-22',
    consent_confirmed: true,
    // Demographics
    gender: 'non_binary',
    ethnicity: 'white_british',
    ethnicity_label: 'White — British',
    send_status: 'yes',
    lac_status: 'no',
    fsm_eligible: 'no',
    eal: 'no',
    referral_source: 'parent',
    camhs_waiting_list: 'no',
    previous_camhs: 'no',
  },
]

export const MOCK_SESSIONS = [
  { id: 's-1', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 1, date: '2024-10-12', notes: 'Initial assessment completed. Student presented with significant anxiety around peer relationships.', credit_deducted: true },
  { id: 's-2', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 2, date: '2024-10-19', notes: 'Explored worry patterns. Introduced breathing techniques.', credit_deducted: true },
  { id: 's-3', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 3, date: '2024-10-26', notes: 'Practiced grounding exercises. Student reports slight improvement.', credit_deducted: true },
  { id: 's-4', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 4, date: '2024-11-02', notes: 'Explored triggers. Created personalised coping toolkit.', credit_deducted: true },
  { id: 's-5', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 5, date: '2024-11-09', notes: 'Role-play scenarios for social situations. Student engaged well.', credit_deducted: true },
  { id: 's-6', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 6, date: '2024-11-16', notes: 'Half-term review. Significant progress noted. Extending to 12 sessions.', credit_deducted: true },
  { id: 's-7', referral_id: 'ref-1', counsellor_id: 'c-1', session_number: 7, date: '2024-11-23', notes: 'Building on progress. Student initiating more peer contact.', credit_deducted: true },
  { id: 's-8', referral_id: 'ref-3', counsellor_id: 'c-2', session_number: 1, date: '2024-11-08', notes: 'Initial meeting. Student quiet but engaged. Discussed grief process.', credit_deducted: true },
  { id: 's-9', referral_id: 'ref-3', counsellor_id: 'c-2', session_number: 2, date: '2024-11-15', notes: 'Used drawing to express feelings. Student opened up about loss.', credit_deducted: true },
  { id: 's-10', referral_id: 'ref-3', counsellor_id: 'c-2', session_number: 3, date: '2024-11-22', notes: 'Memory box activity. Positive engagement with memory of grandparent.', credit_deducted: true },
]

// Audits use SDQ and/or RCADS only. Lower = better for both tools.
export const MOCK_WELLBEING_AUDITS = [
  { id: 'wa-1', referral_id: 'ref-1', type: 'before', tools_used: ['SDQ'],         sdq_score: 22, rcads_score: null, completed_at: '2024-10-12', initials: 'A.B.' },
  { id: 'wa-2', referral_id: 'ref-1', type: 'after',  tools_used: ['SDQ'],         sdq_score: 14, rcads_score: null, completed_at: '2024-11-23', initials: 'A.B.' },
  { id: 'wa-3', referral_id: 'ref-2', type: 'before', tools_used: ['SDQ'],         sdq_score: 19, rcads_score: null, completed_at: '2024-10-19', initials: 'C.D.' },
  { id: 'wa-4', referral_id: 'ref-2', type: 'after',  tools_used: ['SDQ'],         sdq_score: 11, rcads_score: null, completed_at: '2024-11-16', initials: 'C.D.' },
  { id: 'wa-5', referral_id: 'ref-3', type: 'before', tools_used: ['SDQ'],         sdq_score: 16, rcads_score: null, completed_at: '2024-11-08', initials: 'E.F.' },
  { id: 'wa-6', referral_id: 'ref-5', type: 'before', tools_used: ['SDQ','RCADS'], sdq_score: 21, rcads_score: 48,   completed_at: '2024-10-17', initials: 'I.J.' },
  { id: 'wa-7', referral_id: 'ref-5', type: 'after',  tools_used: ['SDQ','RCADS'], sdq_score: 14, rcads_score: 31,   completed_at: '2024-11-21', initials: 'I.J.' },
]

export const MOCK_REVIEWS = [
  {
    id: 'rv-1',
    referral_id: 'ref-1',
    type: 'half_term',
    content: 'Student A.B. has shown marked improvement in managing anxiety triggers over the first 6 sessions. Breathing techniques are being used independently in class. Social interactions have increased. Recommendation: extend to 12 sessions to consolidate progress and build further resilience strategies.',
    recommendation: 'extend',
    created_by: 'c-1',
    counsellor_name: 'Emma Clarke',
    visible_to_school: true,
    created_at: '2024-11-16',
    initials: 'A.B.',
  },
  {
    id: 'rv-2',
    referral_id: 'ref-2',
    type: 'closing',
    content: 'Student C.D. has completed 6 sessions focusing on self-esteem and confidence building. Significant progress has been made — student is now actively participating in group activities and demonstrating positive self-talk. Outcome: discharged. School staff to continue encouragement of peer engagement.',
    recommendation: 'close',
    outcome_category: 'improved',
    transition_type: 'discharged',
    school_reported_improvement: 'yes',
    created_by: 'c-1',
    counsellor_name: 'Emma Clarke',
    visible_to_school: true,
    created_at: '2024-11-16',
    initials: 'C.D.',
  },
]

export const MOCK_MONTHLY_REPORTS = [
  {
    id: 'mr-1',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    month: 11,
    year: 2024,
    credits_used: 16,
    students_active: 3,
    themes: ['anxiety', 'bereavement', 'low self-esteem'],
    generated_at: '2024-11-30',
  },
  {
    id: 'mr-2',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    month: 10,
    year: 2024,
    credits_used: 20,
    students_active: 3,
    themes: ['anxiety', 'low self-esteem'],
    generated_at: '2024-10-31',
  },
  {
    id: 'mr-3',
    school_id: 'school-2',
    school_name: 'Oakwood Secondary Academy',
    month: 11,
    year: 2024,
    credits_used: 22,
    students_active: 4,
    themes: ['depression', 'anxiety', 'exam stress', 'family breakdown'],
    generated_at: '2024-11-30',
  },
]

// Counsellor pay: sessions × £40 = net pay. TOT provides clinical governance & insurance — NOT deducted from pay.
export const MOCK_COUNSELLOR_PAYMENTS = [
  { id: 'cp-1', counsellor_id: 'c-1', counsellor_name: 'Emma Clarke',  month: 11, year: 2024, sessions_delivered: 14, gross_pay: 560, net_pay: 560, status: 'pending' },
  { id: 'cp-2', counsellor_id: 'c-2', counsellor_name: 'James Wright', month: 11, year: 2024, sessions_delivered: 9,  gross_pay: 360, net_pay: 360, status: 'pending' },
  { id: 'cp-3', counsellor_id: 'c-3', counsellor_name: 'Priya Sharma', month: 11, year: 2024, sessions_delivered: 11, gross_pay: 440, net_pay: 440, status: 'pending' },
  { id: 'cp-4', counsellor_id: 'c-1', counsellor_name: 'Emma Clarke',  month: 10, year: 2024, sessions_delivered: 12, gross_pay: 480, net_pay: 480, status: 'paid' },
  { id: 'cp-5', counsellor_id: 'c-2', counsellor_name: 'James Wright', month: 10, year: 2024, sessions_delivered: 10, gross_pay: 400, net_pay: 400, status: 'paid' },
  { id: 'cp-6', counsellor_id: 'c-3', counsellor_name: 'Priya Sharma', month: 10, year: 2024, sessions_delivered: 13, gross_pay: 520, net_pay: 520, status: 'paid' },
]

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

export const MOCK_INVOICES = [
  // Greenfield — credit pack + clinical governance
  { id: 'inv-1',  school_id: 'school-1', school_name: 'Greenfield Primary School',  type: 'credit_pack',        description: 'Primary Core — 72 credits @ £65/credit',               amount: 4680, credits: 72,  counsellors_covered: null, term: null,          due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-02', paid_at: '2024-09-18' },
  { id: 'inv-2',  school_id: 'school-1', school_name: 'Greenfield Primary School',  type: 'supervision_autumn', description: 'Clinical Governance — Autumn Term (1 counsellor)',        amount:  300, credits: null, counsellors_covered: 1,    term: 'Autumn 2024', due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-02', paid_at: '2024-09-20' },
  { id: 'inv-3',  school_id: 'school-1', school_name: 'Greenfield Primary School',  type: 'supervision_spring', description: 'Clinical Governance — Spring Term (1 counsellor)',        amount:  300, credits: null, counsellors_covered: 1,    term: 'Spring 2025', due_date: '2025-01-31', status: 'sent',  sent_at: '2025-01-06', paid_at: null },
  // Oakwood — credit pack + clinical governance (2 counsellors)
  { id: 'inv-4',  school_id: 'school-2', school_name: 'Oakwood Secondary Academy',  type: 'credit_pack',        description: 'Secondary Core — 144 credits @ £60/credit (saving £720)', amount: 8640, credits: 144, counsellors_covered: null, term: null,          due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-03', paid_at: '2024-09-25' },
  { id: 'inv-5',  school_id: 'school-2', school_name: 'Oakwood Secondary Academy',  type: 'supervision_autumn', description: 'Clinical Governance — Autumn Term (2 counsellors)',       amount:  600, credits: null, counsellors_covered: 2,    term: 'Autumn 2024', due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-03', paid_at: '2024-09-22' },
  { id: 'inv-6',  school_id: 'school-2', school_name: 'Oakwood Secondary Academy',  type: 'supervision_spring', description: 'Clinical Governance — Spring Term (2 counsellors)',       amount:  600, credits: null, counsellors_covered: 2,    term: 'Spring 2025', due_date: '2025-01-31', status: 'draft', sent_at: null,         paid_at: null },
  // St Mary's — credit pack + top-up (independent school — VAT applies at 20%)
  { id: 'inv-7',  school_id: 'school-3', school_name: "St. Mary's C of E Primary",  type: 'credit_pack',        description: 'Starter — 36 credits @ £65/credit',                    amount: 2340, vat_applicable: true, vat_amount: 468,  total_amount: 2808, credits: 36,  counsellors_covered: null, term: null,          due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-05', paid_at: '2024-10-01' },
  { id: 'inv-8',  school_id: 'school-3', school_name: "St. Mary's C of E Primary",  type: 'top_up',             description: 'Standard Top-Up — 20 credits @ £65/credit',             amount: 1300, vat_applicable: true, vat_amount: 260,  total_amount: 1560, credits: 20,  counsellors_covered: null, term: null,          due_date: '2024-11-15', status: 'sent',  sent_at: '2024-11-01', paid_at: null },
  // Birchwood — platform only licence (Medium tier — 301–700 pupils)
  { id: 'inv-9',  school_id: 'school-4', school_name: 'Birchwood Junior School',     type: 'platform_licence',  description: 'Platform Licence — Medium (301–700 pupils)',             amount: 3800, vat_applicable: false, vat_amount: 0, total_amount: 3800, credits: null, counsellors_covered: null, term: null,          due_date: '2024-09-30', status: 'paid',  sent_at: '2024-09-04', paid_at: '2024-09-20' },
]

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
  { value: 'asian_other',                label: 'Asian — Any other Asian background' },
  { value: 'black_african',              label: 'Black — African' },
  { value: 'black_caribbean',            label: 'Black — Caribbean' },
  { value: 'black_other',                label: 'Black — Any other Black, African or Caribbean background' },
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
export const MOCK_WEMWBS = [
  // A.B. (ref-1) — initial: 38 (concerns), final: 51 (average)
  {
    id: 'wem-1',
    referral_id: 'ref-1',
    counsellor_id: 'c-1',
    assessment_point: 'initial',
    responses: [3,3,2,3,2,3,3,2,3,2,3,3,3,3],
    total_score: 38,
    notes: 'Student presented with low mood and elevated worry. Scores reflect significant wellbeing concerns at point of referral.',
    completed_at: '2024-10-12T10:00:00Z',
  },
  {
    id: 'wem-2',
    referral_id: 'ref-1',
    counsellor_id: 'c-1',
    assessment_point: 'final',
    responses: [4,4,3,4,3,4,4,3,4,3,4,3,4,4],
    total_score: 51,
    notes: 'Marked improvement across all subscales. Student reporting better emotional regulation and increased social confidence.',
    completed_at: '2024-11-23T10:30:00Z',
  },
  // C.D. (ref-2) — initial: 36, final: 48
  {
    id: 'wem-3',
    referral_id: 'ref-2',
    counsellor_id: 'c-1',
    assessment_point: 'initial',
    responses: [2,3,2,2,3,2,3,2,3,2,3,3,2,3],
    total_score: 35,
    notes: 'Low scores on feeling good about self and feeling confident. Consistent with presenting concern of low self-esteem.',
    completed_at: '2024-10-19T09:00:00Z',
  },
  {
    id: 'wem-4',
    referral_id: 'ref-2',
    counsellor_id: 'c-1',
    assessment_point: 'final',
    responses: [4,3,3,4,3,4,3,4,4,3,4,3,3,4],
    total_score: 49,
    notes: 'Significant improvement in self-esteem subscales. Student more engaged with peer group and expressing positive self-view.',
    completed_at: '2024-11-16T09:30:00Z',
  },
  // I.J. (ref-5) — initial: 35 (concerns), mid: 42 (average), final: 49
  {
    id: 'wem-5',
    referral_id: 'ref-5',
    counsellor_id: 'c-3',
    assessment_point: 'initial',
    responses: [2,3,2,3,2,2,3,2,3,2,3,2,3,3],
    total_score: 35,
    notes: 'Student presenting with depression. WEMWBS scores align with clinical presentation. CAMHS referral also in place.',
    completed_at: '2024-10-10T11:00:00Z',
  },
  {
    id: 'wem-6',
    referral_id: 'ref-5',
    counsellor_id: 'c-3',
    assessment_point: 'mid',
    responses: [3,3,3,3,3,3,3,3,3,3,3,3,3,3],
    total_score: 42,
    notes: 'Steady improvement noted. Student engaging with sessions and reporting better sleep. Still experiencing low mood at times.',
    completed_at: '2024-11-01T11:00:00Z',
  },
  {
    id: 'wem-7',
    referral_id: 'ref-5',
    counsellor_id: 'c-3',
    assessment_point: 'final',
    responses: [4,4,3,3,3,4,3,3,4,3,4,3,4,4],
    total_score: 49,
    notes: 'Good progress. Student more future-oriented and re-engaging with hobbies. Continuing with CAMHS referral for ongoing support.',
    completed_at: '2024-11-21T11:30:00Z',
  },
]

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
export const MOCK_CHECKINS = [
  // Greenfield Primary — recent check-ins for A.B. (ref-1), E.F. (ref-3)
  { id: 'ci-1',  referral_id: 'ref-1', school_id: 'school-1', student_initials: 'A.B.', checkin_date: '2024-11-18', checkin_type: 'primary', mood: 'green',  question_key: 'calm_body',       question_answer: 'yes'    },
  { id: 'ci-2',  referral_id: 'ref-1', school_id: 'school-1', student_initials: 'A.B.', checkin_date: '2024-11-19', checkin_type: 'primary', mood: 'green',  question_key: 'talk_to_someone', question_answer: 'yes'    },
  { id: 'ci-3',  referral_id: 'ref-1', school_id: 'school-1', student_initials: 'A.B.', checkin_date: '2024-11-20', checkin_type: 'primary', mood: 'amber',  question_key: 'belonging',       question_answer: 'unsure' },
  { id: 'ci-4',  referral_id: 'ref-1', school_id: 'school-1', student_initials: 'A.B.', checkin_date: '2024-11-21', checkin_type: 'primary', mood: 'green',  question_key: 'managing_ok',     question_answer: 'yes'    },
  { id: 'ci-5',  referral_id: 'ref-1', school_id: 'school-1', student_initials: 'A.B.', checkin_date: '2024-11-22', checkin_type: 'primary', mood: 'green',  question_key: 'adult_looking_out',question_answer: 'yes'   },
  // E.F. — flagged with consecutive reds (triggers early warning)
  { id: 'ci-6',  referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-11', checkin_type: 'primary', mood: 'amber',  question_key: 'belonging',        question_answer: 'no'     },
  { id: 'ci-7',  referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-12', checkin_type: 'primary', mood: 'red',    question_key: 'adult_looking_out',question_answer: 'no'     },
  { id: 'ci-8',  referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-13', checkin_type: 'primary', mood: 'red',    question_key: 'calm_body',        question_answer: 'no'     },
  { id: 'ci-9',  referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-14', checkin_type: 'primary', mood: 'red',    question_key: 'handle_feelings',  question_answer: 'no'     },
  { id: 'ci-10', referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-15', checkin_type: 'primary', mood: 'red',    question_key: 'coping_strategy',  question_answer: 'unsure' },
  { id: 'ci-11', referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-18', checkin_type: 'primary', mood: 'amber',  question_key: 'talk_to_someone',  question_answer: 'unsure' },
  { id: 'ci-12', referral_id: 'ref-3', school_id: 'school-1', student_initials: 'E.F.', checkin_date: '2024-11-19', checkin_type: 'primary', mood: 'red',    question_key: 'managing_ok',      question_answer: 'no'     },
  // Oakwood Secondary — I.J. (ref-5), secondary Feel Safe Scale
  { id: 'ci-13', referral_id: 'ref-5', school_id: 'school-2', student_initials: 'I.J.', checkin_date: '2024-11-18', checkin_type: 'secondary', mood: 'amber', score_focus: 3, score_energy: 2, score_emotions: 3, score_linked: 2, question_key: 'belonging',        question_answer: 'yes'    },
  { id: 'ci-14', referral_id: 'ref-5', school_id: 'school-2', student_initials: 'I.J.', checkin_date: '2024-11-19', checkin_type: 'secondary', mood: 'red',   score_focus: 2, score_energy: 2, score_emotions: 2, score_linked: 2, question_key: 'talk_to_someone',  question_answer: 'no'     },
  { id: 'ci-15', referral_id: 'ref-5', school_id: 'school-2', student_initials: 'I.J.', checkin_date: '2024-11-20', checkin_type: 'secondary', mood: 'red',   score_focus: 1, score_energy: 2, score_emotions: 2, score_linked: 2, question_key: 'adult_looking_out',question_answer: 'no'     },
  { id: 'ci-16', referral_id: 'ref-5', school_id: 'school-2', student_initials: 'I.J.', checkin_date: '2024-11-21', checkin_type: 'secondary', mood: 'red',   score_focus: 2, score_energy: 1, score_emotions: 2, score_linked: 1, question_key: 'calm_body',        question_answer: 'no'     },
  { id: 'ci-17', referral_id: 'ref-5', school_id: 'school-2', student_initials: 'I.J.', checkin_date: '2024-11-22', checkin_type: 'secondary', mood: 'amber', score_focus: 3, score_energy: 2, score_emotions: 3, score_linked: 3, question_key: 'belonging',        question_answer: 'unsure' },
]

// ─── Early Warning System ─────────────────────────────────────────────────────
export const MOCK_EARLY_WARNINGS = [
  {
    id: 'ew-1',
    referral_id: 'ref-3',
    school_id: 'school-1',
    trigger_type: 'consecutive_red',
    consecutive_count: 4,
    first_trigger_date: '2024-11-12',
    last_trigger_date: '2024-11-19',
    status: 'open',
    reviewed_at: null,
  },
  {
    id: 'ew-2',
    referral_id: 'ref-5',
    school_id: 'school-2',
    trigger_type: 'consecutive_red',
    consecutive_count: 3,
    first_trigger_date: '2024-11-19',
    last_trigger_date: '2024-11-21',
    status: 'reviewed',
    reviewed_at: '2024-11-22T09:15:00Z',
  },
]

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

export const MOCK_SAFEGUARDING = [
  {
    id: 'sg-1',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: 'c-1',
    counsellor_name: 'Emma Clarke',
    referral_id: 'ref-3',
    student_initials: 'E.F.',
    year_group: 'Year 5',
    date_disclosed: '2024-11-13',
    date_logged: '2024-11-13T14:30:00Z',
    concern_type: 'emotional_abuse',
    description: 'Student disclosed during session that a family member has been verbally aggressive at home and has made threats. Student appeared distressed and reluctant to return home.',
    immediate_action: 'Session paused. DSL (Sarah Mitchell) contacted immediately by phone. Student remained in school until DSL confirmed appropriate measures in place.',
    risk_level: 'high',
    status: 'follow_up',
    notified: ['head'],
    follow_ups: [
      { id: 'fu-1', date: '2024-11-13', action: 'DSL Sarah Mitchell informed by phone. Agreed to conduct welfare check with student before end of day.', by: 'Emma Clarke', date_logged: '2024-11-13T15:00:00Z' },
      { id: 'fu-2', date: '2024-11-14', action: 'DSL meeting held with student and pastoral lead. Referral made to social care. Parent contacted.', by: 'Sarah Mitchell', date_logged: '2024-11-14T10:30:00Z' },
    ],
    closed_at: null,
    closed_by: null,
    closure_notes: null,
  },
  {
    id: 'sg-2',
    school_id: 'school-1',
    school_name: 'Greenfield Primary School',
    counsellor_id: 'c-1',
    counsellor_name: 'Emma Clarke',
    referral_id: 'ref-2',
    student_initials: 'C.D.',
    year_group: 'Year 6',
    date_disclosed: '2024-10-22',
    date_logged: '2024-10-22T11:15:00Z',
    concern_type: 'self_harm',
    description: 'Student disclosed superficial self-harm marks observed during session. Student stated this had been happening for approximately 2 weeks and linked it to difficulties at home.',
    immediate_action: 'Informed DSL same day. CORE-10 item 9 had scored 2 at assessment — risk protocol followed. Safe plan agreed with student.',
    risk_level: 'medium',
    status: 'closed',
    notified: ['head'],
    follow_ups: [
      { id: 'fu-3', date: '2024-10-22', action: 'DSL notified. Safe plan created with student. Parents informed with student\'s agreement.', by: 'Emma Clarke', date_logged: '2024-10-22T12:00:00Z' },
      { id: 'fu-4', date: '2024-10-29', action: 'Follow-up session completed. No further incidents. Student engaging with support.', by: 'Emma Clarke', date_logged: '2024-10-29T11:00:00Z' },
    ],
    closed_at: '2024-11-12T09:00:00Z',
    closed_by: 'Sarah Mitchell',
    closure_notes: 'Student making progress. No further safeguarding risk identified. Ongoing monitoring through counselling sessions. Case closed by DSL.',
  },
]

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

export const MOCK_CORE10 = [
  {
    id: 'c10-1', referral_id: 'ref-1', counsellor_id: 'c-1',
    point: 'initial', date: '2024-10-08',
    responses: { q1:2, q2:3, q3:2, q4:1, q5:3, q6:0, q7:2, q8:1, q9:1, q10:2 },
    total_score: 19, risk_flag: false, notes: 'High anxiety and low energy reported.',
  },
  {
    id: 'c10-2', referral_id: 'ref-1', counsellor_id: 'c-1',
    point: 'final', date: '2024-11-19',
    responses: { q1:1, q2:2, q3:3, q4:2, q5:2, q6:0, q7:3, q8:1, q9:0, q10:1 },
    total_score: 11, risk_flag: false, notes: 'Significant improvement. Within normal range.',
  },
  {
    id: 'c10-3', referral_id: 'ref-2', counsellor_id: 'c-1',
    point: 'initial', date: '2024-10-15',
    responses: { q1:3, q2:3, q3:1, q4:1, q5:3, q6:0, q7:1, q9:2, q8:1, q10:3 },
    total_score: 24, risk_flag: true, notes: 'Risk flag raised — item 9 scored 2. Safeguarding consulted.',
  },
]

// ── Support / Issue Reports ──────────────────────────────────────────────────
// Submitted by any user (school contact, counsellor, teacher); alerted to admin
export const MOCK_SUPPORT_TICKETS = [
  {
    id: 'tkt-1',
    submitted_by:   'Sarah Mitchell',
    role:           'school',
    school_name:    'Greenfield Primary School',
    type:           'technical',
    urgency:        'medium',
    description:    'Unable to download the Ofsted report PDF — the button spins but nothing downloads.',
    status:         'open',
    created_at:     '2025-04-22T10:14:00',
  },
  {
    id: 'tkt-2',
    submitted_by:   'Emma Clarke',
    role:           'counsellor',
    school_name:    null,
    type:           'billing',
    urgency:        'low',
    description:    'My November payment shows as pending but it is now December. Can you check?',
    status:         'resolved',
    created_at:     '2025-04-18T14:30:00',
  },
]

export const SUPPORT_TICKET_TYPES = [
  { value: 'technical',   label: 'Technical Issue' },
  { value: 'billing',     label: 'Billing Query' },
  { value: 'safeguarding',label: 'Safeguarding Support' },
  { value: 'referral',    label: 'Referral / Student Concern' },
  { value: 'other',       label: 'Other' },
]
