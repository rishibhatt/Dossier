/**
 * Unit checks for link page stats: sources, the summary for each period, plan gating and the tip.
 * Run: npx jiti scripts/link-page/linkStats.check.ts
 */
import assert from "node:assert/strict"

import { feedbackSchema, showable } from "../../src/features/feedback/feedback"
import { busiest, dayBack, deviceOf, linkTip, openedKey, sourceOf, story, summarize, weekLine, type StatRow } from "../../src/features/links/stats"
import { firstName } from "../../src/lib/firstName"

const IG = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0"
assert.equal(sourceOf("", IG), "instagram")
assert.equal(sourceOf("https://l.instagram.com/?u=x", "Safari"), "instagram")
assert.equal(sourceOf("https://t.co/abc", "Safari"), "x")
assert.equal(sourceOf("android-app://com.linkedin.android/", "Chrome"), "linkedin")
assert.equal(sourceOf("https://mail.google.com/", "Chrome"), "email")
assert.equal(sourceOf("https://www.google.co.in/", "Chrome"), "search")
assert.equal(sourceOf("https://someone.blog/post", "Chrome"), "web")
assert.equal(sourceOf("", "Chrome"), "direct")
assert.equal(sourceOf("not a url", "Chrome"), "direct")
assert.equal(deviceOf(IG), "phone")
assert.equal(deviceOf("Mozilla/5.0 (Macintosh)"), "desktop")

const now = Date.parse("2026-12-23T10:00:00Z")
const row = (back: number, link_id: string, hits: number): StatRow => ({ day: dayBack(back, now), link_id, hits })
const rows = [
  row(0, "", 6), row(0, "src:instagram", 6), row(0, "act:instagram", 3), row(0, "dev:phone", 6), row(0, "geo:IN", 6), row(0, "a", 4), row(0, "b", 1),
  row(6, "", 4), row(6, "src:direct", 4), row(6, "act:direct", 1), row(6, "dev:desktop", 4),
  row(7, "", 5), // the first day of the period before
  row(13, "", 5),
  row(14, "", 99), // too old for a 7 day comparison
  row(363, "a", 2),
  row(364, "a", 50), // outside the year
]
const week = summarize(rows, 7, true, now)
assert.deepEqual([week.visits, week.clicks, week.before, week.rate], [10, 5, 10, 40])
assert.deepEqual(week.bars.map((b) => b.visits), [4, 0, 0, 0, 0, 0, 6])
assert.deepEqual(week.detail, { perLink: { a: 4, b: 1 }, sources: [{ id: "instagram", visits: 6, rate: 50 }, { id: "direct", visits: 4, rate: 25 }], countries: [{ code: "IN", visits: 6 }], phone: 60, hours: Array(24).fill(0) })
assert.deepEqual(summarize(rows, 7, false, now).top, { link: "a", source: "instagram", country: "IN" })
assert.equal(summarize(rows, 7, false, now).detail, null)
// Free gets the first rows with their true counts and how many more there are, never the names behind them.
const free = summarize([...rows, row(0, "c", 1), row(0, "geo:US", 2), row(0, "geo:DE", 1), row(0, "geo:FR", 1)], 7, false, now)
assert.deepEqual(free.peek, {
  links: { rows: [{ id: "a", hits: 4 }, { id: "b", hits: 1 }], more: 1 },
  sources: { rows: [{ id: "instagram", hits: 6 }], more: 1 },
  countries: { rows: [{ id: "IN", hits: 6 }, { id: "US", hits: 2 }], more: 2 },
})
assert(!/DE|FR|direct/.test(JSON.stringify(free)))
assert.equal(week.peek, null)
assert.deepEqual(summarize([], 7, false, now).peek!.links, { rows: [], more: 0 })

const year = summarize(rows, 364, true, now)
assert.equal(year.bars.length, 52)
assert.deepEqual([year.visits, year.clicks, year.before], [119, 7, null])
assert.equal(year.bars.reduce((n, b) => n + b.visits, 0), year.visits)

// Rows written before sources were counted: visits show, the rate stays unknown instead of 0%.
assert.equal(summarize([row(0, "", 3), row(0, "a", 1)], 28, true, now).rate, null)

assert.equal(linkTip(["a", "b"], { a: 2 }), null)
assert.deepEqual(linkTip(["a", "b"], { a: 2, b: 9 }), { kind: "move-up", id: "b" })
assert.deepEqual(linkTip(["a", "b"], { a: 12 }), { kind: "unused", id: "b" })

// 13:00 to 15:59 UTC is 7 pm to 10 pm in India (+5:30 rounds to 6 hours); too few visits say nothing.
const hrs = Array(24).fill(0)
hrs[13] = 9; hrs[14] = 9; hrs[15] = 9; hrs[2] = 1
const peak = busiest(hrs, 330)!
assert.deepEqual([peak.from, peak.to, peak.local[19]], [19, 22, 9])
assert.deepEqual([busiest(hrs, -480)!.from, busiest(Array(24).fill(0), 0)], [5, null])

const site = JSON.stringify({ links: ["linkedin.com/in/sam", "https://www.Work.example/case", "https://files.example/cv.pdf"] })
assert.equal(openedKey("mailto:a@b.co", site), "email")
assert.equal(openedKey("tel:+911", site), "phone")
assert.equal(openedKey("https://www.linkedin.com/in/sam", site), "linkedin")
assert.equal(openedKey("https://www.work.example/case", site), "work.example")
assert.equal(openedKey("https://files.example/cv.pdf", site), "pdf")
assert.equal(openedKey("https://evil.example/", site), null)
assert.equal(openedKey("javascript:alert(1)", site), null)

// The same numbers in words. Small counts, unknown rates and plans without days leave their sentence out.
const say = (rows: Parameters<typeof summarize>[0], over: Partial<Parameters<typeof story>[1]> = {}) => story(summarize(rows, 7, false, now), { first: "Sam", what: "site", nameOf: (k) => k, daily: true, ...over })
assert.deepEqual(say([]), [])
assert.deepEqual(say([row(0, "", 1)], { first: "" }), ["Your site was opened once in the last 7 days."])
assert.deepEqual(say([row(1, "", 20), row(8, "", 12), row(1, "src:instagram", 20), row(1, "act:instagram", 6), row(1, "geo:IN", 20), row(1, "email", 6)]), [
  "Sam, your site was opened 20 times in the last 7 days, up from 12 in the 7 days before.",
  "Instagram is your top source and India your top country.",
  "About 3 in 10 visitors open a link, most often email.",
  `Your best day was ${new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" }).format(now - 864e5)}, with 20 visits.`,
])
assert.equal(say([row(1, "", 20)], { daily: false }).length, 1)
assert.match(say([row(1, "", 250), row(8, "", 249)])[0]!, /about the same as the 7 days before/)
assert.match(say([row(1, "", 3), row(8, "", 2)])[0]!, /up from 2 in/)
assert.equal(weekLine("Sam", null, null), null)
assert.equal(weekLine("Sam", 1, 9), "Sam, your site was opened once in the last 7 days, and your link page 9 times.")
assert.equal(weekLine("", 0, 4), "Your link page was opened 4 times in the last 7 days.")
assert.match(weekLine("Sam", 0, null)!, /^Sam, your site had no visits/)
assert.deepEqual(["DR. SAM OKAFOR", "sam", "McKay Lee", "sam@x.co", "", null].map(firstName), ["Sam", "Sam", "McKay", "", "", ""])

// Nothing is shown in public without a yes, a name and words.
const yes = { rating: 4, words: "It helped.", name: "Sam", role: "", canShow: true }
assert(showable(yes) && !showable({ ...yes, canShow: false }) && !showable({ ...yes, name: "" }) && !showable({ ...yes, words: "" }))
assert(!feedbackSchema.safeParse({ rating: 5 }).success && feedbackSchema.parse({ rating: 1 }).canShow === false)

console.log("link stats: ok")
