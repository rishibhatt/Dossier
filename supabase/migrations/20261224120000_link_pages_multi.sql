-- Several link pages per account (Pro). `slug` '' is the main page at /@<username>; any other slug is a page at
-- /@<username>/<slug>. Stats get the same key, so two pages never share a count.
-- Run this BEFORE deploying the code that goes with it. Reading (public pages, dashboard, visit counts) works either
-- way; saving a page needs this migration.
begin;

alter table public.link_pages add column if not exists slug text not null default '';
alter table public.link_pages drop constraint if exists link_pages_slug_format;
alter table public.link_pages add constraint link_pages_slug_format check (slug ~ '^([a-z0-9][a-z0-9-]{0,29})?$');
alter table public.link_pages drop constraint if exists link_pages_pkey;
alter table public.link_pages add primary key (user_id, slug);

alter table public.link_page_stats add column if not exists page text not null default '';
alter table public.link_page_stats drop constraint if exists link_page_stats_pkey;
alter table public.link_page_stats add primary key (user_id, page, day, link_id);

-- `p_page` has a default, so the code already live keeps counting the main page until the new code is deployed.
drop function if exists public.bump_link_page(uuid, text);
create or replace function public.bump_link_page(p_user uuid, p_link text, p_page text default '')
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.link_page_stats (user_id, page, day, link_id, hits) values (p_user, p_page, current_date, p_link, 1)
  on conflict (user_id, page, day, link_id) do update set hits = link_page_stats.hits + 1;
$$;
revoke all on function public.bump_link_page(uuid, text, text) from public, anon, authenticated;
grant execute on function public.bump_link_page(uuid, text, text) to service_role;

commit;

-- PostgREST keeps the old function signature until it reloads.
notify pgrst, 'reload schema';
