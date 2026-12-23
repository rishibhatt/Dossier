/** Which version the Studio opens, and which links keep their click count. Run: npx jiti scripts/link-page/draft.check.ts */
import assert from "node:assert/strict"

import { statsCsv } from "../../src/features/links/stats"
import { pickDraft, samePage } from "../../src/features/links/draft"
import { blankPage, freshIds, linkPageBodySchema, pagePath, toPageSlug, type LinkPage } from "../../src/features/tools/linkPage"

const page = (name: string, ...urls: string[]): LinkPage => ({ ...blankPage(), name, links: urls.map((url, i) => ({ id: `l${i}`, title: "", url, on: true })) }) as LinkPage
const v1 = page("Ana", "https://a.com")
const v2 = page("Ana", "https://a.com", "https://b.com")
const edited = page("Ana B", "https://a.com")
const base = { user: "u1", at: "t1", page: v1 }
const pick = (o: Partial<Parameters<typeof pickDraft>[0]>) => pickDraft({ draft: v1, base, saved: v1, at: "t1", user: "u1", ...o })

assert.equal(pick({ draft: null, base: null }), "saved", "a new device opens the saved page")
assert.equal(pick({ draft: blankPage(), base: null }), "saved", "a blank draft never hides the saved page")
assert.equal(pick({ saved: null, base: null, at: null }), "draft", "first page made signed out")
assert.equal(pick({ draft: edited }), "draft", "edits on the current version")
assert.equal(pick({ saved: v2, at: "t2" }), "saved", "newer version elsewhere, nothing edited here")
assert.equal(pick({ draft: edited, saved: v2, at: "t2" }), "ask", "both changed")
assert.equal(pick({ draft: edited, base: null }), "ask", "a draft from before versions were kept")
assert.equal(pick({ user: "u2", saved: v2 }), "other", "another account in the same browser")
assert.equal(pick({ user: "u2", saved: null, at: null }), "other", "their untouched page is not offered to a new account")
assert.equal(pick({ user: "u2", saved: null, at: null, draft: edited }), "draft", "made signed out by the new person")
const { bio, ...rest } = v1
assert.ok(samePage(v1, { ...rest, bio } as LinkPage), "field order does not matter: Postgres reorders jsonb")

let n = 0
const ids = (p: LinkPage, saved: LinkPage | null) => freshIds(p, saved, () => `new${n++}`).links.map((l) => l.id)
assert.deepEqual(ids(v2, v1), ["l0", "l1"], "kept")
assert.deepEqual(ids(page("Ana", "https://c.com"), v1), ["new0"], "new destination, new count")
assert.deepEqual(ids(page("Ana", "https://a.com/?utm_source=x"), v1), ["l0"], "a campaign tag is the same link")
assert.deepEqual(ids({ ...v2, links: v2.links.map((l) => ({ ...l, id: "l0" })) }, v1), ["l0", "new1"], "two links never share an id")

assert.equal(toPageSlug("Wedding Photos!"), "wedding-photos")
assert.equal(pagePath("ana", "shop"), "/@ana/shop")
assert.equal(linkPageBodySchema.safeParse({ page: v1, published: true, slug: "../x" }).success, false)

const bad = { ...v1, links: [{ ...v1.links[0]!, title: '=HYPERLINK("x")' }] } as LinkPage
const csv = statsCsv([{ day: "2026-12-01", link_id: "l0", hits: 3 }, { day: "2026-12-01", link_id: "gone", hits: 1 }, { day: "2026-12-01", link_id: "geo:IN", hits: 2 }], bad)
assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`), "formulas are made harmless")
assert.ok(csv.includes('"Link you removed"') && csv.includes('"India"'))
console.log("draft.check: ok")
