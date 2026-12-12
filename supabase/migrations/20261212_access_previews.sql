-- Who can read which module (Hero, 2026-12-12).
--   Signed out: only the preview modules (intro and Module 1) of the Human Body class.
--   Origins: the preview modules of every class.
--   Rooted Collective: previews of every class, and all of Roots and Resilience.
--   Vanguard and admins: everything.
-- classes.tier_required now means "the tier with full access to this class".

update classes set tier_required = 'vanguard' where slug <> 'roots-and-resilience';
update classes set tier_required = 'rooted_collective' where slug = 'roots-and-resilience';

drop policy if exists "module_content gated by tier or preview" on module_content;
create policy "module_content gated by tier or preview" on module_content
  for select to authenticated
  using (exists (
    select 1 from modules m
    join classes c on c.id = m.class_id
    join profiles p on p.id = (select auth.uid())
    where m.id = module_content.module_id
      and (p.is_admin or tier_rank(p.tier) >= tier_rank(c.tier_required) or m.order_index <= 1)
  ));

drop policy if exists "module_content preview for guests" on module_content;
create policy "module_content preview for guests" on module_content
  for select to anon
  using (exists (
    select 1 from modules m
    join classes c on c.id = m.class_id
    where m.id = module_content.module_id
      and c.slug = 'living-systems-of-the-human-body'
      and m.order_index <= 1
  ));
