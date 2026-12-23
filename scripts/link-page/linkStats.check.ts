/**
 * Unit checks for link page stats: sources, the summary for each period, plan gating and the tip.
 * Run: npx jiti scripts/link-page/linkStats.check.ts
 */
import assert from "node:assert/strict"

import { dayBack, deviceOf, linkTip, sourceOf, summarize, type StatRow } from "../../src/features/links/stats"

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
assert.deepEqual(week.detail, { perLink: { a: 4, b: 1 }, sources: [{ id: "instagram", visits: 6, rate: 50 }, { id: "direct", visits: 4, rate: 25 }], countries: [{ code: "IN", visits: 6 }], phone: 60 })
assert.equal(summarize(rows, 7, false, now).detail, null)

const year = summarize(rows, 364, true, now)
assert.equal(year.bars.length, 52)
assert.deepEqual([year.visits, year.clicks, year.before], [119, 7, null])
assert.equal(year.bars.reduce((n, b) => n + b.visits, 0), year.visits)

// Rows written before sources were counted: visits show, the rate stays unknown instead of 0%.
assert.equal(summarize([row(0, "", 3), row(0, "a", 1)], 28, true, now).rate, null)

assert.equal(linkTip(["a", "b"], { a: 2 }), null)
assert.deepEqual(linkTip(["a", "b"], { a: 2, b: 9 }), { kind: "move-up", id: "b" })
assert.deepEqual(linkTip(["a", "b"], { a: 12 }), { kind: "unused", id: "b" })

console.log("link stats: ok")
