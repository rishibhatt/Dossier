-- Link page visits and clicks: one row per page per day per link. `link_id` '' is a page view; anything else is
-- a click on that link (the id from link_pages.page.links). Written only by /api/link-page/hit through the
-- function below (service role); owners read their own rows. Rate limited per visitor in the API, like
-- portfolio_views.
create table if not exists public.link_page_stats (
  user_id uuid not null references public.users (id) on delete cascade,
  day date not null default current_date,
  link_id text not null default '',
  hits integer not null default 0,
  primary key (user_id, day, link_id)
);
alter table public.link_page_stats enable row level security;

drop policy if exists "link_page_stats_select_own" on public.link_page_stats;
create policy "link_page_stats_select_own" on public.link_page_stats for select to authenticated using (auth.uid() = user_id);

create or replace function public.bump_link_page(p_user uuid, p_link text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.link_page_stats (user_id, day, link_id, hits) values (p_user, current_date, p_link, 1)
  on conflict (user_id, day, link_id) do update set hits = link_page_stats.hits + 1;
$$;
revoke all on function public.bump_link_page(uuid, text) from public, anon, authenticated;

-- Links are no longer capped at 12 (now 100), so the page row may be larger.
alter table public.link_pages drop constraint if exists link_pages_page_size;
alter table public.link_pages add constraint link_pages_page_size check (pg_column_size(page) <= 131072);
