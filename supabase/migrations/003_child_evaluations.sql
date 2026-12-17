-- Child evaluations (end-of-counselling feedback completed with the child).
-- Applied to the live "Counsellor Portal" project on 2026-12-17.
create table public.child_evaluations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  counsellor_user_id uuid default auth.uid() references auth.users(id) on delete set null,
  counsellor_name text,
  source text not null default 'portal' check (source in ('portal','paper')),
  school_id text,
  school_name text,
  child_code text,
  child_age int check (child_age between 3 and 25),
  child_gender text,
  bame text check (bame in ('yes','no','prefer_not_to_say')),
  answers jsonb not null default '{}'::jsonb,
  first_meeting text,
  disliked text,
  improve text,
  share_consent boolean not null default false,
  website_status text not null default 'not_reviewed' check (website_status in ('not_reviewed','approved','not_for_website')),
  website_quote text,
  admin_notes text
);

alter table public.child_evaluations enable row level security;

create policy "evals_insert_own" on public.child_evaluations for insert to authenticated
  with check (counsellor_user_id = auth.uid());
create policy "evals_select_own_or_admin" on public.child_evaluations for select to authenticated
  using (counsellor_user_id = auth.uid()
         or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "evals_update_admin" on public.child_evaluations for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "evals_delete_admin" on public.child_evaluations for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
