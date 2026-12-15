# Retention and first revenue — 2026-12-16

Question from owner: why are logins falling, why has nobody paid, should we email people to come back or upgrade, and how.

## 1. Diagnosis

| Problem | Cause (evidence) | Confidence |
|---|---|---|
| **0 paid users** | Paid plans only unlock portfolio extras (badge removal, shuffles, ZIP, 5 sites). The resume builder, PDF included, is fully free and marketed as "no watermark". Most users only build a resume, so they never hit a reason to pay. (pricing page, GROWTH_PUSH 11-29) | High |
| **Logins falling** | A resume is a one-off job: people come, download the PDF, leave. Nothing in the product brings them back between applications. Emails had a gap: after day 14, nobody heard from us until 30 days of inactivity, and "resume → site" only fired 3–14 days after *signup*. (`lifecycle_candidates`) | High |
| **Traffic flat/falling** | Search traffic is mostly brand (59 clicks/7d at the 11-03 baseline). Technical SEO is clean (below), so the constraint is authority and distribution, not crawl errors. No daily posting loop has been running. | Medium: need a fresh GSC export |
| **Emails may not be sending at all** | Lifecycle emails depend on a Netlify scheduled function plus `CRON_SECRET` and the Brevo key in production. Not verified. | Unknown: **check first** |

## 2. SEO audit (live, 2026-12-16)

| Check | Result |
|---|---|
| robots.txt | OK. App routes blocked; sitemap referenced |
| Sitemap | OK. 187 URLs |
| Canonicals / http→https / www→apex | OK, all 301 to `https://dossier-cv.com/` |
| Blog pages | Prerendered and cached at Netlify (Durable hit), TTFB 0.4–1.2 s |
| `/resume-templates` | Rendered on every request (`no-store`), TTFB 0.9–1.5 s. Low priority: make it static if it has no per-user content |
| New global posts | 404 until deployed (uncommitted) |

No blocker found. The next SEO wins come from GSC, not code: pages at positions 8–20, and CTR fixes on pages with impressions but no clicks. **Needed:** a fresh GSC export (Queries + Pages, last 28 days vs the previous 28) in `analytics/2026-12-16/`.

## 3. Built today (uncommitted, needs the migration applied)

`supabase/migrations/20261216120000_lifecycle_nudges.sql` + `src/lib/email/templates.ts`

| Email | Who | Change |
|---|---|---|
| `life:resume_to_site` | Has a resume, no site | Now 3–14 days after the **first resume**, not signup |
| `life:comeback` (new) | Has a resume, last sign-in 10–29 days ago | "Your resume is saved, check it against your next job post" → ATS checker |
| `life:upgrade` (new) | Free plan, site live 3+ days, ≥1 visit in the last 7 days | The only paid nudge: Starter is one-time, removes the badge → /pricing |

Unchanged rules: one email per kind per person, ever; nothing within 3 days of the last product email; respects the unsubscribe flag; 25 per day.

## 4. Owner checks (5 minutes, before anything else)

1. Netlify → Functions → `daily-emails` → logs. You should see `daily-emails: 200 {"picked":…,"sent":…}` each day. A 401 means `CRON_SECRET` is missing; 500 means the Brevo key or database.
2. Brevo → Transactional → Logs: are `life` tagged emails delivered and opened?
3. Apply the migration: `supabase db push` (or paste the SQL into the Supabase SQL editor).
4. Admin console: signups per week and sign-ins per week for the last 8 weeks, so "logins decreasing" has numbers.

## 5. Decisions only the owner can make (pricing)

Email alone will not create paying users while the thing most people use is free. Pick one:

- **A. Resume-side paid value (recommended).** Keep the free PDF. Add one Starter perk that resume users want: e.g. unlimited tailored versions per job post, an ATS report against the job post saved to each version, or premium templates. Starter becomes "for active job seekers", not only for portfolio owners.
- **B. Founding price.** $9 → $5 for the first 50 buyers, with a deadline. Tests whether the price or the value is the blocker. Cheap to try.
- **C. Stay portfolio-first.** Push resume users to publish a site (already nudged), and let the badge + upgrade email do the work. Slowest.

Also confirm Razorpay International is on in production, or non-Indian buyers cannot pay at all.

## 6. Measure on 2027-01-06

- Netlify function log: emails sent per kind.
- `email_log` counts for `life:comeback` and `life:upgrade`, then sign-ins within 7 days of each email.
- Any `checkout_started` / purchases.
- GSC impressions for the 6 global posts.
