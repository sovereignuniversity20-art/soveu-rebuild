-- SoveU Vault, Phase 1 (2026-11-30). See claude/soveu-vault-integration-plan.md.
--
-- 1. Security fix found while building this: the "Users can update their
--    own profile" policy plus Supabase's default column grants let any
--    signed-in user set their own is_admin and tier (free admin, free
--    Vanguard) straight from the browser. Nothing in the site writes to
--    profiles from the client (AuthContext only reads; the Stripe webhook
--    uses the service role), so users now may update display_name only.
-- 2. is_admin() helper so new policies don't each re-join profiles.
-- 3. vault_entries: Hero's Universal Entry Envelope as a table, owned by
--    the signed-in account. Scholars read, add and delete their own;
--    admins read all; nobody edits an entry after the fact.
-- 4. artifacts: every source/image with provenance, the base for content
--    blocks now and Museum Mode later. Public read, admin write.

-- 1. Profiles lockdown --------------------------------------------------
revoke update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 2. Admin helper -------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.is_admin
  );
$$;
-- anon needs execute too: the artifacts read policy calls it for guests
-- (it simply returns false when nobody is signed in).
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 3. Vault entries -------------------------------------------------------
create table public.vault_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Set by the SoveU page that hosted the activity, not by the activity
  -- itself, so they can be trusted for filtering.
  class_slug text check (char_length(class_slug) <= 120),
  module_order integer,
  component_key text check (char_length(component_key) <= 120),
  -- Reported by the activity (Universal Entry Envelope fields).
  source_app text check (char_length(source_app) <= 120),
  module_id text check (char_length(module_id) <= 60),
  entry_type text not null check (entry_type in
    ('reflection', 'journal', 'almanac', 'observation', 'capstone', 'quiz', 'activity')),
  prompt_id text check (char_length(prompt_id) <= 200),
  tags text[] not null default '{}' check (cardinality(tags) <= 30),
  content jsonb not null default '{}'::jsonb check (pg_column_size(content) <= 65536),
  vault_version text not null default '1.0' check (char_length(vault_version) <= 20),
  client_timestamp timestamptz,
  created_at timestamptz not null default now()
);

create index vault_entries_user_created_idx
  on public.vault_entries (user_id, created_at desc);

alter table public.vault_entries enable row level security;

revoke all on public.vault_entries from anon;
revoke all on public.vault_entries from authenticated;
grant select, insert, delete on public.vault_entries to authenticated;

create policy "scholars read own entries, admins read all"
  on public.vault_entries for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "scholars add their own entries"
  on public.vault_entries for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "scholars delete their own entries"
  on public.vault_entries for delete to authenticated
  using (user_id = (select auth.uid()));

-- 4. Artifacts -----------------------------------------------------------
create table public.artifacts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  artifact_type text not null check (artifact_type in
    ('image', 'video', 'audio', 'pdf', 'note', 'web_page', 'scan', 'map',
     'dataset', 'book', 'interview', 'quote', 'transcript')),
  title text not null,
  description text,
  media_url text,
  alt_text text,
  source_url text,
  creator text,
  credit_line text,
  license text,
  source_kind text check (source_kind in ('primary', 'secondary')),
  place text,
  period text,
  tags text[] not null default '{}',
  verified_at date,
  verification_notes text,
  -- Visible history, e.g. [{"date":"2026-11-30","event":"Verified against NLM"}]
  provenance jsonb not null default '[]'::jsonb,
  is_public boolean not null default true,
  -- Hero's sacred-consent posture: ceremonial material stays out of public
  -- views unless deliberately cleared.
  sacred_restricted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_artifacts_updated_at
  before update on public.artifacts
  for each row execute function public.set_updated_at();

alter table public.artifacts enable row level security;

revoke all on public.artifacts from anon;
revoke all on public.artifacts from authenticated;
grant select on public.artifacts to anon;
grant select, insert, update, delete on public.artifacts to authenticated;

create policy "public artifacts are readable"
  on public.artifacts for select to anon, authenticated
  using ((is_public and not sacred_restricted) or (select public.is_admin()));

create policy "admins manage artifacts"
  on public.artifacts for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
