/** Self-check for sign-up sources. Run: npx jiti scripts/attribution.check.ts */
import assert from "node:assert/strict"

import { hasSource, NO_LANDING, sourceFromRequest, sourceLabel, toSignupSource } from "../src/lib/attribution"

const from = (referer: string | null, url = "https://dossier-cv.com/login") => sourceFromRequest(new URL(url), referer)

assert.equal(sourceLabel(from("https://www.google.com/")), "google / organic")
assert.equal(sourceLabel(from("https://mail.google.com/")), "email")
assert.equal(sourceLabel(from("https://chatgpt.com/")), "chatgpt.com / ai")
// Coming back from the Google or Supabase sign-in page must not replace the real first visit.
assert.equal(hasSource(from("https://accounts.google.com/")), false)
assert.equal(hasSource(from("https://accounts.google.co.in/")), false)
assert.equal(hasSource(from("https://abc.supabase.co/")), false)
assert.equal(sourceLabel(from(null)), "direct")
assert.equal(sourceLabel({ landing: NO_LANDING, at: "2026-12-22T00:00:00Z" }), "not recorded")
assert.equal(toSignupSource({ landing: "/", at: "2026-12-22T00:00:00Z", device: "phone" })?.device, "phone")
assert.equal(toSignupSource({ landing: NO_LANDING, at: "2026-12-22T00:00:00Z" })?.landing, NO_LANDING)
console.log("attribution: ok")
