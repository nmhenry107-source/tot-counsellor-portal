-- ============================================================
-- TOT School Portal — Initial Schema
-- Tea of Therapy LTD
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- SCHOOLS
-- ============================================================
create table schools (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  address text,
  contact_name text,
  email text unique not null,
  phone text,
  pack_type text,
  credits_allocated integer default 0,
  credits_used integer default 0,
  credits_remaining integer generated always as (credits_allocated - credits_used) stored,
  status text default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz default now()
);

-- ============================================================
-- CREDIT PACKS
-- Priced at £75 per credit
-- ============================================================
create table credit_packs (
  id uuid primary key default uuid_generate_v4(),
  pack_name text not null,
  credits integer not null,
  price integer not null, -- in pence
  price_per_credit numeric generated always as (price::numeric / credits) stored,
  school_type text check (school_type in ('primary', 'secondary', 'all')),
  created_at timestamptz default now()
);

-- ============================================================
-- TOP-UP PACKS
-- Small: 12 credits @ £80/credit = £960
-- Standard: 20 credits @ £75/credit = £1,500
-- ============================================================
create table topup_packs (
  id uuid primary key default uuid_generate_v4(),
  credits integer not null,
  price integer not null, -- in pence
  price_per_credit numeric generated always as (price::numeric / credits) stored
);

-- ============================================================
-- COUNSELLORS
-- Pay = sessions × £35 gross = net (TOT covers supervision & insurance)
-- ============================================================
create table counsellors (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  name text not null,
  email text unique not null,
  tier text default 'Associate' check (tier in ('Associate', 'Accredited', 'Senior')),
  pay_per_session integer default 3500, -- in pence (£35.00)
  insurance_covered boolean default true,  -- TOT provides insurance
  supervision_covered boolean default true, -- TOT provides supervision
  dbs_checked boolean default false,
  bacp_member boolean default false,
  status text default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz default now()
);

-- ============================================================
-- USER PROFILES (links auth.users to roles)
-- ============================================================
create table profiles (
  id uuid primary key references auth.users(id),
  role text not null check (role in ('admin', 'school', 'counsellor')),
  name text,
  school_id uuid references schools(id),
  counsellor_id uuid references counsellors(id),
  created_at timestamptz default now()
);

-- ============================================================
-- STUDENT REFERRALS
-- ============================================================
create table student_referrals (
  id uuid primary key default uuid_generate_v4(),
  school_id uuid references schools(id) not null,
  counsellor_id uuid references counsellors(id),
  initials text not null, -- e.g. 'A.B.' — no full names stored (GDPR)
  year_group text not null,
  presenting_concern text not null,
  presenting_detail text,
  urgency text default 'medium' check (urgency in ('low', 'medium', 'high')),
  status text default 'pending' check (status in ('pending', 'active', 'at_review', 'closed')),
  sessions_allocated integer default 6 check (sessions_allocated between 6 and 12),
  sessions_completed integer default 0,
  consent_confirmed boolean default false,
  created_at timestamptz default now()
);

-- ============================================================
-- SESSIONS
-- ============================================================
create table sessions (
  id uuid primary key default uuid_generate_v4(),
  referral_id uuid references student_referrals(id) not null,
  counsellor_id uuid references counsellors(id) not null,
  session_number integer not null,
  session_date date not null,
  notes text, -- encrypted at application layer
  credit_deducted boolean default false,
  created_at timestamptz default now()
);

-- Deduct credit on session insert
create or replace function deduct_credit_on_session()
returns trigger as $$
begin
  if NEW.credit_deducted then
    update schools s
    set credits_used = credits_used + 1
    from student_referrals r
    where r.id = NEW.referral_id
      and r.school_id = s.id;

    update student_referrals
    set sessions_completed = sessions_completed + 1
    where id = NEW.referral_id;

    -- Trigger review at session 6
    update student_referrals
    set status = 'at_review'
    where id = NEW.referral_id
      and sessions_completed = 6
      and status = 'active';
  end if;
  return NEW;
end;
$$ language plpgsql security definer;

create trigger on_session_insert
  after insert on sessions
  for each row execute function deduct_credit_on_session();

-- ============================================================
-- WELLBEING AUDITS
-- Tools: SDQ (0–40, lower = better) and RCADS (lower = better)
-- Both tools may be used; scores stored separately
-- ============================================================
create table wellbeing_audits (
  id uuid primary key default uuid_generate_v4(),
  referral_id uuid references student_referrals(id) not null,
  type text not null check (type in ('before', 'after')),
  tools_used text[] not null, -- e.g. ['SDQ'], ['RCADS'], ['SDQ','RCADS']
  sdq_score integer,          -- null if SDQ not administered
  rcads_score integer,        -- null if RCADS not administered
  completed_at timestamptz default now()
);

-- ============================================================
-- MONTHLY REPORTS
-- ============================================================
create table monthly_reports (
  id uuid primary key default uuid_generate_v4(),
  school_id uuid references schools(id) not null,
  month integer not null check (month between 1 and 12),
  year integer not null,
  credits_used integer default 0,
  students_active integer default 0,
  themes text[] default '{}',
  generated_at timestamptz default now(),
  unique(school_id, month, year)
);

-- ============================================================
-- REVIEWS (half-term + closing)
-- ============================================================
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  referral_id uuid references student_referrals(id) not null,
  type text not null check (type in ('half_term', 'closing')),
  content text not null,
  recommendation text check (recommendation in ('close', 'extend', null)),
  created_by uuid references counsellors(id),
  visible_to_school boolean default true,
  created_at timestamptz default now()
);

-- ============================================================
-- COUNSELLOR PAYMENTS
-- gross_pay = sessions × £35 (in pence)
-- net_pay = gross_pay (supervision & insurance covered by TOT)
-- ============================================================
create table counsellor_payments (
  id uuid primary key default uuid_generate_v4(),
  counsellor_id uuid references counsellors(id) not null,
  month integer not null check (month between 1 and 12),
  year integer not null,
  sessions_delivered integer default 0,
  gross_pay integer default 0, -- pence (sessions × 3500)
  net_pay integer generated always as (gross_pay) stored, -- no deductions
  status text default 'pending' check (status in ('pending', 'paid')),
  created_at timestamptz default now(),
  unique(counsellor_id, month, year)
);

-- ============================================================
-- INVOICES
-- Covers credit purchases, top-ups, and termly supervision billing
-- Supervision rates: Autumn £280 (Sep–Dec), Spring £280 (Jan–Apr), Summer £210 (May–Jul)
-- Annual total per counsellor: £770
-- ============================================================
create table invoices (
  id uuid primary key default uuid_generate_v4(),
  school_id uuid references schools(id) not null,
  type text not null check (type in (
    'credit_pack',
    'topup',
    'supervision_autumn',
    'supervision_spring',
    'supervision_summer'
  )),
  amount integer not null, -- in pence
  counsellors_covered integer default 1, -- for supervision invoices
  term_year integer,        -- academic year (e.g. 2024 for 2024–25)
  status text default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue')),
  issued_at timestamptz,
  due_at timestamptz,
  paid_at timestamptz,
  notes text,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table schools enable row level security;
alter table student_referrals enable row level security;
alter table sessions enable row level security;
alter table wellbeing_audits enable row level security;
alter table monthly_reports enable row level security;
alter table reviews enable row level security;
alter table counsellors enable row level security;
alter table counsellor_payments enable row level security;
alter table invoices enable row level security;

-- Helper functions to get current user's role and identifiers
create or replace function get_my_role()
returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer stable;

create or replace function get_my_school_id()
returns uuid as $$
  select school_id from profiles where id = auth.uid();
$$ language sql security definer stable;

create or replace function get_my_counsellor_id()
returns uuid as $$
  select counsellor_id from profiles where id = auth.uid();
$$ language sql security definer stable;

-- Schools: admin sees all, school user sees only their school
create policy "schools_select" on schools for select using (
  get_my_role() = 'admin' or id = get_my_school_id()
);
create policy "schools_admin_all" on schools for all using (get_my_role() = 'admin');

-- Referrals: admin sees all, school sees their own, counsellor sees assigned
create policy "referrals_select" on student_referrals for select using (
  get_my_role() = 'admin'
  or school_id = get_my_school_id()
  or counsellor_id = get_my_counsellor_id()
);
create policy "referrals_insert_school" on student_referrals for insert
  with check (get_my_role() in ('admin', 'school'));
create policy "referrals_update_admin" on student_referrals for update
  using (get_my_role() = 'admin');

-- Sessions: admin sees all, counsellor sees their own only
create policy "sessions_select" on sessions for select using (
  get_my_role() = 'admin' or counsellor_id = get_my_counsellor_id()
);
create policy "sessions_insert_counsellor" on sessions for insert
  with check (get_my_role() in ('admin', 'counsellor'));

-- Wellbeing audits: admin + counsellor write, school reads (via reports)
create policy "audits_admin_all" on wellbeing_audits for all using (get_my_role() = 'admin');
create policy "audits_counsellor" on wellbeing_audits for all using (
  get_my_role() = 'counsellor' and
  referral_id in (select id from student_referrals where counsellor_id = get_my_counsellor_id())
);
create policy "audits_school_select" on wellbeing_audits for select using (
  get_my_role() = 'school' and
  referral_id in (select id from student_referrals where school_id = get_my_school_id())
);

-- Monthly reports: admin writes, school reads own
create policy "reports_admin" on monthly_reports for all using (get_my_role() = 'admin');
create policy "reports_school" on monthly_reports for select using (
  get_my_role() = 'school' and school_id = get_my_school_id()
);

-- Reviews: counsellor writes, admin + school reads if visible
create policy "reviews_admin" on reviews for all using (get_my_role() = 'admin');
create policy "reviews_counsellor" on reviews for insert
  with check (get_my_role() = 'counsellor' and created_by = get_my_counsellor_id());
create policy "reviews_school" on reviews for select using (
  get_my_role() = 'school' and visible_to_school = true and
  referral_id in (select id from student_referrals where school_id = get_my_school_id())
);

-- Counsellors: admin sees all, counsellor sees own profile
create policy "counsellors_admin" on counsellors for all using (get_my_role() = 'admin');
create policy "counsellors_self" on counsellors for select using (
  id = get_my_counsellor_id()
);

-- Payments: admin sees all, counsellor sees own
create policy "payments_admin" on counsellor_payments for all using (get_my_role() = 'admin');
create policy "payments_counsellor" on counsellor_payments for select using (
  counsellor_id = get_my_counsellor_id()
);

-- Invoices: admin manages all, school sees their own
create policy "invoices_admin" on invoices for all using (get_my_role() = 'admin');
create policy "invoices_school" on invoices for select using (
  get_my_role() = 'school' and school_id = get_my_school_id()
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Credit packs at £75 per credit
insert into credit_packs (pack_name, credits, price, school_type) values
  ('Starter',        36,  270000,  'primary'),   -- £2,700
  ('Primary Core',   72,  540000,  'primary'),   -- £5,400
  ('Primary Plus',   108, 810000,  'primary'),   -- £8,100
  ('Secondary Core', 144, 1080000, 'secondary'), -- £10,800
  ('Secondary Plus', 240, 1800000, 'secondary'), -- £18,000
  ('Whole School',   360, 2700000, 'all');        -- £27,000

-- Top-up packs
-- Small:    12 credits @ £80/credit = £960
-- Standard: 20 credits @ £75/credit = £1,500
insert into topup_packs (credits, price) values
  (12, 96000),   -- £960
  (20, 150000);  -- £1,500
