-- Follow-up to 20261130_vault_phase1.sql, applied the same day after the
-- Supabase security advisor flagged public.is_admin() as callable through
-- the REST API (/rest/v1/rpc/is_admin). It only ever revealed whether the
-- caller is an admin, but Supabase's recommended pattern is to keep
-- SECURITY DEFINER helpers out of the exposed schema, so it now lives in
-- `private` and the policies call private.is_admin().
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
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
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop policy "scholars read own entries, admins read all" on public.vault_entries;
create policy "scholars read own entries, admins read all"
  on public.vault_entries for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy "public artifacts are readable" on public.artifacts;
create policy "public artifacts are readable"
  on public.artifacts for select to anon, authenticated
  using ((is_public and not sacred_restricted) or (select private.is_admin()));

drop policy "admins manage artifacts" on public.artifacts;
create policy "admins manage artifacts"
  on public.artifacts for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop function public.is_admin();
