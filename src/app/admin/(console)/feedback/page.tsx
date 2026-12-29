import Link from "next/link"

import { cardClass, Empty, linkClass, PageHead, Segmented } from "@/components/admin/Charts"
import { RATINGS } from "@/features/feedback/feedback"
import { requireAdmin } from "@/lib/admin/auth"
import { emailsFor } from "@/lib/admin/data"
import { when } from "@/lib/admin/format"

import { setFeedbackStatusAction } from "../../actions"

export const dynamic = "force-dynamic"

const TABS = { new: "To read", approved: "On the home page", rejected: "Kept private" } as const
type Status = keyof typeof TABS
const EMPTY: Record<Status, string> = { new: "Nothing waiting. New answers show up here.", approved: "Nothing on the home page yet. The section appears with the first one you approve.", rejected: "Nothing here." }

function Move({ id, status, children, primary = false }: { id: string; status: Status; children: React.ReactNode; primary?: boolean }) {
  return (
    <form action={setFeedbackStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`site-btn site-btn-sm ${primary ? "site-btn-primary" : "site-btn-ghost"}`}>
        <span className="site-btn-label">{children}</span>
      </button>
    </form>
  )
}

/** Every answer to "How is Dossier working for you?". Only words with permission offer the home page button. */
export default async function AdminFeedback({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const status: Status = sp.status === "approved" || sp.status === "rejected" ? sp.status : "new"
  const { data, error } = await admin.from("feedback").select("*").order("created_at", { ascending: false }).limit(500)
  const rows = data ?? []
  const list = rows.filter((r) => r.status === status)
  const emails = await emailsFor(admin, list.map((r) => r.user_id))
  const tally = RATINGS.map((label, i) => ({ label, n: rows.filter((r) => r.rating === i + 1).length })).reverse()

  return (
    <div className="grid gap-5">
      <PageHead title="Feedback">
        {error
          ? "The feedback table is missing. Run the 20261229120000_feedback migration, then people start seeing the question."
          : rows.length
            ? `${rows.length} ${rows.length === 1 ? "person has" : "people have"} answered: ${tally.filter((t) => t.n).map((t) => `${t.n} said “${t.label}”`).join(", ")}.`
            : "Nobody has answered yet. People are asked on their dashboard, a day after their first publish."}
      </PageHead>
      <Segmented
        label="Status"
        items={(Object.keys(TABS) as Status[]).map((s) => ({ href: s === "new" ? "/admin/feedback" : `/admin/feedback?status=${s}`, active: s === status, label: TABS[s], count: rows.filter((r) => r.status === s).length }))}
      />
      {list.length ? (
        <ul className="grid gap-3">
          {list.map((r) => (
            <li key={r.id} className={`${cardClass} p-4 sm:p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">{RATINGS[r.rating - 1]}</p>
                <p className="text-sm text-[var(--site-ink-2)]">{when(r.created_at)}</p>
              </div>
              <p className="mt-2 max-w-[75ch] whitespace-pre-wrap text-[0.9375rem] leading-relaxed">{r.words || "Rated without words."}</p>
              <p className="mt-2 break-words text-sm text-[var(--site-ink-2)]">
                <Link href={`/admin/users/${r.user_id}`} className={linkClass}>
                  {emails.get(r.user_id) ?? "account"}
                </Link>
                {r.can_show ? ` · may be shown as ${r.name}${r.role ? `, ${r.role}` : ""}` : " · private, no permission to show"}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.can_show && status !== "approved" ? (
                  <Move id={r.id} status="approved" primary>
                    Put on home page
                  </Move>
                ) : null}
                {status === "rejected" ? null : (
                  <Move id={r.id} status="rejected">
                    {status === "approved" ? "Take off home page" : "Keep private"}
                  </Move>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{EMPTY[status]}</Empty>
      )}
    </div>
  )
}
