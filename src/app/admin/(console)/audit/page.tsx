import Link from "next/link"

import { cardClass, Empty, linkClass, PageHead } from "@/components/admin/Charts"
import { requireAdmin } from "@/lib/admin/auth"
import { listAudit } from "@/lib/admin/data"
import { TZ_NAME, when } from "@/lib/admin/format"

export const dynamic = "force-dynamic"

type D = Record<string, unknown>
const date = (v: unknown) => (typeof v === "string" ? v.slice(0, 10) : "no end")

/** One plain sentence per change; unknown actions fall back to their raw details. */
function describe(action: string, d: D): string {
  switch (action) {
    case "set_plan":
      return `Plan ${d.from} → ${d.to}${d.expires_from !== d.expires_to ? `, ends ${date(d.expires_to)}` : ""}${d.notified ? ", user emailed" : ""}`
    case "adjust_credits":
      return `${Number(d.delta) > 0 ? "+" : ""}${d.delta} credits (${d.balance_before} → ${d.balance_after})`
    case "message_status":
      return `Message marked ${d.status}`
    case "send_test_emails":
      return `Sent ${d.count} test emails to self`
    case "send_news":
      return `Sent the announcement to ${d.sent} members, ${d.left} left`
    case "set_test":
      return d.is_test ? "Marked as test account" : "Marked as real account"
    case "gallery_status":
      return `Gallery: /p/${d.slug} ${d.status}`
    default:
      return `${action.replace(/_/g, " ")} ${JSON.stringify(d)}`
  }
}

export default async function AdminAudit() {
  const { admin } = await requireAdmin()
  const rows = await listAudit(admin)

  return (
    <div className="grid gap-5">
      <PageHead title="Audit log">The last 100 changes made from this console, newest first. Times in {TZ_NAME}.</PageHead>
      {rows.length ? (
        <ol className={`${cardClass} overflow-hidden`}>
          {rows.map((r) => {
            const d = (r.details && typeof r.details === "object" && !Array.isArray(r.details) ? r.details : {}) as D
            return (
              <li key={r.id} className="grid gap-1 border-b border-[var(--site-rule)] px-4 py-3 text-sm last:border-b-0 sm:grid-cols-[11rem_minmax(0,1fr)_minmax(0,14rem)] sm:gap-4">
                <span className="text-[var(--site-ink-2)]">{when(r.created_at)}</span>
                <span className="min-w-0">
                  {describe(r.action, d)}
                  {typeof d.note === "string" && d.note ? <span className="block text-[var(--site-ink-2)]">“{d.note}”</span> : null}
                </span>
                <span className="min-w-0 truncate text-[var(--site-ink-2)] sm:text-right">
                  {r.target_user ? (
                    <Link href={`/admin/users/${r.target_user}`} className={linkClass}>
                      {r.targetEmail ?? r.target_user.slice(0, 8)}
                    </Link>
                  ) : null}
                  <span className="block truncate text-[var(--site-ink-3)]">by {r.adminEmail ?? r.admin_id.slice(0, 8)}</span>
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <Empty>No changes yet.</Empty>
      )}
    </div>
  )
}
