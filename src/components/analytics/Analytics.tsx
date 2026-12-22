"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { AUTH_EVENT_COOKIE, HUMAN_EVENTS, identify, isTestVisit, looksAutomated, setNoTrack, track } from "@/lib/analytics"

/**
 * Loads Google Analytics 4, Microsoft Clarity and PostHog.
 * Preconfigured with GA (G-TVF4GDK6G0), Clarity (yv0n7udwvu) and PostHog, overridable via env vars.
 *
 * Bot filter: most fake pageviews come from scripted browsers that load a page and never touch it. So the
 * queues are set up at once (events tracked early are kept), but the scripts load only after a real
 * pointer, key, touch or wheel event (see `looksAutomated` and `HUMAN_EVENTS` in lib/analytics).
 * Trade-off: a visitor who leaves without any interaction is not counted.
 *
 * Test filter: nothing loads on localhost, LAN addresses or Netlify deploy previews. Visiting any page with
 * `?notrack=1` turns tracking off in that browser for good (`?notrack=0` turns it back on), so the owner's
 * own visits to the live site stay out of the numbers.
 */
// `||`, not `??`: an env var set to "" on the host must not silently switch tracking off.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-TVF4GDK6G0"
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "yv0n7udwvu"
const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || "phc_ozxTMDUExhWAqgt6NBPHwWCLkvnFKh5hTEaidLcuXuv5"
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com"

/** Only ids made of letters, digits and dashes reach the page. Anything else is dropped. */
const safe = (v: string | undefined) => (v && /^[\w-]+$/.test(v) ? v : undefined)


function addScript(src: string) {
  const s = document.createElement("script")
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

export function Analytics() {
  useEffect(() => {
    const ga = safe(GA_ID)
    const clarity = safe(CLARITY_ID)
    const posthog = safe(POSTHOG_KEY)
    if (!ga && !clarity && !posthog) return
    if (looksAutomated() || isTestVisit()) return

    type Queue = ((...args: unknown[]) => void) & { q?: unknown[][] }
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: Queue; clarity?: Queue; __dossierAnalytics?: boolean }
    if (w.__dossierAnalytics) return
    w.__dossierAnalytics = true

    // Queues first: anything tracked before the scripts arrive is replayed by them, in order.
    if (ga) {
      w.dataLayer = w.dataLayer || []
      w.gtag = function gtag() {
        // gtag.js reads the arguments object itself, so it is pushed as is.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer!.push(arguments)
      }
      w.gtag("js", new Date())
      w.gtag("config", ga)
    }
    if (clarity) {
      // Same stub as Clarity's own snippet: calls wait in `clarity.q` until the tag loads.
      const q: Queue = function clarityQueue() {
        // eslint-disable-next-line prefer-rest-params
        ;(q.q = q.q || []).push(arguments as unknown as unknown[])
      }
      w.clarity = w.clarity || q
    }
    // PostHog arrives by dynamic import, so calls made before that wait here and are replayed after init.
    const early: ((ph: NonNullable<Window["posthog"]>) => void)[] = []
    if (posthog) {
      window.posthog = {
        capture: (event, props) => void early.push((ph) => ph.capture(event, props)),
        identify: (id) => void early.push((ph) => ph.identify(id)),
      }
    }

    const load = () => {
      for (const e of HUMAN_EVENTS) window.removeEventListener(e, load)
      if (ga) addScript(`https://www.googletagmanager.com/gtag/js?id=${ga}`)
      if (clarity) addScript(`https://www.clarity.ms/tag/${clarity}`)
      if (posthog) {
        void import("posthog-js").then(({ default: ph }) => {
          ph.init(posthog, {
            api_host: POSTHOG_HOST,
            defaults: "2025-05-24",
            person_profiles: "identified_only",
          })
          ;(window as unknown as { posthog?: typeof ph }).posthog = ph
          for (const call of early) call(ph)
        })
      }
    }
    // Mounted once in the root layout and never unmounted, so the listeners need no cleanup (and a cleanup
    // would drop them in Strict Mode's second effect run, which the flag above skips).
    for (const e of HUMAN_EVENTS) window.addEventListener(e, load, { once: true, passive: true })
  }, [])

  return null
}

/**
 * Sends the `sign_up`, `login` or `email_confirmed` event the server left in a cookie, then clears it. Checked on
 * every route change, because a sign in from a server action arrives by client-side navigation. Mounted after
 * `Analytics`, so the queues exist and keep the event until their scripts load.
 */
export function AuthEventTracker() {
  const pathname = usePathname()

  useEffect(() => {
    const match = document.cookie.match(new RegExp(`(?:^|; )${AUTH_EVENT_COOKIE}=([^;]+)`))
    if (!match) return
    document.cookie = `${AUTH_EVENT_COOKIE}=; path=/; max-age=0`
    const [event, method, userId] = decodeURIComponent(match[1]).split(".")
    if (userId) identify(userId)
    if (event === "sign_up" || event === "login" || event === "email_confirmed") track(event, { method })
  }, [pathname])

  return null
}

/** Mounted in the signed-in app: people who stay signed in for weeks never pass the login event above. */
export function IdentifyUser({ id }: { id: string }) {
  // A task later, because a child's effect runs before the root `Analytics` effect has made the queues.
  useEffect(() => {
    const t = setTimeout(() => identify(id))
    return () => clearTimeout(t)
  }, [id])
  return null
}

/**
 * Mounted in the admin area. Only the owner goes there, so the browser is opted out for good (like
 * `?notrack=1`) and any tool already running stops, which covers arriving here by client-side navigation.
 * Landing on /admin directly needs no stop: this effect runs before the root `Analytics` effect, which then
 * sees the opt-out and loads nothing.
 */
export function AnalyticsOptOut() {
  useEffect(() => {
    setNoTrack()
    const w = window as unknown as Record<string, unknown>
    const ga = safe(GA_ID)
    if (ga) w[`ga-disable-${ga}`] = true
    try {
      window.posthog?.opt_out_capturing?.()
      window.clarity?.("stop")
    } catch {
      // Analytics must never break the page.
    }
  }, [])

  return null
}
