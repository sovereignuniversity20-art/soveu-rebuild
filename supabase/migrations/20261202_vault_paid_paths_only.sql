-- Vault saving is for The Rooted Collective and The Vanguard only.
-- Hero, 2026-12-02: "we're not saving any data in a vault for users in the
-- free tier." Origins (free) accounts can no longer add vault entries. They
-- can still read and delete anything saved before this change, since that
-- data is theirs. Admins can always save.
--
-- The tier check runs in the database, not only in the page, so a free
-- account can't get around it by calling the API directly. profiles.tier can
-- only be changed server-side (users may update display_name only), so it is
-- safe to trust here.

create or replace function private.can_save_to_vault()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and (p.is_admin or public.tier_rank(p.tier) >= 1)
  );
$$;
revoke execute on function private.can_save_to_vault() from public;
grant execute on function private.can_save_to_vault() to authenticated;

drop policy "scholars add their own entries" on public.vault_entries;
create policy "paid-path scholars add their own entries"
  on public.vault_entries for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.can_save_to_vault()));
