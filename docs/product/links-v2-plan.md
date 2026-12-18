# Links v2: full plan (templates, URLs, paywall, SEO, marketing)

Status: plan only, written 2026-12-18. Nothing is built from this doc yet. It waits for the owner's answers in section 10.
Earlier plan and build log: `docs/product/link-in-bio-plan.md`. Its competitor research (Linktree, Beacons, Stan, Carrd, Bento) still holds and is not repeated here.

## 0. What the owner asked for, in one list

1. Fix UI issues: the photo step hides its help behind a "?" link, input focus borders look wrong (CTAs and elsewhere), and the "Your page is a slide away" slider needs rethinking.
2. Redesign the templates. They look outdated. Three kinds: minimal, highly designed and fully animated. Some are Pro: anyone can preview them, but only paying users can publish them.
3. Decide the public URL. Today it is `dossier-cv.com/l/<username>`. It must stay on this domain, be tied to Dossier, and scale with no cap.
4. Plan SEO (classic, AI search, programmatic), blogs, competitor profiles and organic traffic.
5. Plan marketing: copywriting, pop-ups, payment/paywall, churn prevention, OG images.
6. Keep what works: themes, landing page, brand mark, hero, bento grid and FAQs stay. The footer is OK.
7. Name the libraries, galleries and skills that will be used, before any build (section 1).

---

## 1. Resources that will be used, and for what

Everything below was given by the owner in earlier sessions or is installed in this project. Third-party components are **read for technique and rebuilt in our own code and tokens**. Nothing is pasted in whole, and no new runtime dependency is added unless section 10 approves it.

### Component and UI libraries
| Resource | Use it for | Licence note |
|---|---|---|
| Prestige UI (prestigeui.com) | Pro-template button styles, cards, glass/sheet patterns | Read `prestigeui.com/terms` before copying any code |
| Aceternity UI (aceternity.com/components) | Animated template effects: spotlight, aurora, card stacks, moving borders | Free components only. Pro items need a licence (`aceternity.com/licence`) |
| React Bits (reactbits.dev) | Text effects for animated templates (split text, letter rise, shiny/blur text) and backgrounds | MIT + Commons Clause: can use in our product, cannot resell the components |
| lucide-animated.com | Animated icons in the Studio and link rows (copy, check, external, share) | Built on `lucide-react`, which is already installed |
| transitions.dev (+ `transitions-dev` skill) | Page/sheet transitions: Studio steps, preview pop-ups, paywall sheet, View Transitions between looks | Pattern library |

### Reference galleries (look, don't copy)
| Resource | Use it for |
|---|---|
| vibrant.design (sections, OG images) | Section layouts for template and pSEO pages; OG card direction |
| godly.design/og-images | OG card references for profiles and templates |
| unsection.com (hero sections) | Hero options for template and profession pages |
| designbookmark.com/motion | Micro-animation references per template |
| footer.design, cta.gallery, navbar.gallery | Closing CTA and footer tweaks only (owner is happy with most) |
| framer.com/templates | Template-gallery page layout; how premium templates are shown and previewed |
| Inspo MCP, Awwwards MCP | Real link-in-bio and creator pages per template brief (mobile captures, palettes, motion DNA) |

### Already installed (no new dependencies)
`gsap` + `@gsap/react` (timelines, ScrollTrigger), `framer-motion` (drag, springs, layout), `lenis`, `embla-carousel-react`, `@dnd-kit/*` (link reorder), `react-dropzone` (photo upload), `qrcode` (QR tool), `sonner` (toasts), `@base-ui/react` (dialogs, popovers), `lucide-react`.

### Skills, by phase
| Phase | Skills |
|---|---|
| Design direction per template | `hallmark` (structure, slop gates), `impeccable` (shape, critique, polish, adapt, animate), `design-taste-frontend` (taste rules, checks at 1440/1024/768/390), Inspo MCP |
| Motion | `genjutsu`, `transitions-dev`, `gsap-core`, `gsap-timeline`, `gsap-react`, `gsap-performance` |
| Template quality loop | `cook` (render each template at 390 next to its references, fresh-eyes critics, fix until it holds up) |
| Product mockups on marketing pages | `stageshow` |
| Paywall, pricing, churn | `paywalls`, `pricing`, `churn-prevention`, `offers`, `onboarding`, `signup` |
| Copy | `copywriting`, `copy-editing`, `no-ai-slop`, `marketing-psychology` |
| Pop-ups and conversion | `popups`, `cro` |
| SEO | `seo-audit`, `site-architecture`, `programmatic-seo`, `ai-seo`, `schema`, `content-strategy`, `free-tools` |
| Competitors | `competitor-profiling` (one profile file per rival), then `competitors` (vs and alternative pages) |
| Growth | `launch`, `directory-submissions`, `emails`, `social`, `marketing-loops` |
| OG images | `image` + godly/vibrant references |

---

## 2. UI fixes (do first, small)

**2.1 Photo step (owner, 2026-12-18: no uploads, because storage is on Supabase's free tier).** People point at a photo that is already online. The help is now always visible, not behind a "?":
- "Use the photo from a profile": pick GitHub, X, YouTube or Instagram, type the username, and we build the address. GitHub comes straight from github.com; the others go through unavatar.io, a free open-source avatar service.
- "Photo not online yet?": links to postimages.org and imgbb.com (free, no account), with "copy the Direct link".
- "Already online?": right-click or long-press the photo and copy the image address.
- Built. Risk: unavatar has a rate limit per visitor; self-host it if pages get heavy traffic.

**2.2 Focus states, one system.** Composite fields (the hero claim, the footer claim, the Studio fields) draw a ring on the wrapper *and* a second outline on the inner input, so the border looks doubled or boxed. Fix it once:
- A field wrapper owns the ring through `:focus-within`. Its inner `<input>` has no outline of its own.
- A plain input or button keeps a `:focus-visible` ring, red on light grounds and white on red grounds, with at least 3:1 contrast.
- Clicking with a mouse shows no ring on buttons. The keyboard always shows one.
- Audit every input on `/links`, `/links/studio`, `/links/for/*`, `/links/vs/*` and the footer. Test with Tab at 390 and 1440.

**2.3 "Your page is a slide away."** Keep it: it is memorable and matches the phone idea. Make it earn its place:
- Before the slider, one field: "@yourname". Sliding the knob reveals the real URL (`dossier-cv.com/@yourname`) and opens the Studio with the name filled in.
- Drag uses a `framer-motion` spring. `touch-action: pan-y` stops the slider from fighting page scroll on phones. Tap and Enter still work.
- Reduced motion: a plain button.

---

## 3. URL, scale and how Links ties to Dossier

### 3.1 Recommendation: `dossier-cv.com/@username`
| Option | Example | Verdict |
|---|---|---|
| **`/@name`** (recommended) | dossier-cv.com/@mira | Short and instantly read as a profile (as on YouTube, Threads, Medium). No clash with any route, because none starts with `@`. Same domain, so all SEO stays here |
| `/l/name` (today) | dossier-cv.com/l/mira | Works, but the "l" means nothing to a visitor |
| `/name` at the root | dossier-cv.com/mira | Shortest, but every future route needs a reserved-name check. Risky |
| `name.dossier-cv.com` | mira.dossier-cv.com | Looks premium, but needs Netlify DNS and wildcard certificates (the site is on Netlify). Search engines treat subdomains partly as separate sites. Good as a later Pro perk, not the default |
| Own domain | links.mira.com | Later Pro perk (custom domain) |

How to build it: Next.js App Router folders cannot start with `@` (that is parallel-route syntax), so add a rewrite `/@:handle` → `/l/:handle` and make `/@name` the canonical URL. Old `/l/name` links answer with a 308 to `/@name`, so every shared link keeps working. The OG image, sitemap, QR code and share buttons all switch to `/@name`.

### 3.2 Scale: no cap
- Pages are rendered on request and cached. A new user never triggers a build, so a million pages costs the same build as ten.
- Publishing clears that page's cache (`revalidateTag`), so edits show at once.
- One username is one link page. A future Pro perk can add more pages per account (`/@name/music`).
- Sitemap: split into a sitemap index, at most 50,000 URLs per file, only for profiles that opted into search (section 7.4).
- **Links per page:** today the cap is 100 (`MAX_LINKS`) and the database caps a page at 16 KB. If "no cap" means links too, raise the database limit, show "unlimited links" in the copy, and keep a fair-use ceiling of 1,000 to stop abuse. Question in section 10.

### 3.3 How Links ties to Dossier
- One account, one username, one bill. `@mira` is the link page; `/u/mira` is the portfolio; the resume belongs to the same person.
- If the user has a published portfolio, the Studio offers it as the pinned first link, "My portfolio".
- The badge on free pages says "Made with Links" and opens `/links`. The `/links` footer says "Links is part of Dossier", linking to the main site.
- After a resume or portfolio is made, Dossier offers "Put this in your Instagram bio" and fills a link page from it (name, headline, LinkedIn/GitHub/site links).

---

## 4. Templates v2

### 4.1 What is wrong now
The ten looks are mostly the same page in different colours: one centred column of pills with a name. Carpet, Jaipur, Badge and Nova add a motif, but the type, the buttons and the motion barely change. Linktree's 2025–26 themes and Bento's grid set a higher bar.

### 4.2 The rule for every template
A template is more than a palette. Each one owns:
1. **A type pairing** (display + body), set large: the name is the hero on a phone.
2. **A button system**: shape, fill, icon placement, and hover/press states.
3. **A layout**: stack, grid (bento), cards, or a single cover.
4. **One motion signature** that runs once on load, under 1.2 s, never blocks a tap, and rests under reduced motion.
5. **Micro-interactions** on press, link hover and copy/share.
6. **Pop-ups** (designed and animated tiers): tapping a video or music link opens an in-page sheet with the embed; a share/QR sheet; and on Pro, an optional "subscribe" or "contact" pop-up.

Never: placeholder images, violet, orange, cream grounds, italic headers, eyebrow labels or 01/02 counters.

### 4.3 Launch set: 12 templates (then one or two new ones a month as "template drops")
| Tier | Template | Idea | Free/Pro |
|---|---|---|---|
| Minimal | **Paper** | White page, serif name, hairline rows, arrow slides on hover | Free |
| Minimal | **Ink** | Black page, white grotesk, outline buttons that fill on press | Free |
| Minimal | **Field** | One saturated colour fills the screen, white pills, big name | Free (six colours) |
| Minimal | **Blush** | The Links house look, soft pink, red accents | Free |
| Designed | **Bento** | A grid of 1×1, 2×1 and 2×2 tiles; tiles use the link's own favicon or preview | Free (the Bento-refugee hook) |
| Designed | **ID Badge** | ID card on a lanyard, holographic sheen, barcode handle | Free |
| Designed | **Cover** | Magazine cover: the user's photo full-bleed, name as the masthead, links as cover lines | Pro |
| Designed | **Jaipur** | Indigo block print, arched photo; Carpet folds into it as a colour variant | Pro |
| Animated | **Aurora** | Night page, slow red/cobalt aurora, glass buttons with a moving border | Pro |
| Animated | **Split-flap** | Name and link titles flip in like a station board; clicks tick | Pro |
| Animated | **Stickers** | Links are stickers that drop, settle and can be dragged (visitor only, not saved) | Pro |
| Animated | **Marquee** | Bio runs as a ticker, links stack as tilted posters that straighten on scroll | Pro |

Old looks map to the new ones (`RETIRED`), so no published page breaks.

### 4.4 How each template is made
1. Brief → Inspo/Awwwards references (mobile captures) → a short direction (hallmark/impeccable).
2. Build on the one shared markup (`LinkPageView`) with CSS tokens, plus a per-template motion module (`LinkPageMotion`).
3. Render at 390 and 1440, next to the references. Fresh-eyes critics score it, then fix and render again (the cook loop) until it holds up.
4. Check: 320/390/768/1024/1440, reduced motion, keyboard, 44 px tap targets, text contrast, under 100 KB of extra JS per template.

### 4.5 Template picker in the Studio
The mini-page cards (built last turn) stay, grouped into three tabs: Minimal, Designed and Animated. Pro cards carry a small "Pro" chip. Selecting any template restyles the live preview at once, Pro included.

---

## 4.6 Micro-interactions are the product (owner rule)
Every template and every Studio control must answer the finger or pointer:
- Press: 0.96 scale with a spring back, inside 120 ms.
- Hover: buttons lift 2 px, icons animate (lucide-animated), and underlines draw.
- Copy and share: the icon morphs into a check, plus haptics on Android (`navigator.vibrate(8)`).
- Reorder: the dragged row lifts and the others make room (dnd-kit + spring).
- The load entrance runs once, then everything rests. Under reduced motion every state is final and nothing moves.
Checked per template in the cook loop.

## 4.7 Mood: song and sound (Pro, nothing uploaded)
- **Theme song:** the owner pastes a Spotify, Apple Music, YouTube or SoundCloud link. The page shows a small "Now playing" chip with a turning record; a tap opens the official embed player in a sheet. No autoplay: browsers block sound before a tap, and it would push visitors away. Nothing is stored except the link.
- **Mood presets:** "calm", "hype", "late night" and so on suggest a template, a colour and a song *search* on Spotify or YouTube. We never pick copyrighted tracks ourselves.
- **Sound effects:** tiny UI sounds made in code (Web Audio): a soft tick on Split-flap, a pop on Stickers, a click on press. No files. Off until the visitor taps the speaker icon, then remembered.
- **Other ideas (owner to pick):**
  - a sky that follows the visitor's local time on Aurora;
  - a status line ("Now: in Goa till Sunday");
  - a custom cursor per template on desktop;
  - haptics on Android.

## 5. Paywall: preview free, publish paid

- **Preview:** anyone (even signed out) can apply any template in the Studio and see their own page in it.
- **Publish:** with a Pro template and a free plan, Publish opens a sheet showing *their page in that template*, what Pro adds, the price, "Publish with Pro" and "Keep a free template". It is never a dead end.
- **Server enforcement:** `/api/link-page` refuses a Pro template on a free plan. The earlier gate code was removed in round 2; bring it back.
- **What Pro adds:** all Pro templates; theme song and sound effects; badge off; custom colours and fonts; pop-ups (subscribe, contact); per-link stats for 365 days; QR without the badge; and later, more pages and a custom domain.
- **Free stays generous:** 6 templates, unlimited links (if approved), 28-day stats, the QR code and a share sheet. Free must beat Linktree free on looks, so the badge loop runs.
- **Price:** no price changes without the owner's yes. Default: fold into the existing plans. Pro ($39/yr, ₹1,499/yr, or monthly) unlocks Links Pro. Starter (one-time) removes the badge only. The other option is a Links-only plan (about ₹99/mo or $3/mo). See section 10.

### Churn
- If Pro ends: the page stays up in its Pro template for 7 days, with an email on day 0 and day 5. Then it switches to the closest free template (Aurora → Ink, Cover → Paper), and switching back on renewal is one click. Never take a page offline.
- The cancel flow already exists (`/api/billing/cancel-feedback`). Add a "pause" option, and a save offer only on the yearly plan.
- Retention hooks: a weekly "your page got N visits" email, and a monthly "new template drop" email.

---

## 6. Marketing pages and copy

- Copy pass on `/links` (copywriting + no-ai-slop): the hero says what it is, who it is for and one hard fact ("Free. Unlimited links. 12 templates.", only once those are true).
- **Pop-ups** (the popups skill), kept rare:
  - a slide-in on blog posts only: "Claim @yourname" after 50% scroll, once per visitor;
  - exit intent on `/links/templates/*` only: "Save this template to your page";
  - none on the home page and none on phones in the first 10 seconds.
- **OG images:** per profile (their page in their template, which exists at `og/l/[handle]` and moves to the new URL), per template, per profession and per vs page. Direction from godly/vibrant OG references, in the red Links brand.

---

## 7. SEO, AI search and programmatic pages

### 7.1 Site map under `/links` (all on dossier-cv.com)
| Path | Count | What makes it not thin |
|---|---|---|
| `/links` | 1 | Live phone hero, templates, plans, FAQ |
| `/links/templates` | 1 | Gallery filtered by tier, with a live preview |
| `/links/templates/[slug]` | 12 | Live demo of that template, who it fits, "Use this template" |
| `/links/for/[profession]` | 3 now, 20 target | A real filled example per profession (labelled as a sample), what links to add, a recommended template |
| `/links/vs/[rival]` | 3 now, 8 target | Dated price tables, "how to switch", import. Add: Stan, bio.link, lnk.bio, Taplink, Komi |
| `/links/bento-alternative` | 1 | Bento shut down on 13 Feb 2026: a grid template and an import path |
| `/links/import/linktree` | 1 | Paste a Linktree URL, get a Links page (a free tool, and the best switch hook) |
| `/links/qr-code` | 1 | Free QR code generator for any bio link (`qrcode` is installed) |
| Guides, on the existing `/blog` with a Links category | 12 to start | See 7.3 |

Note: template pages were deleted in round 2. The owner said not to re-add them without asking, so this is a question in section 10.

### 7.2 Keywords to check
Volumes conflict: "link in bio" shows 1,780/mo on Semrush and 90,500/mo on RankHero. Check everything in Semrush before writing.
Targets: link in bio, free link in bio, linktree alternative, free linktree alternative, bento alternative, bento.me alternative, link in bio templates, aesthetic link in bio, link in bio for [instagram, tiktok, linkedin, youtube], link in bio for [artists, musicians, photographers, designers, developers, job seekers, coaches, small business], linktree vs beacons, linktree import, link in bio QR code.

### 7.3 First 12 guides
1. What to put in your link in bio (with 10 real-pattern examples)
2. Best Linktree alternatives in 2027 (honest, dated, Links included and not always first)
3. Bento.me shut down: where to move your page
4. How to add a link to your Instagram bio (2027)
5. TikTok bio link: who can add one and how
6. LinkedIn featured links vs a link in bio
7. Link in bio for artists: what converts
8. Link in bio for job seekers: resume, portfolio and LinkedIn in one link (the Dossier crossover post)
9. Aesthetic link in bio ideas (each idea shows one of our templates)
10. Link in bio analytics: what the numbers mean
11. How to make a QR code for your link in bio
12. Linktree vs Beacons vs Links: prices compared (dated table)

### 7.4 Profiles in search
Profiles stay `noindex` by default. Add an opt-in, "Show my page in Google", for pages with a photo, a bio and 3+ links. Opted-in profiles go into the sitemap index.

### 7.5 AI search
- `llms.txt`: one Links section with plain facts (what it is, price, limits, templates, URL format).
- JSON-LD: `SoftwareApplication` with offers, `FAQPage`, and `ProfilePage` on profiles.
- Every comparison and price table carries an "updated" date.
- Get listed where AI answers pull from: AlternativeTo (as an alternative to Bento and Linktree), Product Hunt, SaaSHub, G2/Capterra free listings, and "best link in bio" listicles (outreach).
- Founder stays anonymous: posts only from the Links/Dossier pages.

### 7.6 Backlinks
- Every free page carries the "Made with Links" badge, which links back.
- The free tools (Linktree import, QR code) get linked from Reddit answers and tutorials.
- Directory submissions (`directory-submissions` skill).

### 7.7 Competitor profiles
Run `competitor-profiling` on Linktree, Beacons, Stan, Carrd, bio.link, lnk.bio, Taplink, Komi and Hoo.be. Output: one profile per rival in `docs/product/links/competitors/`. These feed the vs pages and the pricing decision.

---

## 8. Build order

S ≈ a day, M ≈ 2–4 days, L ≈ a week or more.

| # | Phase | What | Size |
|---|---|---|---|
| 1 | Fixes | Photo upload, one focus system, slider with the @name field | S–M |
| 2 | URL | `/@name` rewrite, 308 from `/l/`, cache + revalidate, link-cap decision | S |
| 3 | Templates | Template system v2, the 12 templates through the cook loop, grouped picker | L |
| 4 | Paywall | Preview/publish gate, upgrade sheet, server check, downgrade fallback, emails | M |
| 5 | SEO site | Template pages, Linktree import, QR tool, more vs and profession pages, schema, llms.txt, OG images | L |
| 6 | Content | Competitor profiles, 12 guides, directory listings, launch (Product Hunt, Bento-alternative timing) | M, then ongoing |

Measure from phase 5: pages published per week, `/links/*` impressions and clicks in GSC, badge-referred signups (`utm_source=linkinbio`), free → Pro upgrades from the publish sheet, and 30-day churn of Links Pro.

---

## 9. Not doing (and why)

- Selling, tips or paid bookings: payouts, tax and disputes. Link out to Razorpay, Gumroad or Cal.com instead.
- Instagram DM automation: needs Meta API approval, and it is not our audience.
- Thousands of thin `/templates/{niche}` pages like Linktree's: that works for them because of their domain authority, and it would hurt us.
- A new domain: the owner wants this domain only.
- Subdomains now: Netlify DNS + wildcard certificates. Revisit as a Pro perk.

---

## 10. Decisions for the owner (each has a default)

1. **URL:** `dossier-cv.com/@name` with `/l/name` redirecting? Default: yes.
2. **Links per page:** unlimited, with a 1,000 fair-use ceiling (needs a small database migration), or keep 100? Default: unlimited.
3. **Template set:** the 12 in section 4.3 (6 free, 6 Pro)? Default: yes, built in three batches of 4, with the owner reviewing each batch.
4. **Price for Pro templates:** fold into the existing Pro plan, or a separate Links plan (~₹99/mo or $3/mo)? Default: existing Pro. No price change without your yes.
5. **Bring back template pages** (`/links/templates/*`, deleted in round 2) for SEO? Default: yes.
6. **Free tools:** Linktree import and the QR code generator? Default: both.
7. **Opt-in profile indexing?** Default: yes, behind the quality rule in 7.4.
8. **Pop-ups:** only the two in section 6? Default: yes.
9. **Component code:** rebuild effects from Prestige UI, Aceternity (free tier) and React Bits in our own code, with no new packages? Default: yes.
10. **Reference links:** do you have more references for the templates? The plan uses the galleries in section 1 until you send them.

---

## Build status

**2026-12-18, uncommitted.** Owner approved sections 1–10 with two changes: no photo uploads, plus the song and sound idea (4.7). Micro-interactions are the key rule (4.6).

Built (phases 1 and 2):
- **Photo step:** visible photo finder (2.1). The hidden "?" pop-over is removed.
- **Focus:** one system. Text fields never draw their own outline inside `.lk`; the wrapper or the field draws one ring. In the Studio, no ring sits inside another ring.
- **Closing slider:** "@yourname" field, then "Slide to claim @name". The knob uncovers `dossier-cv.com/@name`, then the Studio opens with the name filled in.
- **URLs:** pages now live at `/@name` (a rewrite to `app/l/[handle]`). `/l/name` answers with a 308 to `/@name`. The canonical URL, the publish result and every piece of copy now say `/@`.
- **Unlimited links:** a 1,000 fair-use ceiling (`MAX_LINKS`). Copy now says "unlimited links". Migration `20261220120000_link_pages_unlimited.sql` raises the page size cap to 256 KB. **It must be run** before a page over 16 KB can save.

Next: template batch 1 (Paper, Ink, Field, Bento), the cook loop at 390, then owner review.

**Batch 1 (2026-12-18, uncommitted):**
- **Paper:** white page, big serif name ending in a red full stop. Rows fill with ink from the left on hover.
- **Ink:** black page, light, wide name centred like a title card. Ruled pills fill white from where the pointer enters (`--mx`/`--my`, set by LinkPageMotion).
- **Field:** one colour fills the page, a heavy condensed poster name, white pills that squash when pressed. Six colours (`FIELD_TINTS`): red, cobalt, forest, pink, sun, ink, shown as swatches in the Studio when Field is picked.
- **Bento:** a two-column grid of tiles. The featured link and an odd last tile run wide, and the icon tilts on hover.

Retired: atelier→Paper, noir→Ink, and cobalt, signal and jade→Field with a matching colour. `linkPage.check.ts` covers the mapping.

Looks now: Paper, Ink, Field, Blush, Bento, Badge, Carpet, Jaipur, Nova. The Pro gate is not in yet (phase 4).

**Batch 2 (2026-12-18, uncommitted):**
- **Cover (new):** the photo bleeds across a 4:5 cover with the name as masthead and the bio at the foot; the links are cover lines. A red bar grows on hover. With no photo, huge faint initials carry the cover. The photo settles in once (scale 1.12 to 1). Profile photos now load eagerly, because they are the largest thing on screen.
- **Aurora (was Nova; old id maps):** glass buttons with a pink glow that follows the pointer inside the button. The name glows red.
- **Badge:** a lanyard strap runs into the card, which swings once on its slot when the page opens.
- **Jaipur:** the frame around each button breathes out on hover and tightens on press.
- Carpet stays its own look rather than folding into Jaipur: merging it gains nothing for users.

**Batch 3 (2026-12-18, uncommitted):**
- **Split-flap (`flap`, style "board"):** dark tiles split across the middle, titles in signal yellow. The name, then each title, flips through letters into place, and the rows flip down. Hovering a row flips its title again. The letters are drawn from `data-scramble` as a CSS overlay, so React's text is never touched, and random letters keep the case of the real ones.
- **Stickers:** dotted board, links as five-colour stickers with a white die-cut edge and their own tilt. They drop in spinning and straighten under the pointer. With a mouse they can be dragged anywhere (GSAP Draggable on the list item, because Draggable writes `rotate:none` inline). A drag never opens the link. Nothing is saved.
- **Marquee (style "posters"):** pink ground, a poster name, the bio as a tilted red ticker. Links hang as tilted posters that swing to rest as they scroll in (`animation-timeline: view()`, skipped where unsupported).
- "flap" and "marquee" are live ids again; the old retired pages that used them now open in the new looks.
- All 13 looks are now built. Next: the Studio picker by tier with Pro chips, then the paywall.

**Paywall + sign-in return (2026-12-18, uncommitted):**
- **Tiers:** the picker is grouped Minimal, Designed and Animated (`LOOK_TIERS`). Six looks are free (Paper, Ink, Field, Blush, Bento, Badge). Seven are Pro (Cover, Jaipur, Carpet, Aurora, Split-flap, Stickers, Marquee) and carry a "Pro" chip. Every look still previews free.
- **Publish gate:** when someone on a free plan publishes in a Pro look, the Studio opens `ProSheet`. It shows their page in that look, what Pro adds and the Pro price, with "Get Links Pro" and "Publish in <free look> instead, free". The server refuses with `402 pro_required` as well. Draft saves (`published: false`) always go through.
- **Links Pro** = plan `pro`, or a Pro pass that ended less than 7 days ago (`linksPro`, `PRO_GRACE_DAYS`). Starter alone is not Pro.
- **Downgrade:** a page in a Pro look whose owner has lost Pro shows that look's free fallback (`PRO_LOOKS`, `publicLook`, applied in `loadLinkPage`, so the OG image matches). The saved look is kept, so it comes back when the owner renews. Pages are never taken offline.
- **Sign-in return:** signed out, "Publish with a free account" or "Log in" carries `next=/links/studio#lb-publish`. Signup, login, OAuth and email confirmation all honour it, and the cross-links between signup and login keep it. Both pages show a Links note.
- **Checkout return:** "Get Links Pro" goes to `/dashboard/billing?buy=pro_year&next=…`. Checkout opens there, and after a verified payment `BuyButton` goes back to the Studio's publish card (`then`).
- **Copy:** pricing cards, the /links plans, FAQ, the vs Linktree row, llms.txt and the meta descriptions now say six free looks and Pro looks with Pro.
- **Not built yet:** the day 0 and day 5 grace emails, the pause option in cancel, and Mood (song and sound).

**Phase 5, part 1: template pages (2026-12-18, uncommitted):**
- `/links/templates` is a gallery grouped Minimal, Designed and Animated. Each look shows as a live sample page, and the name link stretches over the whole card, because the demo holds its own `<a>` buttons.
- `/links/templates/<slug>` (13 pages): "<Look> link in bio template" with a live demo in the look's colours, "Use this template" (opens the Studio in that look), who it suits, how it moves, and more looks in the same tier. Pro pages say "try free, publishing needs Pro". Each page has its own OG image.
- Content lives in `TEMPLATES` (content.ts). Slugs: paper, ink, field, blush, bento, id-badge, cover, jaipur, carpet, aurora, split-flap, stickers, marquee.
- Linked from the header ("Templates" replaces "Features"), the footer, the /links looks tile, the sitemap and llms.txt.
- Still to do in phase 5: Linktree import, the QR code tool, more vs pages (Stan, bio.link, lnk.bio, Taplink, Komi), more profession pages, JSON-LD (SoftwareApplication, FAQPage, ProfilePage), and the profile opt-in for search.

**Phase 5, part 2: free tools (2026-12-18, uncommitted):**
- **`/links/import/linktree`:** paste a Linktree link or username. `/api/link-import?from=` fetches only `linktr.ee/<username>` (the username is validated, a redirect off linktr.ee is refused, 8 s timeout, 20 imports per IP per 10 minutes). It reads Linktree's `__NEXT_DATA__` into a draft: name, bio, avatar URL, public links and social icons. Headers, locked links, password pages and non-web links are dropped. The result shows as a live preview. "Open in the Studio" writes it into the Studio's draft (`dossier_tool_bio_page`) and warns when that would replace an existing draft. `importLinktree.check.ts` covers the parser.
- **Known limit:** the avatar keeps loading from Linktree's CDN, and the page says so. If Linktree changes its page format, the import returns "private or no links": check `parseLinktree` first.
- **`/links/qr-code`:** a QR code made in the browser with `qrcode`, in black, red or blue, with PNG (1200 px) and SVG downloads. The address goes straight into the code, so it never expires.
- Both pages are in the sitemap, the Links footer and llms.txt.
