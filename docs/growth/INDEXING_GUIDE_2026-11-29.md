# Getting pages indexed: Google, Bing and AI search (2026-11-29)

## What the GSC "Why pages aren't indexed" report means for this site

| GSC row | Pages | What it is | Action |
|---|---|---|---|
| Discovered - currently not indexed | 19 | Real pages (pricing, features, tools, resume-keywords, some blog posts). Google knows the URL and has not crawled it yet. New domain, low authority. | The main problem. Steps 1-5 below. |
| Crawled - currently not indexed | 7 | `/og/...` share-card images and one font file. They are not pages. | None. Normal. Do not block `/og/` in robots.txt: LinkedIn and X need it for link previews. |
| Redirect error | 3 | `http://` versions of 3 URLs, last crawled 1 Nov. Checked 29 Nov: each now redirects once (301) to `https://` and returns 200. | Click **Validate fix**. |
| Page with redirect | 3 | `http://` or `www.` versions that redirect to the main URL. | None. Correct behaviour. Validation "failed" only because they still redirect, which is intended. |
| Excluded by 'noindex' | 7 | Pages that are private on purpose (login, dashboard, portfolios whose owners did not choose "Show in Google"). | None, unless a URL in the list should be public. Open the row and check. |
| Alternate page with proper canonical | 1 | A duplicate that points to its main URL (often `/p/<slug>` vs `/u/<name>`). | None. |

## Step by step after every deploy that adds or changes pages

### 1. Deploy and check the pages are live
Open each new URL in a private window. Check it loads, and that the sitemap lists it: `https://dossier-cv.com/sitemap.xml`.

### 2. Resubmit the sitemap in Google Search Console
GSC → Indexing → **Sitemaps** → enter `sitemap.xml` → **Submit**.
This tells Google the sitemap changed. The sitemap now carries `lastmod` 2026-11-29 for updated pages.

### 3. Request indexing for the most important URLs
GSC → paste the URL in the top search bar (**URL inspection**) → **Request indexing**.
Google allows roughly 10 to 12 requests a day per property. Spend them in this order:
1. The 8 new posts (list below).
2. `/pricing`, `/features`, `/tools`, `/portfolio-examples`.
3. The rest of the "Discovered - currently not indexed" list, a few a day.

Requesting the same URL again does nothing. Request once, then wait 1 to 2 weeks.

### 4. Validate the fixed rows
GSC → Pages → click **Redirect error** → **Validate fix**. Validation takes up to about 2 weeks.

### 5. Ping Bing and other IndexNow engines
Run from the repo after the deploy is live:

```bash
npm run indexnow
```

It sends every sitemap URL to IndexNow (Bing, Yandex, Seznam, Naver). The key file is already live at `/faf64ad717e6887e5fc3fcb5facfdea9.txt`.
Bing's index feeds ChatGPT search and Microsoft Copilot, so this is the fastest route into AI answers.

### 6. Bing Webmaster Tools (once)
1. Go to bing.com/webmasters, sign in, **Import from Google Search Console** (copies the site and sitemap).
2. Sitemaps → confirm `https://dossier-cv.com/sitemap.xml` is listed.
3. URL Submission → paste the 8 new post URLs. Bing allows many more per day than Google.

## AI search (ChatGPT, Perplexity, Claude, Gemini, Copilot)

There is no "submit" button for AI search. These engines read from web indexes and their own crawlers.

| Engine | Where it gets pages | What to do |
|---|---|---|
| ChatGPT search | Bing index + OAI-SearchBot | Steps 5 and 6. robots.txt already allows all bots. |
| Microsoft Copilot | Bing index | Steps 5 and 6. |
| Perplexity | Own crawler (PerplexityBot) + web search | Allowed in robots.txt. Gets faster with links from Reddit and other pages it already reads. |
| Google AI Overviews / Gemini | Google index | Steps 2 and 3. A page must be indexed before it can be cited. |
| Claude | Web search tools + Claude-SearchBot | Allowed in robots.txt. |

Already in place: robots.txt allows every crawler; `/llms.txt` lists the main pages (now including portfolio examples); each new post opens each section with a direct answer and has FAQ schema.

What moves AI citations most for a new site:
1. **Get indexed in Bing** (steps 5, 6). This is the biggest lever.
2. **Mentions on pages AI engines already trust:** answer real questions on Reddit (r/resumes, r/developersIndia, r/careerguidance) and Quora with a link only where it helps, and list the site in the directories from `DAILY_LOOP_2026-11-05.md`.
3. **Check it worked:** once a month ask ChatGPT, Perplexity and Gemini "how do I turn my resume into a portfolio website" and "free portfolio website from resume". Note whether Dossier is named or cited.

## Why "Discovered - not indexed" happens, and the real fix

Google found the URLs but decided they were not yet worth a crawl. On a domain about 2 months old with almost no links from other sites, that is normal. Request indexing speeds up single pages. The lasting fix is:
- **Internal links** to the pages that wait. The footer and template/example pages now link the gallery and builder; the new posts link each other, the gallery and the resume examples.
- **Links from other sites** (directories, Reddit answers, Product Hunt when ready). Without these, Google crawls slowly whatever we do in the code.

## New URLs from 2026-11-29 (submit these)

```
https://dossier-cv.com/blog/what-to-put-on-a-portfolio-website
https://dossier-cv.com/blog/product-manager-portfolio-website
https://dossier-cv.com/blog/marketing-portfolio-website
https://dossier-cv.com/blog/teacher-portfolio-website
https://dossier-cv.com/blog/architecture-portfolio-website
https://dossier-cv.com/blog/chartered-accountant-portfolio-website
https://dossier-cv.com/blog/personal-website-vs-linkedin
https://dossier-cv.com/blog/how-to-send-portfolio-to-recruiter
```

Changed and worth a re-request: `/portfolio-examples`, `/pricing`, `/features`, `/tools`, `/blog`, `/looks`.

## Check again on 2026-12-13
- GSC Pages: "Discovered - not indexed" count should fall; the 8 new posts should show as indexed or at least crawled.
- Redirect error validation: passed.
- Bing Webmaster Tools: indexed page count.
