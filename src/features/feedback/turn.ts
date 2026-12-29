"use client"

/** When each of the two personal asks was last shown in this browser: the maker's note and the feedback question. */
const KEY = "dossier_asks"
const DAY = 864e5
type Seen = { maker?: number; feedback?: number }

/** Null when storage is blocked: then nothing is asked, because it could not be remembered. */
function read(): Seen | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Seen
  } catch {
    return null
  }
}
export function markSeen(what: keyof Seen) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [what]: Date.now() }))
  } catch {
    /* read() already stops the asks here */
  }
}

/** True the first time only, and remembers it. shortcut: once per browser, store it on the account if people use several. */
export function claimMakerNote(): boolean {
  const seen = read()
  if (!seen || seen.maker) return false
  markSeen("maker")
  return true
}

/** The feedback question waits a day after the maker's note, and 90 days after a "Not now". */
export function feedbackDue(hasSite: boolean, now = Date.now()): boolean {
  const seen = read()
  if (!seen || (seen.feedback && now - seen.feedback < 90 * DAY)) return false
  return !hasSite || Boolean(seen.maker && now - seen.maker > DAY)
}
