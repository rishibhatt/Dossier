# Marketing plan: Dossier and Links, 2026-12-24

Goal: the first 10 paying customers. Not "more traffic", not "more features".

Stage: pre-revenue, one person, no ad budget. Owner time assumed: one hour a day.
Positioning lives in `.agents/product-marketing.md`. Nothing in this plan has been built, sent or posted.

## 1. Why nobody has bought Pro

Ranked by how much each one matters.

| # | Reason | Evidence | Confidence |
|---|---|---|---|
| 1 | **Too few people have reached a price.** At an assumed 3% purchase rate, 24 users give zero sales about half the time. 100 users give zero sales only 5% of the time. | 24 users on 11-05, the last count on file | High on the maths; needs today's count |
| 2 | **Pro is the wrong thing to sell to a job seeker.** Its extras are 5 sites, 5 link pages and extra looks. A job seeker needs one site. | `src/lib/billing/pricing.ts` | High |
| 3 | **Resume users are never asked to buy.** A third resume or a fourth cover letter shows a line of text saying your plan is full. There is no button, price or event. | `src/features/resume/lib/useAutosave.ts`, `src/features/cover-letter/lib/useAutosave.ts` | Confirmed |
| 4 | **The best job-seeker benefit is hidden.** Paid plans already keep 200 resumes and 200 cover letters. Pricing says "Up to 200 saved resumes" and never mentions letters. | `pricing.ts`, cover letter migration | Confirmed |
| 5 | **The proudest moment has no offer.** "Your site is live" shows sharing, gallery and invite steps. It never says the badge can come off. | `src/features/studio/PublishDialog.tsx` | Confirmed |
| 6 | **Links is missing from the pricing table.** The Links page sells click history and looks; the plan-by-plan table on /pricing has no Links row. | `src/components/marketing/Pricing.tsx` | Confirmed |
| 7 | **Little proof.** The gallery has 7 real entries. One person appears twice, one is the owner, one is a company and one is a video product. | /portfolio-examples, live | Confirmed |
| 8 | **Checkout may never have been completed by a real buyer.** | No payment on record | Unknown: test first |

## 2. The order, and why

| Order | Skill | Why here |
|---|---|---|
| 1 | product-marketing | Everything else needs one agreed buyer |
| 2 | offers | No page can sell the wrong plan |
| 3 | paywalls | Existing users hit limits today and see no price |
| 4 | onboarding | More people must reach the point where paying makes sense |
| 5 | cro | Fix the pricing page before sending people to it |
| 6 | seo-audit | Remove cheap blockers |
| 7 | link-building | The real search constraint |
| 8 | lead-magnets | Useful once there is something to sell |
| 9 | marketing-ideas | Pick a few, skip the rest |
| 10 | marketing-loops | Repeat only what worked |
| 11 | marketing-plan | This document |

## 3. Offers

**Decision: lead with Starter for Dossier. Lead with Pro only for Links.**

| | Dossier | Links |
|---|---|---|
| Buyer | Someone applying to many jobs | Someone running several pages |
| Plan | Starter, $9 / ₹399 once | Pro, $39 / ₹1,499 a year |
| Promise | "A version for every job. Pay once." | "A page for each thing you do, and a year of clicks." |
| What they get | 200 resumes, 200 letters, no badge, the site as files | 5 pages, 7 more looks, no badge, sources and CSV |
| Risk removed | Full refund within 7 days, nothing renews | Same; pages stay live if Pro ends |
| Weakest part | No buyer proof | Cheaper one-time rivals exist |

No new feature and no price change is needed for either.

**Real deadline: the New Year sale is already scheduled.** 25% off runs 26 Dec 05:30 IST to 6 Jan 05:29 IST.
Starter becomes $7 / ₹299. Pro becomes $29 / ₹1,124 a year, or $5 / ₹224 a month.

**Fastest way to a first sale: a done-for-you setup.** Suggested: $29 / ₹1,999, Starter included. The customer sends a resume; you return a published site within 48 hours. Cap it at 5 a week because that is your real capacity. It earns more per buyer and gives you five conversations about what people value. Take payment through a Razorpay payment link, so no code is needed.

## 4. Paywalls

Keep the existing rule: ask only after the person has seen their own result.

| Moment | Today | Change | Copy |
|---|---|---|---|
| Third saved resume | Text only | Open the existing upgrade sheet | **Keep a version for every job.** Free keeps 2 resumes in your account. Starter keeps 200, and 200 cover letters. Pay once. |
| Fourth saved letter | Text only | Same sheet | **Keep a letter for every application.** Free keeps 3. Starter keeps 200, and 200 resumes. Pay once. |
| Site published | No mention | One quiet line under the link | Your page has a small Dossier badge. Starter removes it, once, for {live price}. |
| Clicks older than 28 days on Links | Pricing copy only | Show at the end of the free chart | See the last 365 days. Starter, one payment. |

The resume keeps saving on the device either way, so nobody loses work by saying no.

## 5. Onboarding

- **Dossier:** success is a published link. Watch signed up → saved a resume → published in /admin.
- **Links:** success is a published page with at least 3 links **and** the address pasted into a real bio. Publishing alone gets no visits. After publish, show "Paste this into your Instagram bio" with a copy button first.
- **Personal help:** write to every new publisher within a day. Ask one question: "What were you hoping this would help with?" Save the exact words.

## 6. Pricing page (CRO)

Do now:
1. Add cover letters to the Starter list: "200 saved resumes and 200 cover letters, one for each job".
2. Put that line second, above click history.
3. Add Links rows to the table: link pages (1, 1, 5), click history (28 days, 365 days, 365 days), looks (6, 6, 13).
4. Under the three plans, add who each is for: "Applying for jobs? Starter." "Running several pages? Pro."
5. Move "Your own domain (planned)" out of the Pro card. It advertises what is missing.

Hold: A/B tests. Traffic is too low to read a result.

## 7. SEO audit

Checked live today: all 227 sitemap pages.

| Check | Result |
|---|---|
| Errors, noindex, wrong canonicals | None |
| Missing or multiple H1, duplicate titles or descriptions | None |
| Titles over 60 characters | 5, all by 1 to 3 characters. Ignore |
| Full page load | Typical 1.1 s, slowest tenth 1.6 s or more, from one location |
| Weak internal links | **42 pages have 2 or fewer links from other pages**, including 29 blog posts |
| Links product isolated | **Main navigation points at the old `/tools/link-in-bio` address, which redirects.** `/links` gets links from 31 pages; `/pricing` gets 224 |
| Thin Links pages | 13 template pages at 150 to 170 words, comparison pages at 178 to 254 |

Not checked: rankings, indexing, Core Web Vitals. The latest Search Console export on file is 11-03.

Fix in this order:
1. Point the site navigation at `/links`.
2. Blog "related" always picks the first 3 posts in a category. Start from the current post's position instead, so every post gets links.
3. Expand `/links/vs/linktree` first. It has the clearest buying intent. Leave the 13 template pages until Search Console shows impressions.
4. Remove the duplicate and non-person sites from the gallery and sitemap.

**Stop writing general blog posts for now.** 68 blog URLs already exist, and more of them will not fix authority.

## 8. Link building

**Diagnosis: a foundation gap.** A search for the domain returned no third-party page mentioning it. That is one search tool, so confirm in Search Console → Links.

**Best assets:** the parser-tested templates with dated results, the ATS checker, the Linktree import tool and the QR maker.

**First prospects.** Each page was opened today, and none of them mentions Dossier.

| Page | Names already | Pitch | Send to |
|---|---|---|---|
| [Masai School, free resume builders](https://www.masaischool.com/resources/tools/free-resume-builders) | FlowCV, Canva, Kickresume | Free PDF, Indian fresher formats | /resume |
| [Dupple, free AI resume builders](https://dupple.com/learn/best-free-ai-resume-builders) | FlowCV, Rezi, Kickresume | Free PDF, 2 saved resumes | /resume |
| [American SPCC, builders for students](https://americanspcc.org/7-best-free-resume-builders-for-students-in-2026/) | FlowCV, Canva, Kickresume | Free for students, phone friendly | /resume |
| [SaveDelete, free resume builders](https://savedelete.com/article/free-resume-builders/) | FlowCV, Rezi, Canva | Tested templates | /resume-templates |
| [Geekflare, resume builders](https://geekflare.com/guides/best-resume-builders/) | Canva, Kickresume | Resume and site from one upload | /resume |
| [Hostinger, Linktree alternatives](https://www.hostinger.com/tutorials/linktree-alternatives) | Carrd, Lnk.Bio, Beacons | Unlimited links, no renewal | /links |

Hostinger sells a rival site builder, so expect a lower chance there. ClickUp, Dorik, SendPulse and Weblium are left out: they rank their own product.

**Draft, for your approval:**

> Subject: Dossier for your free resume builder list
>
> Hi {name},
>
> Your list of free resume builders covers FlowCV and Canva. Dossier may fit beside them: the PDF is free with no watermark, and each template page shows the dated result of reading its PDF back with a parser.
>
> If you update the page, I can send a free account and screenshots so you can judge it yourself: https://dossier-cv.com/resume
>
> The Dossier team

Rules: 5 emails a week, one follow-up after a week, then stop.

**Paying for links:** not now. Google treats a followed link you paid for as link spam. A paid placement marked `sponsored` or `nofollow` is allowed but passes no ranking credit. With no revenue, the money is better kept.

**Directories:** AlternativeTo, SaaSHub, Uneed, Microlaunch, BetaList. One a day. List Links separately as a Linktree alternative.

## 9. Lead magnets

The products are already free, so a gated PDF would add friction. Use free tools that end in a saved account.

| Product | Magnet | Email ask | Leads to |
|---|---|---|---|
| Dossier | **Job application tracker**, a free sheet with columns for job, resume version, letter and reply | Optional: "Email me a copy" | Starter, because it makes people keep a version per job |
| Dossier | ATS checker, already live | After the result: "Save this result to your account" | Sign-up |
| Links | Linktree import, already live | None until publish | Published page |
| Links | QR code maker, already live | None | "Make the page behind this code" |

Build only the tracker. It suits January, when many people start looking for work.

## 10. Ideas

**Do now**

| Idea | Product | First step | Good result |
|---|---|---|---|
| Founder emails | Both | Write to every person with a published site | 5 replies from 20 |
| Done-for-you setup | Dossier | Offer it in those emails | 1 sale in two weeks |
| New Year sale email | Both | One email on 27 Dec, one on 4 Jan | First Starter sale |
| "Resume to site" videos | Dossier | 20-second screen recording, no face needed | 3 a week for a month |
| Linktree move-over | Links | Offer 10 small creators a free rebuild of their page | 5 live in real bios |
| Campus outreach | Dossier | Write to 10 placement cells with the fresher templates | 1 shares it with students |

**Later:** Product Hunt, once there are 5 real testimonials. Launch Links there, because it is easier to show. An affiliate programme, after 25 sales.

**Skip:** paid ads (a $9 one-time sale leaves almost no room for click costs), AppSumo-style lifetime deals, fake countdowns, Pro price cuts, more looks.

## 11. Loops

Run two. Add a third only after both have run for four weeks.

| | Weekly review | New publisher follow-up |
|---|---|---|
| Checks | Monday | Daily |
| Acts when | Always writes one page | Someone published and has not been written to |
| Does | Records sign-ups, publishes, limit hits, checkouts and sales by source. Names one thing to stop | Drafts a personal note |
| Checks itself | Under 30 sign-ups: report counts, not percentages | Skips unsubscribed and already-contacted people |
| Remembers | `docs/growth/weekly/` | Contact log |
| Stops | No export for two weeks: asks the owner | 10 drafts waiting |
| Needs you | To choose next week's focus | To send every note |

The 11-05 daily loop has no log on file, so it probably never started. This version is smaller on purpose.

## 12. The next 30 days

**24 to 26 Dec: make sure money can arrive**
- [ ] Buy Starter with a real card or UPI on the live site, then refund it. Repeat from outside India if you can.
- [ ] Confirm the last deploy and its database migration are both live.
- [ ] In Netlify, check that `daily-emails` returns 200 and shows sent emails.
- [ ] Read today's counts in /admin: users, people with a resume, publishers.

**26 Dec to 5 Jan: ask everyone who already knows you**
- [ ] Ship the two limit prompts, the publish line and the pricing changes.
- [ ] Send the sale email, with an unsubscribe link.
- [ ] Write personally to every publisher. Offer the setup service.

**6 to 12 Jan: fix discovery**
- [ ] Ship the navigation and related-post fixes.
- [ ] Export Search Console and compare with 11-03.
- [ ] Send the first 5 list pitches. Submit 5 directories.

**13 to 24 Jan: repeat what worked**
- [ ] Publish the tracker. Rebuild 10 creators' link pages.
- [ ] Post 3 videos a week.
- [ ] Decide using the table below.

## 13. What to do with the result

Targets are judgement, not forecasts. The review date is 24 Jan.

| What you see | What it means | Next move |
|---|---|---|
| Fewer than 100 new people reached a price | Still a traffic problem | Keep the plan; change nothing on price |
| 100+ saw a price, almost no checkouts | The offer is wrong | Use the interview answers to change what Starter includes |
| Checkouts start but fail | Payment or trust problem | Fix Razorpay first |
| Setup service sells, Starter does not | People want the result, not the tool | Make the service the main offer |
| 3 or more Starter sales | It works | Double the source they came from |

Count: price seen (`upgrade_sheet_shown`, plus /pricing visits) → `checkout_started` → payments in /admin. Trust /admin for sales: the browser event `checkout_paid` also fires when verification fails.

## 14. Decisions for the owner

1. Lead with Starter for Dossier, Pro for Links. Recommended: yes.
2. Send the New Year sale email. Recommended: yes, it is the only near deadline.
3. Offer the done-for-you setup at $29 / ₹1,999. Recommended: yes, 5 a week.
4. Build the limit prompts and pricing changes before the sale. Recommended: yes.
5. Pause new looks and general blog posts until 24 Jan. Recommended: yes.
