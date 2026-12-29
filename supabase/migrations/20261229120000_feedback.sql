-- What people say about Dossier. One row per person, written by /api/feedback with the service role.
-- rating: 1 "Not for me" to 4 "I love it". can_show: they ticked "show this on the home page" and gave a name.
-- status: 'new' waits in /admin/feedback; 'approved' is on the home page; 'rejected' was read and stays private.
-- The check makes it impossible to publish words without permission, whoever writes the row.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users (id) on delete cascade,
  rating smallint not null check (rating between 1 and 4),
  words text not null default '' check (char_length(words) <= 600),
  name text not null default '' check (char_length(name) <= 80),
  role text not null default '' check (char_length(role) <= 80),
  can_show boolean not null default false,
  status text not null default 'new' check (status in ('new', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  constraint feedback_shown_with_permission check (status <> 'approved' or can_show)
);
create index if not exists feedback_status_idx on public.feedback (status, created_at desc);

alter table public.feedback enable row level security;
-- People can read their own row, so the dashboard knows not to ask again. Nobody can write through the REST API.
revoke all on public.feedback from anon, authenticated;
grant select on public.feedback to authenticated;
drop policy if exists "feedback_select_own" on public.feedback;
create policy "feedback_select_own" on public.feedback for select to authenticated using (auth.uid() = user_id);

notify pgrst, 'reload schema';
