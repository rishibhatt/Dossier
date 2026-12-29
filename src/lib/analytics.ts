type Props = Record<string, string | number | boolean | null | undefined>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    clarity?: (...args: unknown[]) => void
    posthog?: { capture: (event: string, props?: Props) => void; identify: (id: string) => void; opt_out_capturing?: () => void }
  }
}

/**
 * Set by the server after a sign in it finishes itself (`login.email`, `sign_up.google`, `email_confirmed.email`),
 * because a server action or redirect cannot call `track`. `AuthEventTracker` sends it once and clears it.
 */
export const AUTH_EVENT_COOKIE = "dx_auth_event"

/** Sends one product event to every analytics tool that is loaded. Safe to call when none are. */
export function track(event: string, props: Props = {}) {
  if (typeof window === "undefined") return
  try {
    window.gtag?.("event", event, props)
    window.clarity?.("event", event)
    window.posthog?.capture(event, props)
  } catch {
    // Analytics must never break the page.
  }
}

/** Ties this browser's sessions and recordings to an account. The account id only, never the email address. */
export function identify(userId: string) {
  if (typeof window === "undefined") return
  try {
    window.clarity?.("identify", userId)
    window.posthog?.identify(userId)
  } catch {
    // Analytics must never break the page.
  }
}

/** Bot and test filters shared by the analytics loader and the portfolio view counter (server and browser). */
export const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|prerender|phantom|puppeteer|playwright|selenium|python-requests|curl|wget/i
// No "scroll": a script can scroll a page, but wheel, tap, pointer and key events come from a person (or a much smarter bot).
export const HUMAN_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const

/** Automated browsers: a bot user agent, WebDriver, or the blank language list and zero-size window of headless mode. */
export function looksAutomated(): boolean {
  return navigator.webdriver || BOT_UA.test(navigator.userAgent) || !navigator.languages?.length || window.outerWidth === 0
}
/** Set by the dashboard to the owner's site slugs, so their own signed-out visits in this browser are not counted. */
export const OWN_SITES_KEY = "dossier_own_sites"
const TEST_HOST = /^(localhost|127\.|0\.0\.0\.0|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$|\.localhost$|^deploy-preview-|--/
const OPT_OUT_KEY = "dossier_notrack"

/** Same as visiting with `?notrack=1`: this browser stays out of every analytics tool from now on. */
export function setNoTrack() {
  try {
    localStorage.setItem(OPT_OUT_KEY, "1")
  } catch {
    // Storage blocked: the caller still stops the tools for this page.
  }
}

/** True when this visit must not reach any analytics tool. */
export function isTestVisit(): boolean {
  if (TEST_HOST.test(location.hostname)) return true
  try {
    const flag = new URLSearchParams(location.search).get("notrack")
    if (flag === "1") localStorage.setItem(OPT_OUT_KEY, "1")
    if (flag === "0") localStorage.removeItem(OPT_OUT_KEY)
    return localStorage.getItem(OPT_OUT_KEY) === "1"
  } catch {
    return false
  }
}
