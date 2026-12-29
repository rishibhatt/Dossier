# Stats and next-step plan, 2026-12-29

Two goals: make visit stats a reason to choose Dossier, and carry people from one finished thing to the next so more of them reach a paid plan. Phase 1 is built and not deployed. Prices are unchanged.

## 1. Where Linktree and others leave room

| | Linktree | Beacons | Bitly | Dossier, now |
|---|---|---|---|---|
| Your own visits | Counted | Counted | Not checked | Left out |
| How fresh | Up to 30 min | Up to 30 min | Not checked | On reload |
| Country | Pro and up | Not stated | Paid, city on Premium | First two free, full list on Starter |
| Which app sent them | Pro and up | Yes | Paid | First two free, full list with a click rate each on Starter |
| Click rate | Clicks ÷ views, can pass 100% | Views that led to a click | n/a | Visitors who opened a link, never over 100% |
| Compared with the period before | Not offered for views | Not seen | Not checked | Free |
| Busiest hours | Not for links | Not seen | Not checked | Starter, in the reader's own time |
| What to change | Not seen | One tip | Not seen | Starter: which link to move up, which to fix |
| Resume, letter and site in the same place | No | No | No | Yes |

Read from their public pages on 2026-12-29. Lnk.bio, Bio.link and Taplink could not be read.

**What we say:** "Stats you can believe, in one sentence." Rivals sell more numbers. We leave out the visits that aren't real and put the answer first.

## 2. Stats: what each person sees

1. One line on top: the app that brings most visitors, the top country, the link people open most.
2. Three numbers: visits (against the period before), clicks, click rate.
3. The lists: each link, each country, each source with its click rate, phone or computer, busiest hours.
4. A year as CSV.

| | Free | Starter | Pro |
|---|---|---|---|
| Headline, three numbers, 7 and 28 days | Yes | Yes | Yes |
| Full lists, hours, a year, CSV | First one or two rows of each list | Yes | Yes |
| Day-by-day chart | Link page | Link page | Link page and site |

### Counting rules
- A visit counts once per browser in 24 hours. A click counts once per link per hour.
- The owner's visits, bots and scripts are left out.
- The country comes from the host's address lookup. The address is not stored. VPN visitors show where the VPN is.
- Each list says how many visits it is known for, so old visits are never guessed.

### People who already published
Pages are drawn by our app, so they start counting on deploy with no republish. Earlier visits stay, without country, source or hour. Sites had no click counts before, so clicks start at zero. Sites downloaded as a ZIP and hosted elsewhere are not counted.

## 3. Next step: after every finished thing

A large window opens right after the win, with the four pieces ticked off and one suggestion. After a site is published it sits inside the existing "Your site is live" window, so there is never a second one on top.

| Just finished | First offer | Then |
|---|---|---|
| Resume downloaded | Turn it into a website | Cover letter, link page |
| Letter downloaded | Resume, if none | Website, link page |
| Site published | Add it to the link page, if there is one | Link page, resume, letter |
| Link page published | Put the link on the resume | Resume, website, letter |
| All four made, free plan | Starter | |

Rules: only after a win, never on arrival. Once a week per moment; other times a small "What next?" in the message. Closes with Escape, the X, "Not now" or a tap outside. Nothing is published for them. Added links can be undone.

Work carries over: the resume fills the site and the letter; its links, headline and the live site fill a first link page.

## 4. Measure

Events in GA4: `next_step_shown` and `next_step_click`, both with `moment` and `step`.

- Share of windows clicked, per moment. Under 5% after 200 views: change the offer for that moment.
- People with two or more pieces, before and after. This is the number that should lead to paid plans.
- Starter purchases that started from the stats panel or the all-four window.

## 5. Phases

1. **Built:** everything above, plus the two admin fixes.
2. **After two weeks of real numbers:** a weekly email with the same headline sentence; adjust the offers that nobody clicks.
3. **Only if people ask:** cities, returning visitors, a shareable stats card for people pitching to brands.

Left out on purpose: live visitor counters, heat maps, a report builder. They add screens without changing what someone does next.

## 6. Deploy

1. Check that migration `20261224120000` has run on Supabase. Then run `20261229120000_feedback.sql`: until it has run, nobody is asked for feedback.
2. Deploy.
3. Open a published link page from a phone where you are not signed in. Tap a link, then reload the dashboard: one visit, one click, the right country.
4. Do the same for a site.
5. If the country is missing, the host is not passing it. Everything else still counts. Don't advertise countries until step 3 passes.

## 7. Owner decisions

1. **Decided 2026-12-29:** full lists stay behind Starter, with a teaser. Free shows the first one or two true rows of each list (countries, sources, links), locked rows for the rest and one button, "See all N". The hidden names never leave the server; only their count does. Same for link pages and sites. Click event: `stats_peek_clicked`.
2. Weekly stats email in phase 2: yes or no.

## 8. The person behind it, and what people say

**One ask at a time, and only after something went well.**

| When | What they see | How often |
|---|---|---|
| First publish window closes | A corner note from Rishieee with LinkedIn and X | Once per browser |
| A dashboard visit at least a day after that note | "Sam, how is Dossier working for you?" with four answers | Until answered; 90 days after "Not now" |
| After an answer | One question that fits it, and an unticked box to allow the home page | With the answer |

People who published before this existed get the note on their next dashboard visit. People who only made a resume or letter get the question alone, once it is a day old.

**From answer to home page:** everything lands in /admin/feedback. Only words with a name and a ticked box offer "Put on home page", and the database refuses the rest. The home page section does not exist until the first one is approved.

**Use as product feedback:** read "Not for me" and "It's okay" first. They are asked what put them off or what is missing. Same complaint from three people: fix it before adding anything.

**Personal sentences:** the dashboard opens with the last seven days, and each stats panel starts with a short paragraph, both using the person's name and only counted numbers. Tiles, charts and CSV are unchanged.

**Events:** `maker_note_shown`, `maker_note_clicked` (`to`), `maker_note_closed`, `feedback_shown`, `feedback_rated` (`rating`), `feedback_sent` (`can_show`), `feedback_dismissed`.
