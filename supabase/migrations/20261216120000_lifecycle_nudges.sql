-- Lifecycle nudges, 2026-12-16 (owner asked for re-engagement and upgrade emails).
-- 'life:resume_to_site' now counts from the first resume, not signup, so late builders get it.
-- New 'life:comeback': has a resume, last sign-in 10-29 days ago. New 'life:upgrade': free plan, site had visits
-- in the last 7 days, live for 3+ days. Same limits as before: one email per kind ever, none within 3 days of the last.
create or replace function public.lifecycle_candidates(p_limit integer default 200)
returns table (user_id uuid, email text, name text, kind text, views integer, plan_expires_at timestamptz)
language sql
security definer
set search_path = public
as $$
  with base as (
    select u.id, u.email, split_part(coalesce(u.full_name, ''), ' ', 1) as name, u.created_at, u.plan, u.plan_expires_at,
           au.last_sign_in_at,
           exists (select 1 from resumes r where r.user_id = u.id) as has_resume,
           exists (select 1 from published_portfolios p where p.user_id = u.id) as has_site,
           (select max(e.created_at) from usage_events e where e.user_id = u.id and e.kind = 'parse') as last_parse,
           (select min(p.created_at) from published_portfolios p where p.user_id = u.id) as first_site,
           (select min(r.created_at) from resumes r where r.user_id = u.id) as first_resume,
           exists (select 1 from email_log l where l.user_id = u.id and l.created_at > now() - interval '3 days'
                   and (l.kind like 'life:%' or l.kind like 'views:%')) as recently_mailed
    from users u join auth.users au on au.id = u.id
    where not u.is_test and u.email is not null
  ),
  views7 as (
    select p.user_id, sum(v.views)::int as n
    from portfolio_views v join published_portfolios p on p.slug = v.slug
    where v.day > current_date - 7 group by p.user_id
  ),
  c as (
    -- Money first: Pro ending within 5 days, or ended in the last 3.
    select b.id, 1 as prio, 'renew:' || to_char(b.plan_expires_at, 'YYYY-MM-DD') as kind, null::int as views from base b
      where b.plan = 'pro' and b.plan_expires_at between now() and now() + interval '5 days'
    union all
    select b.id, 1, 'expired:' || to_char(b.plan_expires_at, 'YYYY-MM-DD'), null from base b
      where b.plan = 'pro' and b.plan_expires_at between now() - interval '3 days' and now()
    union all
    select b.id, 2, 'life:activate', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and not b.has_resume and not b.has_site
        and b.created_at between now() - interval '4 days' and now() - interval '1 day'
    union all
    -- Built a site in the studio (a resume was read into it) but never published: one nudge, a day later.
    select b.id, 2, 'life:unpublished', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and not b.has_site
        and b.last_parse between now() - interval '3 days' and now() - interval '1 day'
    union all
    select b.id, 3, 'life:resume_to_site', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and b.has_resume and not b.has_site
        and b.first_resume between now() - interval '14 days' and now() - interval '3 days'
    union all
    select b.id, 4, 'life:invite', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and b.first_site between now() - interval '14 days' and now() - interval '7 days'
    union all
    select b.id, 5, 'views:' || to_char(now(), 'IYYY-IW'), v.n from base b join users u on u.id = b.id join views7 v on v.user_id = b.id
      where u.email_product and not b.recently_mailed and v.n >= 3 and extract(isodow from now()) = 1
    union all
    -- Free user whose live site got visits: the one email that mentions a paid plan.
    select b.id, 5, 'life:upgrade', null from base b join users u on u.id = b.id join views7 v on v.user_id = b.id
      where u.email_product and not b.recently_mailed and b.plan = 'free' and v.n >= 1
        and b.first_site < now() - interval '3 days'
    union all
    -- Built a resume, then went quiet for 10-29 days: bridge to the 30-day win-back.
    select b.id, 6, 'life:comeback', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and b.has_resume
        and b.last_sign_in_at between now() - interval '29 days' and now() - interval '10 days'
    union all
    select b.id, 7, 'life:winback', null from base b join users u on u.id = b.id
      where u.email_product and not b.recently_mailed and b.last_sign_in_at < now() - interval '30 days'
  )
  select distinct on (c.id) c.id, b.email, nullif(b.name, ''), c.kind, c.views, b.plan_expires_at
  from c join base b on b.id = c.id
  where not exists (select 1 from email_log l where l.user_id = c.id and l.kind = c.kind)
  order by c.id, c.prio
  limit greatest(1, least(p_limit, 1000));
$$;
revoke all on function public.lifecycle_candidates(integer) from public, anon, authenticated;
