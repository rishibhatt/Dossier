import "server-only"

import { isTestEnv } from "@/config/site"
import { NO_LANDING, parseSignupSource, SOURCE_COOKIE, sourceLabel, type SignupSource, toSignupSource } from "@/lib/attribution"
import { createAdminSupabaseClient } from "@/lib/supabase/admin"

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || "phc_ozxTMDUExhWAqgt6NBPHwWCLkvnFKh5hTEaidLcuXuv5"
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com"

/**
 * Saves how a new account found Dossier and reports it to PostHog from the server, so a sign-up counts even when the
 * browser blocks analytics. The first call per account wins; later calls return what was stored. Never throws.
 */
export async function recordSignup(
  userId: string,
  method: string,
  cookies: { get: (name: string) => { value: string } | undefined },
  headers: Headers
): Promise<SignupSource | null> {
  try {
    const admin = createAdminSupabaseClient()
    if (!admin) return null
    const device = /mobi|android|iphone|ipad/i.test(headers.get("user-agent") ?? "") ? "phone" : "computer"
    const seen = parseSignupSource(cookies.get(SOURCE_COOKIE)?.value) ?? { landing: NO_LANDING, at: new Date().toISOString() }
    const source: SignupSource = { ...seen, device }

    const { data: saved } = await admin.from("users").update({ signup_source: source }).eq("id", userId).is("signup_source", null).select("id")
    if (!saved?.length) {
      const { data } = await admin.from("users").select("signup_source").eq("id", userId).maybeSingle()
      return toSignupSource(data?.signup_source)
    }

    if (!isTestEnv) {
      const facts = { signup_source: sourceLabel(source), signup_landing: source.landing, signup_device: device, signup_method: method }
      await fetch(`${POSTHOG_HOST}/i/v0/e/`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        // No geo lookup: this request comes from our server, so its address would place every person at the data centre.
        body: JSON.stringify({ api_key: POSTHOG_KEY, event: "account_created", distinct_id: userId, properties: { ...facts, $set: facts, $geoip_disable: true } }),
        signal: AbortSignal.timeout(2000),
      })
    }
    return source
  } catch {
    // Sign up must succeed even when attribution or PostHog fails.
    return null
  }
}
