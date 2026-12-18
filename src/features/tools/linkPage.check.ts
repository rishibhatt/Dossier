// Self-check for retired looks: run with `npx tsx src/features/tools/linkPage.check.ts`.
import assert from "node:assert/strict"
import { LOOK_TIERS, PRO_LOOKS, THEME_IDS, isProLook, linkPageBodySchema, publicLook, upgradeDraft } from "./linkPage"

const base = { name: "A", bio: "", photo: false, photoUrl: "", links: [] }
const parse = (theme: string, tint?: string) => linkPageBodySchema.parse({ page: { ...base, theme, ...(tint ? { tint } : {}) }, published: true }).page

assert.deepEqual([parse("cobalt").theme, parse("cobalt").tint], ["field", "cobalt"])
assert.deepEqual([parse("jade").theme, parse("jade").tint], ["field", "forest"])
assert.equal(parse("atelier").theme, "paper")
assert.equal(parse("noir").theme, "ink")
assert.equal(parse("ink").theme, "ink")
assert.equal(parse("bento").theme, "bento")
assert.equal(parse("nova").theme, "aurora")
assert.equal(parse("cover").theme, "cover")
assert.equal(parse("flap").theme, "flap")
assert.equal(parse("marquee").theme, "marquee")
assert.equal(parse("nope").theme, "paper")
assert.equal(parse("field", "pink").tint, "pink")
assert.equal(parse("field", "violet").tint, undefined)
assert.deepEqual([upgradeDraft({ ...base, theme: "signal" as never }).theme, upgradeDraft({ ...base, theme: "signal" as never }).tint], ["field", "red"])
console.log("linkPage looks: ok")

// Pro looks: every one has a free fallback, and visitors of a non-Pro owner see it.
assert.deepEqual(LOOK_TIERS.flatMap((t) => t.ids).sort(), [...THEME_IDS].sort())
for (const [id, fall] of Object.entries(PRO_LOOKS)) assert.ok(fall && !isProLook(fall.theme), id)
const cover = parse("cover")
assert.equal(publicLook(cover, false).theme, "paper")
assert.equal(publicLook(cover, true).theme, "cover")
assert.deepEqual([publicLook(parse("marquee"), false).theme, publicLook(parse("marquee"), false).tint], ["field", "pink"])
assert.equal(publicLook(parse("ink"), false).theme, "ink")
console.log("pro looks: ok")
