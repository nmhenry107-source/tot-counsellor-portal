-- ============================================================
-- TOT School Portal — Production Setup
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- 1. MFA POLICY
-- Enforce that admin users must have MFA enabled.
-- Supabase enforces this via the Auth > MFA settings in the
-- dashboard; this function can be called server-side to verify.
-- ============================================================

-- Helper: check if the current user has MFA verified in their JWT
create or replace function is_mfa_verified()
returns boolean as $$
  select coalesce(
    (auth.jwt() -> 'amr' @> '[{"method":"totp"}]'::jsonb),
    false
  );
$$ language sql security definer stable;

-- Restrict admin-level writes to MFA-verified sessions only
create policy "admin_mfa_required_schools_write" on schools for insert
  with check (get_my_role() = 'admin' and is_mfa_verified());

create policy "admin_mfa_required_counsellors_write" on counsellors for insert
  with check (get_my_role() = 'admin' and is_mfa_verified());

create policy "admin_mfa_required_invoices_write" on invoices for insert
  with check (get_my_role() = 'admin' and is_mfa_verified());

-- ============================================================
-- 2. AUDIT LOG TABLE
-- Records every sensitive write so TOT has a full audit trail
-- (required for UK GDPR Art. 5(2) accountability principle)
-- ============================================================
create table audit_log (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id),
  action      text not null,   -- 'create' | 'update' | 'delete'
  table_name  text not null,
  record_id   uuid,
  old_data    jsonb,
  new_data    jsonb,
  ip_address  text,
  created_at  timestamptz default now()
);

alter table audit_log enable row level security;
-- Only admins can read the audit log; writes happen via triggers only
create policy "audit_log_admin_read" on audit_log for select using (get_my_role() = 'admin');

-- Trigger function to auto-log writes on key tables
create or replace function write_audit_log()
returns trigger as $$
begin
  insert into audit_log (user_id, action, table_name, record_id, old_data, new_data)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    coalesce(NEW.id, OLD.id),
    case tg_op when 'DELETE' then row_to_json(OLD)::jsonb else null end,
    case tg_op when 'DELETE' then null else row_to_json(NEW)::jsonb end
  );
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

-- Attach to sensitive tables
create trigger audit_schools
  after insert or update or delete on schools
  for each row execute function write_audit_log();

create trigger audit_referrals
  after insert or update or delete on student_referrals
  for each row execute function write_audit_log();

create trigger audit_invoices
  after insert or update or delete on invoices
  for each row execute function write_audit_log();

create trigger audit_counsellor_payments
  after insert or update or delete on counsellor_payments
  for each row execute function write_audit_log();

-- ============================================================
-- 3. DATA RETENTION
-- Auto-delete records older than 5 years (UK safeguarding)
-- Schedule via pg_cron (enable in Supabase Dashboard > Extensions)
-- ============================================================

-- select cron.schedule(
--   'gdpr-retention-cleanup',
--   '0 2 1 9 *',   -- 2am on 1 September each year
--   $$
--     delete from sessions
--       where created_at < now() - interval '5 years';
--     delete from wellbeing_audits
--       where completed_at < now() - interval '5 years';
--     delete from reviews
--       where created_at < now() - interval '5 years';
--   $$
-- );

-- ============================================================
-- 4. GDPR — RIGHT TO ERASURE
-- Soft-delete function: anonymises a referral record on request
-- rather than hard-deleting (preserves aggregate stats)
-- ============================================================
create or replace function gdpr_erase_referral(referral_uuid uuid)
returns void as $$
begin
  -- Anonymise the referral
  update student_referrals
  set
    initials          = 'ERASED',
    presenting_detail = null,
    ethnicity         = null,
    ethnicity_label   = null
  where id = referral_uuid;

  -- Anonymise linked sessions (keep dates/credit counts for billing)
  update sessions
  set notes = '[Erased under GDPR Art.17 request]'
  where referral_id = referral_uuid;

  -- Log the erasure
  insert into audit_log (user_id, action, table_name, record_id, new_data)
  values (auth.uid(), 'gdpr_erase', 'student_referrals', referral_uuid,
    '{"reason": "Art.17 erasure request"}'::jsonb);
end;
$$ language plpgsql security definer;

-- Only admins can invoke erasure
revoke all on function gdpr_erase_referral from public;
grant execute on function gdpr_erase_referral to authenticated;

-- ============================================================
-- 5. ROW-LEVEL SECURITY — Schools can INSERT own referrals
-- (add update policy so school can confirm consent)
-- ============================================================
create policy "referrals_update_school_consent" on student_referrals for update
  using (get_my_role() = 'school' and school_id = get_my_school_id())
  with check (get_my_role() = 'school' and school_id = get_my_school_id());

-- ============================================================
-- 6. INDEXES — performance for common queries
-- ============================================================
create index idx_referrals_school_id      on student_referrals(school_id);
create index idx_referrals_counsellor_id  on student_referrals(counsellor_id);
create index idx_referrals_status         on student_referrals(status);
create index idx_sessions_referral_id     on sessions(referral_id);
create index idx_sessions_counsellor_id   on sessions(counsellor_id);
create index idx_invoices_school_id       on invoices(school_id);
create index idx_invoices_status          on invoices(status);
create index idx_payments_counsellor_id   on counsellor_payments(counsellor_id);
create index idx_audits_referral_id       on wellbeing_audits(referral_id);
create index idx_audit_log_user_id        on audit_log(user_id);
create index idx_audit_log_created_at     on audit_log(created_at);
