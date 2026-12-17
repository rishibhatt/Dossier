# Dossier brand direction (approved and rolled out, 2026-12-18)

Status: waiting for approval. Working page: `/dev/redesign` (development only). `DESIGN.md` still describes the live site and is replaced once this is approved.

## The idea: the work brings the colour

Dossier's own interface is black, white and one grey. Every colour on a page comes from the look on stage. Tap a look and the whole page changes to match.

Why this one:
- It shows the product instead of describing it. A visitor changes a design before signing up.
- The looks are the strongest thing we own. The current home page shows them as small specimen cells.
- All four resume builders we studied use a sans-serif, one bright button colour and an anonymous document. None of them changes with the work.
- A future logo change costs nothing, because the interface carries no brand hue.

## Promise

**Turn your resume into a website.** Upload one PDF, see your own words in every look, share a link. All of it works on a phone, and the PDF resume is there too.

Say "works on your phone" only with the proof beside it. Enhancv already has a real touch editor, so the claim alone is not a difference. Our difference is restyling the real page with your own words in view, and getting a site and a PDF from the same details.

## Colour

| Token | Value | Use |
|---|---|---|
| ink | `#0b0b0c` | Text, main button on white, the one dark plan card |
| white | `#ffffff` | Page |
| soft | `#f3f3f4` | Quiet sections and cards |
| line | `#e3e3e6` | Slider tracks, dividers |
| ink-2 | `#5c5c62` | Secondary text |
| stage / on-stage | from the look | Hero, looks section, closing section |

House colours, taken from the looks (no orange): cobalt `#2148d9` (hero start), pink `#ffb7da` (button disc, closing section), sun `#ffd84a`, forest `#14432f`, mist `#c3cde0`. Footer is ink.

Rules: stage colour fills a whole section or nothing. No tints, gradients or coloured text on white. At most three stage sections per page. Dashboard and studio stay white; the customer's site supplies the colour.

## Type

Funnel Display (600) for headings, Funnel Sans for everything else. Both free on Google Fonts. The signature wordmark and layers mark stay as they are; on a stage the wordmark takes the stage's text colour.

| Role | Size | Tracking |
|---|---|---|
| Hero | 52 to 104px | -0.045em |
| Section heading | 38 to 76px | -0.04em |
| Card heading | 24px | -0.02em |
| Lead | 18 to 21px | 0 |
| Body | 17px | 0 |
| Small | 15px, never smaller | 0 |

Retired: Bricolage Grotesque, tiny mono labels, numbered folios, hairline grid, crop marks, violet, cream.

## Buttons and touch

- One pill shape. 60px tall for the main action, 44px for small ones. Nothing tappable is under 44px.
- One filled button per screen. Anything else is outlined or a text link.
- Press: shrinks to 95.5% in 80ms, springs back in 350ms. Choosing a look, a colour or Reset also gives an 8ms vibration on Android. iPhones have no web vibration, so there the press movement does the job.
- Button words say the result: "Upload my resume", "Use this look", "Build my resume", "Publish".
- On phones the main action stays in a bottom bar once the hero button has scrolled away.

## Motion

| Moment | What happens |
|---|---|
| Choosing a look | Colour floods from the tap, the new site wipes up inside the devices (0.7 to 0.9s) |
| Page load | Headline lines rise, devices slide in, once |
| Scrolling the hero | The phone drifts up slightly faster than the page |
| Scrolling the looks | The section takes the colour of the look in view |
| Buttons | Letters roll up one after another; the coloured disc floods the button; large buttons lean toward the pointer and spring back |
| Icons | `MotionIcon` parts move when the control around them is hovered, focused or pressed, or when scrolled into view |
| Nav | Full bar at the top, a floating pill after scrolling; one menu panel that resizes and slides between menus |
| The three steps | Full colour cards that stack while scrolling |
| FAQ | Soft cards; the open one takes its subject's colour |
| Everything else | Still |

Spring curve: `--site-spring` in `site.css` (a CSS `linear()` spring).

No fade-in on every section. Reduced motion shows the final state.

## Voice

Plain, short, a little dry. Say what happens and what it costs. No promises about getting hired, no invented customers or numbers, and samples are labelled. "Ten looks" style counts stay out of copy, since the number changes.

## Where the component libraries fit

Rebuilt on GSAP and CSS already in the project, so no new dependency:

| Piece | Taken from | Where |
|---|---|---|
| Animated icons | lucide-animated (MIT) | `src/components/marketing/MotionIcon.tsx` |
| Letter roll on buttons | Fancy Components "Letter Swap" | `BtnLabel` in `primitives.tsx` |
| Magnetic large buttons | DesignBookmark "Magnetic button" | `primitives.tsx` pointer listener |
| Shrinking nav | Aceternity "Resizable Navbar" | `SiteHeader.tsx`, `site.css` masthead |
| Stacking step cards | Fancy Components "Stacking Cards" | `MarketingPage.tsx` Steps |
| Accordion | transitions.dev "Accordion" | `Faq.tsx`, `::details-content` |

recordmee.com was offline and amicro.dev refused automated reads on 2026-12-18. None of these go inside portfolio templates, because users can download those as a ZIP.

## Pages

| Page | Today | Plan |
|---|---|---|
| Home | 10 sections, 11,300px, four actions in the hero | 7 parts, about 7,500px, one main action |
| Looks | Small text cells | Large live shots on their own colour, filter by mood |
| Gallery (`/portfolio-examples`) | Empty: "No sites here yet" | Sample sites, clearly labelled, until approved customer sites replace them |
| How it works, Features | Repeat the home page | Merge into home, redirect both. Check Search Console first |
| Pricing | Dense ruled table | Same three plans, one marked, comparison folded under |
| Blog | Text list | Large cover per post taken from a look, one upload prompt mid-article and at the end |
| Tools | Grid of links | One tool per screen, result first, then "turn this into a website" |
| Dashboard | Document-style rows | Your site as a large live shot: open, edit, copy link. Resumes and letters below. One next step at a time |
| Sign-in and first run | Form first | Upload first, see the result, sign in to save |
| Studio | 3-step size and corner choices, side tabs | Sliders with Reset per group, controls under the page on phones, picture crop and corners in one place, larger look thumbnails using your own words |
| Toasts, drawers, pop-ups | Mixed styles | One black pill toast with Undo, one bottom sheet, one exit offer at most once a week |

## Order of work

1. Tokens, buttons, header, footer, home, pricing.
2. Dashboard, sign-in, first run.
3. Studio and look picker.
4. Looks, gallery, blog, tools, remaining pages. Removals and redirects.

Each step is checked at 320, 390, 768, 1024 and 1440px before the next starts.

## Decided

- "Ask for a change" is removed from the studio, with its API route (2026-12-18).
- Any sale must be a real one with a real end date. No fake countdowns.
