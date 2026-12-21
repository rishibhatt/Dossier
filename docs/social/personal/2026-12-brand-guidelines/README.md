# Brand guideline posts, December 2026 (personal profile)

These post from **your own** LinkedIn and X, as the design engineer who built the Dossier and Links identities. They don't go on the Dossier page. Company posts live in `../../dossier-page/`.

Voice: you show the decisions and leave the judging to the reader. No "excited to share", no "I'm proud", no hiring pitch. Every image labels its people as samples.

Rebuild after any change: `node docs/social/personal/2026-12-brand-guidelines/build.mjs` from the repo root (Google Chrome + internet for fonts).

## Files

| # | Post | X (`out/x/`) | LinkedIn (`out/linkedin/`) |
|---|---|---|---|
| 1 | Dossier brand guidelines | `01-dossier-guidelines.png` (6-panel grid) | `01-dossier-guidelines.pdf` (6 slides, document post) |
| 2 | Dossier in use | `02-dossier-in-use.png` (4-panel grid) | `02-dossier-in-use.pdf` |
| 3 | Links brand guidelines | `03-links-guidelines.png` | `03-links-guidelines.pdf` |
| 4 | Links in use | `04-links-in-use.png` | `04-links-in-use.pdf` |
| 5 | Two marks, one rule | `05-two-marks-one-rule.png` | `05-two-marks-one-rule.png` |

The `*-cover.png` files in `out/linkedin/` are first slides, in case you'd rather post one image than a PDF.

## Order and timing

One post every 2 to 3 days. Tue to Thu, 9 to 10am IST on LinkedIn. X a few hours later in the evening IST, when US mornings start.

1. Post 1 (Dossier guidelines)
2. Post 3 (Links guidelines). The contrast between the two is the story.
3. Post 5 (two marks, one rule). The developer angle, and probably the best one on X.
4. Post 2 (Dossier in use)
5. Post 4 (Links in use)

On LinkedIn, put any link in the first comment. On X, put it in a reply. Stay in the replies for the first hour on both: the comment back-and-forth matters more than the post itself.

---

## Post 1: Dossier brand guidelines

**LinkedIn** (document: `01-dossier-guidelines.pdf`, title it "Dossier, brand guidelines v1.0")

> For the last few weeks I've been designing the identity for Dossier, a product I'm building that turns a resume into a portfolio website.
>
> The constraint that shaped everything: the product shows other people's work, in looks that are loud, bright and very different from each other. So the interface had to step back. It ended up as ink, white and one grey, and every colour on the site comes from the portfolios themselves.
>
> The mark is three lanes bent into a D, a stack of pages read as one letter. I drew it at 16px first. If it held up in a browser tab, it would hold up at hero size, and that settled the stroke weight before anything else did.
>
> Six pages from the guidelines below. Coming from front end, the part I enjoyed most was writing the press animation down as numbers instead of "make it feel nice".
>
> #branding #designsystems #frontend #designengineering

**X** (image: `01-dossier-guidelines.png`)

> Brand guidelines for Dossier, a resume-to-portfolio product I'm building.
>
> The interface is black and white on purpose: the portfolios bring the colour.

Reply to yourself:

> The mark was drawn at 16px first. Three lanes that still read as three in a browser tab, then scaled up. Press animation is 95.5% in 80ms, spring back in 350ms.

---

## Post 2: Dossier in use

**LinkedIn** (document: `02-dossier-in-use.pdf`)

> Guidelines only matter once they meet real screens, so here's the Dossier identity in use: the marketing hero, the badge on every free portfolio, the card people see when the link is shared, a lifecycle email, and the icon at every size from 180px down to a tab.
>
> Everything here is drawn from one array of three SVG paths. Change it once and the logo, favicons, share images, emails and portfolio badge all follow. That was the main reason I built the brand in code rather than in a design file first.
>
> The people in the mockups are Dossier's sample people.
>
> #productdesign #branding #frontend

**X** (image: `02-dossier-in-use.png`)

> Dossier's identity on real surfaces: site, portfolio badge, share card, email, favicons.
>
> One array of three SVG paths drives all of it.

---

## Post 3: Links brand guidelines

**LinkedIn** (document: `03-links-guidelines.pdf`)

> Second identity this month: Links, the link-in-bio product that lives inside Dossier.
>
> The brief I gave myself was harder than the first. It needed its own face for creators and small businesses, and it still had to feel like family when it sits in Dossier's footer. So it went the opposite way on colour: one confident red on whole grounds, a warm ink beside it, Fraunces for the word and Bricolage squeezed to 86% width for anything loud.
>
> The family part is in the mark. Same 32 unit grid, same 4.2 stroke as the Dossier D, with the lanes turned ninety degrees into an l.
>
> Two earlier versions were thrown out before this one, including a wavy underlined logotype that looked clever and read badly at small sizes.
>
> #branding #visualidentity #designengineering

**X** (image: `03-links-guidelines.png`)

> Brand guidelines for Links, a link-in-bio product inside Dossier.
>
> Opposite of the parent on colour, same grid and stroke on the mark.

---

## Post 4: Links in use

**LinkedIn** (document: `04-links-in-use.pdf`)

> Links in use. I mocked it for three kinds of people who don't look alike: an illustrator, a musician and a home cook. Then I took it off the screen, onto a café table card and a business card, because a link-in-bio address gets said out loud and printed more than you'd think.
>
> That's also why the URL ended up as dossier-cv.com/@name. People already say their handle with an @.
>
> All the people and the café are samples, and the code on the table card is decorative.
>
> #productdesign #creatoreconomy #branding

**X** (image: `04-links-in-use.png`)

> Links in use: three creators, a bio, a café table card, a business card.
>
> The /@name URL came from how people already say their handle out loud.

---

## Post 5: Two marks, one rule

**LinkedIn** (image: `05-two-marks-one-rule.png`)

> Both logos for Dossier and Links are three SVG paths each, on the same 32 unit grid, with the same 4.2 round stroke.
>
> The D runs right and bends back. The l runs down and turns right. Same rule, rotated. Because they're plain path strings in the codebase, the site, favicons, emails and share cards all draw them from one source, and the two products never drift apart.
>
> I'm a front end developer by trade and only recently started doing brand work seriously. This is the habit I brought over: if a decision can live in code, put it there.
>
> #designengineering #svg #frontend #branding

**X** (image: `05-two-marks-one-rule.png`)

> Two logos, six SVG paths, one grid.
>
> Dossier's D runs right and bends back. Links' l runs down and turns right. Same 4.2 stroke, so they sit in one footer without either looking borrowed.

---

## Replies you'll probably need

- "What tool did you design it in?" The marks were drawn in code: SVG paths on a 32 unit grid, then checked at 16px in a real browser tab. The boards are HTML rendered with headless Chrome.
- "Can I see it live?" Drop the link in a reply: https://dossier-cv.com/?utm_source=x&utm_medium=social&utm_campaign=personal-brand (swap `x` for `linkedin`).
- "Do you take freelance work?" Answer it if you want to. It isn't in any post on purpose.
