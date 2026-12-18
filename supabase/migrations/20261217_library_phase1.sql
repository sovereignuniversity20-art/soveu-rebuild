-- SoveU Library, Phase 1 data (2026-12-17). See claude/soveu-library-design-plan.md.
-- Built inert: nothing on the site reads these tables yet, and every table starts empty.
--
-- Access (Hero, 2026-12-17): all tiers get full access to the Library.
--   Signed out: can browse the catalog, published items rated E only. Cannot borrow or shelve.
--   Any signed-in account (Origins, Rooted Collective, Vanguard): every published item,
--     can borrow items and keep a shelf.
--   Admins: everything, including unpublished drafts.
-- Note: profiles has no age band yet, so the age band (E, T, A) is a label the page shows.
-- Only the signed-out E rule is enforced by the database.
--
-- Rights rule enforced here, not only in the form: an item can be hosted only when its
-- rights status is own work, public domain, CC0 or CC BY, and it has a license link.
-- There is no status for CC BY-SA or NC, so those can only be linked out.

create schema if not exists private;

create or replace function private.library_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Items ---------------------------------------------------------------
create table public.library_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 1 and 300),
  subtitle text check (char_length(subtitle) <= 300),
  summary text check (char_length(summary) <= 2000),
  year_label text check (char_length(year_label) <= 60),
  format text not null check (format in
    ('book', 'article', 'report', 'primary_source', 'map', 'audio', 'image', 'video', 'dataset', 'glossary')),
  language text not null default 'en' check (char_length(language) between 2 and 12),
  age_band text not null default 'E' check (age_band in ('E', 'T', 'A')),
  content_kind text not null check (content_kind in
    ('fact_based', 'scholarly', 'artistic', 'philosophy_belief', 'contested')),
  context_note text check (char_length(context_note) <= 2000),
  -- Search helpers
  place text check (char_length(place) <= 120),
  era text check (char_length(era) <= 120),
  tags text[] not null default '{}' check (cardinality(tags) <= 30),
  -- Rights and hosting
  hosting_mode text not null default 'linked' check (hosting_mode in ('linked', 'hosted')),
  rights_status text not null check (rights_status in
    ('own_work', 'public_domain', 'cc0', 'cc_by', 'permission_on_file', 'linked_only')),
  license text check (char_length(license) <= 120),
  license_url text check (license_url ~ '^https://'),
  rights_note text check (char_length(rights_note) <= 1000),
  source_name text check (char_length(source_name) <= 200),
  source_url text check (source_url ~ '^https://'),
  permission_letter_path text,
  -- Files (hosted items only)
  hosted_path text,
  cover_path text,
  public_library_url text check (public_library_url ~ '^https://'),
  -- Workflow
  is_published boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A linked item must say where it lives.
  constraint library_linked_needs_source check (hosting_mode <> 'linked' or source_url is not null),
  -- A hosted item must be allowed to be hosted, and show why.
  constraint library_hosted_rights check (
    hosting_mode <> 'hosted' or (
      rights_status in ('own_work', 'public_domain', 'cc0', 'cc_by', 'permission_on_file')
      and hosted_path is not null
      and (rights_status = 'own_work' or license_url is not null or permission_letter_path is not null)
    )
  ),
  constraint library_cc_by_has_license check (rights_status <> 'cc_by' or license_url is not null),
  -- Contested items carry a context card.
  constraint library_contested_has_context check (content_kind <> 'contested' or context_note is not null),
  -- Nothing can be published without a rights line.
  constraint library_published_has_rights check (
    not is_published or (license is not null or rights_status in ('own_work', 'public_domain', 'linked_only'))
  ),
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(subtitle, '') || ' ' || coalesce(summary, '') || ' ' || coalesce(place, '') || ' ' || coalesce(era, ''))
  ) stored
);
create index library_items_fts_idx on public.library_items using gin (fts);
create index library_items_tags_idx on public.library_items using gin (tags);
create index library_items_browse_idx on public.library_items (is_published, format, age_band);
create index library_items_created_by_idx on public.library_items (created_by);
create trigger library_items_touch before update on public.library_items
  for each row execute function private.library_touch_updated_at();

-- 2. Creators ------------------------------------------------------------
create table public.library_creators (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  life_dates text check (char_length(life_dates) <= 60),
  note text check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);

create table public.library_item_creators (
  item_id uuid not null references public.library_items (id) on delete cascade,
  creator_id uuid not null references public.library_creators (id) on delete cascade,
  role text not null default 'author' check (role in
    ('author', 'editor', 'translator', 'illustrator', 'photographer', 'cartographer', 'narrator', 'compiler', 'publisher')),
  position integer not null default 0,
  primary key (item_id, creator_id, role)
);
create index library_item_creators_creator_idx on public.library_item_creators (creator_id);

-- 3. Connections to classes, modules and museum rooms --------------------
create table public.library_links (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.library_items (id) on delete cascade,
  kind text not null check (kind in ('class', 'module', 'exhibit')),
  target_slug text not null check (char_length(target_slug) <= 160),
  module_order integer,
  label text check (char_length(label) <= 200),
  unique nulls not distinct (item_id, kind, target_slug, module_order)
);
create index library_links_item_idx on public.library_links (item_id);
create index library_links_target_idx on public.library_links (kind, target_slug);

-- 4. Borrowing ritual (date stamp and a due date) ------------------------
create table public.library_loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.library_items (id) on delete cascade,
  borrowed_at timestamptz not null default now(),
  due_at timestamptz not null default (now() + interval '14 days'),
  returned_at timestamptz
);
create unique index library_loans_one_open_per_item on public.library_loans (user_id, item_id) where returned_at is null;
create index library_loans_item_idx on public.library_loans (item_id);
create index library_loans_user_idx on public.library_loans (user_id, borrowed_at desc);

-- 5. My Shelf (saved items, shown in the Library and in the Portfolio) ---
create table public.library_shelves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.library_items (id) on delete cascade,
  note text check (char_length(note) <= 1000),
  added_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create index library_shelves_item_idx on public.library_shelves (item_id);

-- 6. Row level security --------------------------------------------------
alter table public.library_items enable row level security;
alter table public.library_creators enable row level security;
alter table public.library_item_creators enable row level security;
alter table public.library_links enable row level security;
alter table public.library_loans enable row level security;
alter table public.library_shelves enable row level security;

-- Items
create policy "guests read published E items"
  on public.library_items for select to anon
  using (is_published and age_band = 'E');
create policy "signed-in read published items, admins read all"
  on public.library_items for select to authenticated
  using (is_published or (select private.is_admin()));
create policy "admins manage items"
  on public.library_items for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Creators: names only, safe to read; admins write
create policy "creators are readable"
  on public.library_creators for select to anon, authenticated
  using (true);
create policy "admins manage creators"
  on public.library_creators for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Item creators and links follow the item: if the caller can see the item, they see these
create policy "item creators follow item visibility"
  on public.library_item_creators for select to anon, authenticated
  using (exists (select 1 from public.library_items i where i.id = item_id));
create policy "admins manage item creators"
  on public.library_item_creators for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "links follow item visibility"
  on public.library_links for select to anon, authenticated
  using (exists (select 1 from public.library_items i where i.id = item_id));
create policy "admins manage links"
  on public.library_links for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Loans: scholars read, borrow and return their own; admins read all
create policy "scholars read own loans, admins read all"
  on public.library_loans for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "scholars borrow visible items for themselves"
  on public.library_loans for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.library_items i where i.id = item_id)
  );
create policy "scholars return their own loans"
  on public.library_loans for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
revoke update on public.library_loans from anon, authenticated;
grant update (returned_at) on public.library_loans to authenticated;

-- Shelves: private to the scholar; admins can read
create policy "scholars read own shelf, admins read all"
  on public.library_shelves for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "scholars add to own shelf"
  on public.library_shelves for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.library_items i where i.id = item_id)
  );
create policy "scholars edit own shelf notes"
  on public.library_shelves for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "scholars remove from own shelf"
  on public.library_shelves for delete to authenticated
  using (user_id = (select auth.uid()));
revoke update on public.library_shelves from anon, authenticated;
grant update (note) on public.library_shelves to authenticated;

-- 7. Grants: table access is limited to what the policies allow ----------
revoke all on public.library_items, public.library_creators, public.library_item_creators,
  public.library_links, public.library_loans, public.library_shelves from anon, authenticated;
grant select on public.library_items, public.library_creators, public.library_item_creators, public.library_links to anon, authenticated;
grant insert, update, delete on public.library_items, public.library_creators, public.library_item_creators, public.library_links to authenticated;
grant select, insert on public.library_loans to authenticated;
grant update (returned_at) on public.library_loans to authenticated;
grant select, insert, delete on public.library_shelves to authenticated;
grant update (note) on public.library_shelves to authenticated;
