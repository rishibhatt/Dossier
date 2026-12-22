/** Dates in the console, all in the owner's time zone. */
const TZ = "Asia/Kolkata"
export const TZ_NAME = "IST"

export const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ })
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ })

/** "5 min ago" up to a week, then the date. */
export function ago(iso: string): string {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (m < 60) return `${Math.max(1, m)} min ago`
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`
  if (m < 60 * 24 * 7) return `${Math.round(m / 60 / 24)} d ago`
  return day(iso)
}
