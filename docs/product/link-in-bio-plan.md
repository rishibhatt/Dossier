# Link-in-bio as its own product: plan

Status: owner chose all defaults on 2026-12-18. Built the same day (uncommitted), see "Build status" at the end.
Timing: starts after the Dossier redesign (round 5, `docs/brand/BRAND_DIRECTION.md`) is committed.

## Summary

Dossier already has a working link-in-bio page (`/l/<username>`, 5 looks, 12 links, free). It is a tool page, not a product: no analytics, no paid features, the badge never comes off, pages are not indexed, and the only way in is `/tools/link-in-bio`.

The plan turns it into a child product with its own name, look, templates and marketing site under `dossier-cv.com/links`, and keeps one account, one username and one billing system with Dossier. The wedge against Linktree is design and motion (templates that feel made, not a list of buttons), a grid layout (Bento shut down in Feb 2026 and Linktree has no real grid), working in India (Linktree's selling is unavailable there), and the step up to a full portfolio site that no link-in-bio rival has.

---

## 1. How Linktree gets and keeps users

Public pages only, seen 2026-12-18. Linktree served INR to our fetches, so USD prices come from two price trackers that agree with each other. Prices vary by region.

### Signup
- `linktr.ee/register` or the app: email, then username (becomes `linktr.ee/name`), then a plan picker with "compare plans", then prompts to add links and pick a theme. [help 5434134]
- Every CTA on the site says "Claim your Linktree". The username is the hook even though email is asked first.
- Not verified: whether a category picker or template gallery appears during signup.

### Free plan
- Unlimited links, 1 featured link, QR code, social icons, contact forms, Link Lock, video embeds, email and phone sign-ups, 28 days of analytics, 1k Instagram auto-replies a month. [pricing]
- Not free: scheduling, animated links, redirects, collection layouts, per-link analytics, selling paid products. [pricing, help 11126119]

### Paid tiers (USD)
| Tier | Monthly | Annual (per month) | What sits behind the line |
|---|---|---|---|
| Starter | $9 | $7 | Unlimited featured links, scheduling, animated/spotlight links, redirect, collections, 90-day + per-link analytics, QR styling |
| Pro ("Recommended", 7-day trial) | $17 | $14 | **Remove Linktree logo**, advanced themes, image/video backgrounds, custom fonts, video avatar, sell at 0% fee, mailing-list sync, 365-day analytics with referrer/location/device, GA, UTM, SEO settings |
| Premium | $35 | $30 | Link rules and routing, all-time analytics, CSV export, social scheduling, unlimited IG auto-replies, 4-hour support |
| Teams | from $49 | | Several Linktrees |

Sources: linktr.ee/s/pricing (entitlements), pricingsaas.com/companies/linktree, elev8or.io/blog/bio/linktree-pricing. Starter rose from $8 and Pro from $15 in late October 2026. India prices as served: Starter ₹405/mo, Pro ₹740/mo, Premium ₹1,450/mo.

The main upgrade trigger is Pro: logo removal, design (video backgrounds, advanced themes) and money (0% selling, email sync) are all on one line. Starter exists mostly as a cheap first step.

### The badge loop
- Linktree logo in the profile footer and on the QR code; Pro and Premium can hide both. [help 5434182]
- Public profiles also carry "Get your free Linktree", a footer "Create your Linktree" button (A/B tested), "Explore other Linktrees" and a "More from Linktree" menu. Every visitor to every profile is a lead.
- Not verified: whether hiding the logo also hides the join CTAs.

### Templates and themes
- About 46 real templates in 10 categories (Fashion, Fitness, Creator, Music, Small Business, …). [linktr.ee/s/templates]
- Themes split into Curated (Pro ones locked, wallpaper editable only) and Customizable. [help 5434137]
- Animated links are Starter+, image/video backgrounds Pro+. Sept 2025 added a dozen themes and "Enhance", an AI makeover. [linktr.ee/blog/smarter-design-tools]
- Still a vertical button list; no bento grid seen.

### Analytics
History by plan: 28 days / 90 / 365 / all time. Free gets views, clicks, click rate, subscribers. Starter adds per link. Pro adds referrer, location, device, AI insights, GA, UTM. Premium adds export. [help 5434178]

### Integrations
- Selling: 0% Linktree fee on Pro and Premium (new customers from Oct 2026) plus Stripe fees. Direct selling is limited to about 40 countries, **not India**; shop, sponsored links and affiliates are US only. [help 11410206, 11126119]
- Email/SMS: collection on every plan; sync to Mailchimp, Klaviyo, Kit, Beehiiv, Sheets is Pro+. Visitors can subscribe to a profile and the creator can email them new links. [help 5434187, 5735268]
- Scheduling: link scheduling Starter+; Calendly app and Bookings free, paid bookings Pro+. [linktr.ee/vs/beacons]
- Embeds: music, pre-save, video, Spotify, Shopify.

### Retention hooks
QR code, short links, digital business card, mobile app, Instagram auto-reply, social planner, subscriber emails, Rewards (US). The analytics history limit is itself a retention and upgrade hook: data you lose unless you pay.

### Marketing site and SEO
From robots.txt, llms.txt and sitemaps:
- 5 sitemaps: marketing, templates, marketplace, help, and a **user profile directory**. Publishes `llms.txt` and `.md` versions of pages for AI agents.
- About 1,055 marketing URLs. Blog about 748 posts.
- Page families: `/s/glossary/*` (~100), `/tools/*` (~58 free tools like YouTube banner maker, PFP maker), `/features/*` (30), `/for/{musicians, real-estate-agents, …}` (10), `/vs/{beacons, stan-store, gumroad, calendly, manychat, …}` with "how to switch", `/case-studies/*`, `/discover/trending/{niche}`, `/whats-new/{month}`.
- About 3,165 `/s/templates/{niche}` pages ("Coffee Shop Link In Bio Templates") that all reuse the same ~18 templates. Thin, and works for them because of domain authority we do not have.

---

## 2. Rivals: what they do better

Seen 2026-12-18. Beacons' and Stan's pricing pages blocked fetching; prices are from their help centre and blogs.

| | Price | Badge off | Better than Linktree at |
|---|---|---|---|
| **Beacons** | Free (9% fee), Creator $10/mo, Creator Plus $30, Max $100 | Creator Plus ($30) | Selling on free, built-in email sending, AI assistant on every plan, media kit, custom domain from $10, Instagram comment-to-DM on free. [help.beacons.ai 4695681, beacons.ai/i/compare/beacons-vs-linktree] |
| **Stan Store** | No free plan, 14-day trial, $29/mo or $99/mo | Not verified | Built for selling (0% fees, funnels, upsells), AI coach, AutoDM. [stan.store, stan.store/blog/stan-store-vs-beacons] |
| **Carrd** | Free (3 sites), Pro from **$9/year** | Every Pro tier, $9/yr | Real one-page layout freedom, very cheap yearly pricing, many sites per account. [carrd.com/pro] |
| **Bento** | Shut down 13 Feb 2026, links now redirect to Linktree | — | Was the grid/bento layout everyone copied. [alternativeto.net news, taplink.at blog] |

What to take:
- **Grid layout.** Bento is gone and Linktree has none. Grid successors (Taap.bio, Koblio, One Page, Betterbio) are small. Taplink and UniLink farm "bento alternative" searches in several languages, so the search demand exists.
- **Cheap badge removal.** Carrd removes it for $9 a year; Linktree for $14–17 a month. A one-time or yearly price is a real difference.
- **Dated comparison pages.** Beacons runs a `/i/compare` hub with dated price tables and break-even maths, plus "Ask AI" buttons that open a summary in ChatGPT, Claude, Perplexity.
- **AI setup.** Beacons and Stan both lead with it. Dossier already parses a resume; the same idea is "paste your Instagram/LinkedIn or upload a resume, get a page".

What not to copy: selling and payments (Stan/Beacons own that, and it means tax, payouts and disputes), Instagram DM automation (Meta API approval, not our audience), thin programmatic template pages.

---

## 3. What Dossier already has

| Piece | Where | What it does |
|---|---|---|
| Editor (free tool) | `src/app/(marketing)/tools/[slug]/page.tsx`, `src/features/tools/LinkInBio.tsx` | Draft in localStorage, live preview, paste-to-title, favicon fetch (`/api/link-meta`), on/off per link, icon row |
| Data model | `src/features/tools/linkPage.ts` | name, bio (160), photo or photoUrl, theme, up to **12 links**, http(s)/mailto only, zod-checked; 28 known platforms with logos |
| Save API | `src/app/api/link-page/route.ts` | GET/PUT, signed in, service role write, needs a username |
| Table | `supabase/migrations/20261105120000_link_pages.sql` | `link_pages`, one row per user, 16 KB cap, RLS read/delete own, no client writes |
| Public page | `src/app/l/[handle]/page.tsx` | `/l/<username>`, rename redirects, ProfilePage JSON-LD, **noindex, follow** |
| Looks | `THEMES` in `linkPage.ts`, `LinkPageClient.tsx` | 5 looks: Specimen, Ink, Press card, Marquee (ticker bio), Highlight (letter rise + marker sweep). GSAP, reduced-motion safe |
| Share card | `src/app/og/l/[handle]/route.tsx` | OG image, name + handle, "Made with Dossier" |
| Badge | `LinkPageView.tsx` → `DossierCredit` | "Made with Dossier" floater with UTM + `ref=handle` back to the tool |
| Portfolio | `src/app/u/[username]/page.tsx` | Same username, so `/l/name` and `/u/name` belong to the same person |
| Billing | `src/lib/billing/plans.ts`, `pricing.ts` | Free / Starter $9 one-time (₹399) / Pro $39/yr (₹1,499). **No link-page limits or perks at all** |

Missing, against Linktree's free plan and our own paid plans:
- **Badge never comes off.** `LinkPageView` always renders `DossierCredit`; paying Starter/Pro users keep it on `/l/` while their portfolio loses it (`shouldShowCredit` is only used on `/u/`). This is a bug against the Starter promise "Dossier badge removed" and worth fixing on its own.
- No analytics: `/api/views` counts portfolios only; no link clicks at all.
- No email/subscriber capture, QR code, scheduling, embeds (video, music), featured/spotlight link, link groups, grid layout, custom fonts or colours, background images, custom domain.
- No marketing home, templates gallery, comparison pages or product name. The only entry is tool 004 targeting "link in bio for resume".
- The 5 looks still use violet `#6d5cf6`, which round 5 retired for Dossier.
- One page per account, tied to the username.

---

## 4. The plan

### 4.1 Name (Dossier stays the parent)

Shown as "<Name> by Dossier". Domain and trademark availability not checked; check before choosing.

| Name | Why | Risk |
|---|---|---|
| **Dossier Links** (default) | Zero explaining, SEO-plain, URL `/links` matches | Generic, hard to own as a brand |
| **Calling Card** | What it is: the card you hand out. Fits Dossier's paper/print lineage | Two words, "card" crowded |
| **Marquee** | Already a look name; the page is your marquee. Short, motion in the name | Common word, many products |
| **Signpost** | One sign, many directions | Slightly dull |
| **Stub** | Ticket stub: short, playful, fits "the link that gets you in" | Odd in some languages |

Default: ship as **Dossier Links**, keep the name decision open until the marketing site goes up (phase 3). Renaming a subpath product is cheap; a domain is not.

### 4.2 Design language

Dossier's interface is black and white and "the work brings the colour". The link page has no work to bring, only a person and a few links. So the child product flips it:

**"The page is the poster."** One person, one big colour field, type set large. Where Dossier is a quiet white gallery, Links is the poster on the wall outside it.

- **Related:** same Funnel Sans body, same pill buttons (60/44 px), same press spring (`--site-spring`), same rule that a colour fills a whole field or nothing, same reduced-motion rule (final state, nothing moves), same voice. No orange, no violet, no cream (owner's no-list).
- **Distinct:** colour is the default, not the exception. Marketing pages run on saturated stage colours throughout (Dossier caps at three per page). A second display face per template instead of one house face. Bigger type: the name is the hero at 64–120 px on a phone. One motion signature per template, not one house motion.
- **Product chrome** (editor, dashboard): stays Dossier white, so it is one app. Only the public page and the Links marketing site wear colour.
- **Fix first:** move the current 5 looks off violet onto the house colours (cobalt, pink, sun, forest, mist, ink).

### 4.3 Templates (12) and their moment

Each template = palette + type pair + layout + one authored motion. All run on the current single markup (`LinkPageView`) plus a grid variant. No placeholder images, ever: templates show type, colour and the person's own favicons/photo only.

| # | Template | Layout | The moment |
|---|---|---|---|
| 1 | **Poster** | Stack | Name fills the width, letters drop in with a slight overshoot; colour floods up from the bottom on load |
| 2 | **Marquee** (exists) | Stack + ticker | Bio as a ticker that slows under the finger |
| 3 | **Highlight** (exists) | Stack | Letters rise, marker sweeps behind the name, links wipe in |
| 4 | **Bento** | Grid of 1×1, 2×1, 2×2 tiles | Tiles assemble from a scatter into the grid; tilt toward the pointer; tile size per link |
| 5 | **Ticket** | Stack of tear-off stubs | Each link is a stub; tapping it tears along the perforation before navigating (150 ms, skippable) |
| 6 | **Split-flap** | Stack | Name and link titles flip in like a station board |
| 7 | **Riso** | Stack, two-ink overprint | Slight misregistration that settles into place; grain overlay |
| 8 | **Neon** | Dark stack | Name flickers on once, buttons glow on hover/touch |
| 9 | **Stickers** | Loose grid | Links as stickers that drop and settle with physics; drag them around (visitor only, not saved) |
| 10 | **Index card** | Stack | Ruled card; links type themselves in with a caret, once |
| 11 | **Press card** (exists) | Stack | Keep, recolour |
| 12 | **Ink / Specimen** (exist) | Stack | Keep as the calm, free defaults |

Free gets the calm ones (Specimen, Ink, Press card) plus one motion template; the rest are the paid draw (see 4.4). Every motion: runs once, under 1.2 s, skipped in background tabs (as now), off under reduced motion, never blocks a tap.

Also per template, free: 6 colour presets. Paid: any colour, background image (owner-uploaded, stored), font choice from a short list.

### 4.4 Free vs paid (proposal only, owner decides)

Principle: free must beat Linktree free on looks and match it on basics, so the badge loop runs. Paid removes the badge and sells design and data, never the basics.

| | Free | Paid |
|---|---|---|
| Links | **Unlimited** (lift the 12 cap; Linktree free is unlimited) | Same |
| Templates | 4 (3 calm + 1 motion), 6 colour presets each | All 12+, any colour, background image, fonts |
| Layout | Stack | Stack + Bento grid |
| Featured link | 1 | Any number, scheduling (start/end date) |
| QR code | Yes, with badge | Styled, no badge |
| Analytics | Views + clicks, last 28 days | Per link, referrer, country, device, 365 days |
| Email capture | Collect, see the list | CSV export (and later Mailchimp/Brevo/Kit sync) |
| Embeds | YouTube, Spotify | Same |
| Badge | "Made with Dossier" | Off |
| Custom domain | No | Yes (Pro, when Dossier's own domain feature ships) |

Where the paywall sits, three options:

- **A (default): fold into existing plans.** Starter ($9 one-time / ₹399) removes the link-page badge and unlocks all templates; Pro ($39/yr / ₹1,499) adds full analytics, email export, scheduling, domain. Zero new billing code, honours what Starter already promises, and a one-time badge removal undercuts everyone except Carrd. Risk: one-time money does not pay for analytics storage over years; fine at our size.
- **B: a separate Links plan,** e.g. around $3–5/mo or ~$24/yr, ₹ priced for India. Clean product, recurring revenue, but a third plan on a site with zero paid users today.
- **C: free until it has users,** paywall in phase 4. Simplest, but every month without a paid line trains users that it is free.

Selling products, tips and paid bookings: not in scope. Link out to Razorpay/Stripe/Gumroad/Cal.com pages instead.

### 4.5 Marketing site and SEO

**Where:** subpath `dossier-cv.com/links` (default). The domain has the authority; a new domain starts at zero and splits links. A short vanity domain for profile URLs (e.g. `name.tld/you`) can come later as a paid perk; public pages stay at `/l/<username>` meanwhile.

**Pages:**
| Path | What |
|---|---|
| `/links` | Product home: a live phone you restyle by tapping templates (the Dossier hero idea, in colour), claim-your-username field as the first CTA |
| `/links/templates` | Gallery, filter by layout and motion |
| `/links/templates/[template]` | One page per real template (12), live demo, "Use this template" |
| `/links/for/[profession]` | 8–10 pages: designers, developers, photographers, writers, musicians, students, job seekers, freelancers, coaches. Reuse the profession data from `docs/PORTFOLIO_PROFESSIONS_PLAN.md`. Each shows a filled sample (labelled), not a recycled grid |
| `/links/vs/linktree`, `/vs/beacons`, `/vs/carrd` | Dated comparison tables, "how to switch", import from a Linktree URL (phase 3) |
| `/links/bento-alternative` | For Bento refugees, with a grid template |
| `/links/pricing` | Or the shared `/pricing` with a Links section |
| Blog | 6–10 posts: what to put in a link in bio for X, Instagram/TikTok/LinkedIn bio link how-tos, "link in bio vs portfolio website" (the crossover post) |
| `/tools/link-in-bio` | Keep and point to `/links`; it is already indexed |

Also: Links section in `llms.txt`, Product + FAQ schema, OG cards per template.

**Profiles in search:** `/l/` is noindex today. Keep it, but offer an opt-in "show my page in search" for pages with a bio and 3+ links; add those to a sitemap. Linktree indexes a profile directory; we should not until pages are rich enough not to be thin.

**Keywords to research** (Semrush free tier, 5 lookups/day; none of these checked yet): link in bio, free link in bio, linktree alternative, linktree free alternative, bento alternative / bento.me alternative, link in bio template, link in bio for [instagram, tiktok, linkedin], link in bio for [musicians, photographers, artists, job seekers], aesthetic link in bio, link in bio with analytics free, linktree vs beacons, what to put in link in bio. Expect the head terms to be hard (Linktree, Beacons, Canva rank); the realistic wins are bento alternative, profession pages and job-seeker/LinkedIn angles.

### 4.6 How Dossier users cross over (both ways)

- **Resume → Links:** after a resume or portfolio is made, prefill a link page from it (name, headline as bio, LinkedIn/GitHub/site links already in the resume, portfolio as the featured link). One click to publish. Dashboard card next to the site card.
- **Portfolio → Links:** "Put this in your Instagram bio" on publish and in the share drawer.
- **Links → Dossier:** every link page user sees "Turn these links into a full site" once they have 3+ links (the portfolio is the upsell Linktree cannot make). The badge already sends visitors to the tool; point it to `/links` with the same UTM + `ref`.
- **One account, one username, one plan.** No separate signup. Paid Dossier plans cover Links (option A).
- Lifecycle emails: add one "your link page got N visits this week" email once analytics exist (fits the 12-16 nudge system).

### 4.7 Build order

Sizes: S ≈ a day, M ≈ 2–4 days, L ≈ a week+.

| Phase | What | Size |
|---|---|---|
| 0. Fixes (can ship before the rest) | Honour `shouldShowCredit` on `/l/` so paid users lose the badge; recolour the 5 looks off violet | S |
| 1. Basics | Lift the 12-link cap; featured link; QR code; views + click counts (new table, same rate-limit pattern as `/api/views`); simple stats in dashboard | M |
| 2. Templates | Template system (palette + type + layout + motion per template), Bento grid layout, 7 new templates, colour presets, gating by plan | L |
| 3. Marketing site | `/links` home, templates gallery + 12 pages, pricing section, 3 vs pages, bento-alternative, 3 profession pages, `llms.txt`, schema. Linktree URL import | L |
| 4. Paid line | Whatever the owner picks in 4.4; analytics depth (referrer, country, device, 365 days), email capture + CSV export, scheduling | M–L |
| 5. Crossover | Resume/portfolio → link page prefill, dashboard card, "turn into a site" nudge, weekly visits email | M |
| 6. Later | Custom/vanity domain, background images and fonts, mail-list sync, more profession pages and posts from GSC data, opt-in profile indexing | L |

Measure after phase 3: link pages published per week, `utm_source=linkinbio` signups, `/links/*` impressions in GSC, link-page → portfolio conversion.

---

## 5. Open questions for the owner (each has a default)

1. **Name?** Default: "Dossier Links" now, revisit before phase 3. Alternatives: Calling Card, Marquee, Signpost, Stub.
2. **Subpath or own domain?** Default: `dossier-cv.com/links`; profile URLs stay `/l/<username>`.
3. **Paywall: A (fold into Starter/Pro), B (separate Links plan), or C (free for now)?** Default: A. No price changes without your yes.
4. **Ship the phase 0 badge fix now?** Paid users currently keep the badge on `/l/`. Default: yes, as soon as the redesign is committed.
5. **Lift the 12-link cap for free?** Default: yes, unlimited (matches Linktree free).
6. **Design direction "the page is the poster" (colour by default, a display face per template, same type and buttons as Dossier)?** Default: yes; mock 3 templates before building all 12.
7. **Bento grid in the first template batch?** Default: yes; it is the clearest gap left by Bento's shutdown.
8. **Email capture: build it (privacy text, export, deletion) or skip?** Default: build in phase 4, export only, no sending from us.
9. **Index profiles in search (opt-in)?** Default: no until phase 6.
10. **Selling / tips / bookings?** Default: no; link out to existing payment and booking pages.

## Sources
- Linktree: linktr.ee/s/pricing; linktr.ee/s/templates; linktr.ee/robots.txt, /llms.txt, /s/wf/sitemap.xml, /s/templates/sitemap.xml; help articles 5434134, 5434137, 5434174, 5434178, 5434182, 5434187, 5735268, 11126119, 11410206; linktr.ee/blog/smarter-design-tools; linktr.ee/vs/beacons; public profiles linktr.ee/funkynutmeg, linktr.ee/tonyhawk; pricingsaas.com/companies/linktree; elev8or.io/blog/bio/linktree-pricing.
- Beacons: help.beacons.ai/en/articles/4695681; beacons.ai/i/compare/beacons-vs-linktree; beacons.ai/i/compare/beacons-vs-stan-store.
- Stan: stan.store; stan.store/blog/stan-store-vs-beacons.
- Carrd: carrd.com; carrd.com/pro.
- Bento: alternativeto.net/news/2025/12/bento-to-shut-down-in-2026-as-linktree-takes-over-and-offers-migration-path; taplink.at/en/blog/bento-me-over.html; alternativeto.net/software/bento-me; unil.ink/blog/bento-vs-linktree (rival's claim).
- Not verified: Linktree signup UI while logged in, Stan's badge rules, grid tools' prices, Linktree free/Starter selling fees.

## Build status (2026-12-18, uncommitted)

Built with the defaults in section 5:
- Phase 0: badge follows the plan on `/l/` (`loadLinkPage` returns `credit`); the five looks moved off violet and cream onto house colours.
- Phase 1: links capped at 100 (was 12); one featured link; visits and clicks counted by `/api/link-page/hit` into `link_page_stats` (migration `20261219120000_link_page_stats.sql`, **not yet run**); totals for 28 days on free, per link for 365 days on paid, shown in the editor's publish panel.
- Phase 2: three new looks (Poster, Bento grid, Split-flap) in `src/styles/link-templates.css` and `LinkPageMotion`. Paid looks: Highlight, Poster, Bento, Split-flap; the API refuses them on free plans unless the page already used that look. Editor marks them "Paid" and accepts `?look=` and `?name=`.
- Phase 3: marketing site under `/links` with its own header, footer and look (`src/app/links`, `src/features/links`, `src/styles/links-site.css`): home, templates gallery, 8 template pages, vs Linktree / Beacons / Carrd, for designers / developers / job seekers, Bento alternative. Added to the sitemap and llms.txt; pricing cards mention the link page.
- Phase 5 (part): the badge and tool page point to `/links`.

Not built yet: colour presets, QR code, email capture and CSV export, scheduling, referrer/country/device stats, Linktree import, a dashboard card, resume-to-link-page prefill, weekly visits email, the other 4 looks (Ticket, Riso, Neon, Stickers, Index card), custom domain.

### Redesign (2026-12-18, later the same day, uncommitted)

The owner rejected the first design: Links gets a brand of its own, all looks are free, and the old looks are gone.
- Identity: Links red `#e8344a`, ink `#160c10`, blush `#f8dfe5`; Bricolage Grotesque for the brand, Fraunces (roman) for serif looks (`src/features/links/fonts.ts`). The logotype is "links" set in Bricolage, with a pill as the dot of the i. The lockup is that logotype, then "by", then the real Dossier signature wordmark.
- Six free looks replace the old eight: Atelier, Noir, Blush, Jade, Cobalt, Signal (`THEMES` in `src/features/tools/linkPage.ts`, CSS in `src/styles/link-page.css`). Old ids map to new ones through `RETIRED`, so saved pages keep working. The paid-look gate in `/api/link-page` is removed. Paid now means no badge and clicks per link for 365 days.
- Marketing site rebuilt (`src/app/links`, `src/features/links`, `src/styles/links-site.css`): a red hero with a claim field and a rotating word, the hero phone with look swatches (view transitions), "Live in three steps", a looks rail pinned with GSAP on wide screens, a stats card marked Sample, plans, FAQ, a red closing claim band, and a footer with a giant logotype. The template pages and the Bento-alternative page are deleted; the sitemap and llms.txt are updated.
- Checked: tsc, eslint, `linkPage.check.ts`; every route returns 200; no sideways scroll at 320 px on /links, /links/for/designers and /links/vs/linktree. The entrance animations could not be watched live because the preview pane was hidden.
- Still to run: the stats migration above.

### Round 2 (2026-12-19, uncommitted)

- Logotype: "links" with a round red dot on the i (the pill dot is gone) and a wavy red underline, because the word is a link. The wave draws in on load and flows on hover. Nav links draw the same wave on hover.
- Looks: ten, all free. New: Badge (an ID card on a lanyard with a barcode and a holographic sheen), Carpet (madder ground in a woven zigzag border, octagon photo), Jaipur (indigo block print, buti lattice, arched jharokha photo) and Nova (night with a slow red and cobalt aurora, glass buttons).
- Studio: the editor moved from /tools/link-in-bio to /links/studio, inside the Links layout, with numbered steps. /tools/link-in-bio redirects there with a 308 (next.config.ts) and is out of the sitemap.
- /links home: the pinned looks rail and the three-step and stats sections are replaced by a bento grid: paste a link, up to 100 links, the pinned link, sample stats, a fan of three looks, profile icons and the Dossier portfolio. The hero shows six swatches instead of every look. The closing band is a slide-to-unlock button that opens the Studio; tapping or Enter also works.

- Copy (2026-12-19): every "unlimited links" claim on the site now says "up to 100 links" to match MAX_LINKS, as the owner chose. The Linktree comparison still lists Linktree as unlimited.
