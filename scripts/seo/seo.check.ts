/**
 * Checks for the meta description clamp (no test runner in the repo; plain asserts).
 * Run: JITI_ALIAS="{\"@/\":\"$PWD/src/\"}" npx jiti scripts/seo/seo.check.ts
 */
import assert from "node:assert/strict"

import { clampDescription as clamp } from "../../src/config/seo"

assert.equal(clamp("Short."), "Short.")
const a = `${"A".repeat(100)}.`
assert.equal(clamp(`${a} ${"B".repeat(80)}.`), a)
const words = "word ".repeat(50).trim()
const cut = clamp(words)
assert.ok(cut.length <= 160 && cut.endsWith("…") && / word…$/.test(cut), cut)
// A dot inside a word is not a sentence end: nothing between kept sentences is dropped.
const dotted = `${"A".repeat(60)}. Tested with Node.js and Typst today. ${"C".repeat(120)}.`
assert.equal(clamp(dotted), `${"A".repeat(60)}. Tested with Node.js and Typst today.`)
console.log("seo checks passed")
