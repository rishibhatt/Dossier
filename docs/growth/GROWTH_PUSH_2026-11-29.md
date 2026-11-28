# Growth push, 2026-11-29

Inputs: SEO audit 2026-11-05, pricing proposal 2026-11-03, paywalls.md, daily loop 2026-11-05. Not redone here.
Fresh this pass: live crawl of all 179 sitemap URLs, code read of the resume → portfolio path, gallery, email cron.
No new GSC/GA4 export since 11-03. The "traffic falling" claim is not measured here: drop the next exports in `analytics/<date>/`.

## 1. The one diagnosis

Money lives only in the portfolio (badge off, ZIP, more sites). Most users only build resumes. A resume-only user has nothing to buy.
So: zero paid users = (low traffic) × (few resume users reach a published site) × (few publishers hit a paywall).
Fix order: get resume users to publish → publishers meet the badge → traffic on top.

## 2. Shipped this pass

| Area | Change | File |
|---|---|---|
| SEO | Meta descriptions clamped to whole sentences ≤160 chars (88 pages were 165-248) | `src/config/seo.ts` `clampDescription`, check in `scripts/seo/seo.check.ts` |
| SEO | Titles: trailing "(…)" dropped when still >60 after the brand suffix; 3 blog seoTitles shortened | `src/config/seo.ts`, `src/content/blog/job-search-posts.ts` |
| SEO | WebPage + BreadcrumbList JSON-LD on /how-it-works, /features, /pricing, /tools, /blog, /looks, /resume-keywords | `src/components/marketing/PageLd.tsx` |
| SEO | /tools/link-in-bio had 2 H1s (editor preview); preview name is now a `<p>` | `src/features/tools/LinkPageView.tsx` |
| Gallery | Opt-in starts on: new sites insert with `gallery_status='pending'`. Success dialog shows the box ticked, owner can untick, admin still approves | `src/app/api/publish-portfolio/route.ts`, `GalleryOptIn.tsx` |
| Gallery | Was an orphan (only sitemap linked it). Now linked from footer, /looks, llms.txt, every template and example page | `SiteFooter.tsx`, `looks/page.tsx`, `llms.txt/route.ts`, `ResumeToSiteNote.tsx` |
| Gallery | Cards and ItemList schema link each site's canonical URL (/u/name) instead of a duplicate /p/slug | `src/lib/portfolio/gallery.ts` |
| Portfolio push | Dashboard nudge for users with a resume and no site → `/resume/edit?id=…&site=1`, which hands that resume's PDF to /build | `DashboardNudges.tsx`, `ResumeEditor.tsx` |
| Portfolio push | Resume editor checklist: when all steps are done, "Turn it into a website" line | `ContentPanel.tsx` |
| Portfolio push | One-line cross-sell on 42 template pages and 46 example pages | `ResumeToSiteNote.tsx` |

Local crawl after the change: every sitemap URL has 1 H1, title ≤60, description ≤160. Only /contact, /privacy, /terms, /refund-policy, /signup lack JSON-LD (low value, left).

Already existed, reused: post-download dialog "Turn it into a website" (`DownloadDialog.tsx`), email `life:resume_to_site`.

## 3. Portfolio push: the funnel to watch

GA4 event `portfolio_cta_click`, param `from`: `resume_download` (dialog), `resume_checklist` (new), `dashboard_nudge` (new).
Then `nudge_shown`/`nudge_clicked` with id `resume-to-site`. Then publish.
Weekly: resume users → `portfolio_cta_click` → published. Admin console has users with resume vs site.

Not built, for later (each small):
1. **Email timing gap.** `life:resume_to_site` fires only 3-14 days after *signup*. A user who builds a resume on day 20 never gets it. Fix = key it on first resume `created_at` in `lifecycle_candidates` (migration). Owner declined more emails on 11-01, so this needs a yes. It changes timing, not volume (still one email per user, ever).
2. **Resume → site without the PDF round trip.** Today the editor typesets a PDF and /build parses it back. Works, but costs a parse. A direct resume-JSON → portfolio mapper would be faster and exact. Medium effort; do it only if `dashboard_nudge` clicks show people start but drop in /build.
3. **Cover letter done screen**: same "your resume can be a website" line. Wait for data from 1-2 first.

## 4. Gallery SEO

- Empty gallery = 250-word page. It fills only from approvals. Review the pending queue in /admin/gallery weekly; a 6-site gallery is a real "portfolio website examples" page.
- Gallery-listed sites stay noindex unless the owner chose "Show in Google". Do not change that: it is the owner's privacy choice.
- When ≥6 sites: add one short paragraph per card ("what this site does well") written by hand. That turns the page from a link grid into a page that can rank for "portfolio website examples [role]".
- The new articles (section 6) each link to the gallery.

## 5. First paid users

Constraint: no pricing changes without the owner's yes. Items marked **ASK** need one.

### Already done before this pass (11-03 batch A)
Pricing CTA tracking (`PricingCta.tsx`), refund line on /pricing, `?buy=` deep links, live prices. Razorpay International: owner approved; confirm `NEXT_PUBLIC_RAZORPAY_INTERNATIONAL=1` in Netlify (local `.env.example` says 0).

### Strategies, ranked by expected first-sale speed

1. **Hand-sell to publishers (no code).** Every published site owner is a warm lead who already saw the badge. From the brand mailbox (founder stays anonymous), write each one personally: thank them, offer a 15-minute site review, mention Starter removes the badge. Expect 1-2 sales from the first 20. Cost: an hour.
2. **Badge moment after first publish (paywalls skill).** The success dialog shows share steps and the gallery box but never says the badge can go. Add one quiet line under the link: "Your site shows a small Dossier badge. Starter removes it, ₹399 once." Fires after the aha moment, on a tap only to open the sheet, so it keeps the paywalls.md rule. **ASK** (copy only, no price change).
3. **Give resume users a reason to pay (pricing skill).** Starter today = portfolio extras only. Options, owner picks one:
   a. Starter also unlocks resume extras that cost nothing to serve: more saved resumes is already there; add "tailor to a job" checks (ATS score per job ad, saved per resume). **ASK**
   b. Keep resume free, push resume users into the portfolio (section 3) and sell there. No pricing change. Default if no answer.
4. **Founding-member price (pricing skill).** First 50 buyers get Starter at ₹199 / $5, shown with a live counter of seats left (real count only). Creates a reason to buy now. Lowers price, so **ASK**. Run only after 1-2 are live, so the effect can be read.
5. **Referral → Starter.** 3 invite credits already unlock Starter. Surface it in the success dialog's invite line: "Invite 3 friends who publish, get Starter free." Turns non-payers into distributors. Copy only.
6. **Campus channel (marketing-ideas).** India is half of search clicks and placement season is now. Offer placement cells a free page of "how to make a placement resume + portfolio" and a link for students. Students are free users, but their seniors and alumni see badges. Slow, compounding.
7. **Proof on /pricing.** Once 3 gallery sites are approved, show them under the plans ("sites people published"). Only real sites, with owner opt-in (gallery opt-in covers it).

### Not recommended now
- Cutting prices to "fix" zero conversions: the funnel to the paywall is the problem, not the price (same call as 11-03).
- Popups or timed upgrade prompts: breaks the paywalls.md rule, and traffic is too low to test.
- Pro push: most job seekers need one site. Starter is the product.

## 6. Articles: portfolio-website keywords (pending approval)

Existing portfolio posts (do not duplicate): resume-to-portfolio-website, do-you-need-a-portfolio-website, make-portfolio-website-free, portfolio-website-for-freshers, how-to-add-portfolio-link-to-resume, free-portfolio-website-builder-from-resume, developer-portfolio-website, data-analyst-portfolio-website, how-to-add-portfolio-to-linkedin.

Proposed (volumes unverified, Semrush free tier; check before writing more in a cluster). Each maps to a profession preset Dossier already has, links the gallery, and ends in /build:

| Slug | Target query | Why |
|---|---|---|
| what-to-put-on-a-portfolio-website | what to put on a portfolio website | Informational, one step before building; hub for the role posts |
| product-manager-portfolio-website | product manager portfolio | PMs have no visual work; real gap in answers; PM preset exists |
| marketing-portfolio-website | marketing portfolio examples | Marketers are told to have one; marketer preset |
| teacher-portfolio-website | teacher portfolio | Big non-tech audience, weak SERPs; teacher preset |
| architecture-portfolio-website | architecture portfolio for students | India + students, high intent; architect preset |
| chartered-accountant-portfolio-website | CA portfolio website | India, near-zero competition; CA preset |
| personal-website-vs-linkedin | personal website vs LinkedIn | Comparison intent, AI-answer friendly |
| how-to-send-portfolio-to-recruiter | how to send portfolio to recruiter | Bottom-funnel; ties to share steps |

## 7. Owner decisions

1. Approve / edit the article list (section 6).
2. Badge line in the success dialog (5.2): yes/no.
3. Resume-side Starter value (5.3a) or stay portfolio-only (5.3b).
4. Founding-member price (5.4): yes/no, and the number.
5. Email timing fix (3.1): yes/no.
6. Confirm Razorpay International flag is on in production.

## 8. Measure on 2026-12-13

- `portfolio_cta_click` by `from`; published sites per resume user.
- Gallery: pending vs approved count; /portfolio-examples impressions.
- Template/example CTR after description trim (GSC, Pages filter).
- Any `checkout_started`.
