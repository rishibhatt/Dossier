/** Which step comes next. Run: npx jiti scripts/next-step/steps.check.ts */
import assert from "node:assert/strict"

import { stepsAfter, withDone, type Kit } from "../../src/features/next-step/steps"

const none: Kit = { plan: "free", resume: null, letter: false, site: null, links: null }
const all: Kit = { plan: "free", resume: "r1", letter: true, site: "/u/a", links: "/@a" }

assert.deepEqual(stepsAfter("resume", withDone("resume", none)), ["site", "letter", "links"])
assert.deepEqual(stepsAfter("letter", withDone("letter", none)), ["resume", "site", "links"])
assert.deepEqual(stepsAfter("site", withDone("site", none)), ["links", "resume", "letter"])
assert.deepEqual(stepsAfter("links", withDone("links", none)), ["resume", "site", "letter"])
// Nothing finished is ever suggested again, and nothing is left for a resume once all four are made.
assert.deepEqual(stepsAfter("resume", all), [])
assert.deepEqual(stepsAfter("letter", all), [])
// With both ends made, the step is to connect them.
assert.deepEqual(stepsAfter("links", all), ["links-on-resume"])
assert.deepEqual(stepsAfter("site", all), ["site-on-links"])
console.log("next step: ok")
