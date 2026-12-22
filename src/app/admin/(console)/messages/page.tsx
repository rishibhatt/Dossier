import { cardClass, Empty, linkClass, PageHead, Segmented } from "@/components/admin/Charts"
import { requireAdmin } from "@/lib/admin/auth"
import { listMessages } from "@/lib/admin/data"
import { when } from "@/lib/admin/format"

import { setMessageStatusAction } from "../../actions"

export const dynamic = "force-dynamic"

const VIEWS = { new: "Open", handled: "Handled", all: "All" } as const
type View = keyof typeof VIEWS

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const view: View = sp.view === "handled" || sp.view === "all" ? sp.view : "new"
  const messages = await listMessages(admin)
  const count = (v: View) => (v === "all" ? messages.length : messages.filter((m) => m.status === v).length)
  const list = view === "all" ? messages : messages.filter((m) => m.status === view)

  return (
    <div className="grid gap-5">
      <PageHead title="Messages">From the contact form. Reply opens your mail app; mark handled once answered.</PageHead>
      <Segmented
        label="Message status"
        items={(Object.keys(VIEWS) as View[]).map((v) => ({
          href: v === "new" ? "/admin/messages" : `/admin/messages?view=${v}`,
          active: v === view,
          label: VIEWS[v],
          count: count(v),
        }))}
      />

      {list.length ? (
        <ul className="grid gap-3">
          {list.map((m) => (
            <li key={m.id} className={`${cardClass} p-4 sm:p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="min-w-0 font-semibold">
                  {m.name} <span className="font-normal text-[var(--site-ink-2)]">{m.email}</span>
                </p>
                <p className="text-sm text-[var(--site-ink-2)]">
                  {when(m.created_at)}
                  {m.status === "handled" ? " · handled" : ""}
                </p>
              </div>
              <p className="mt-2 max-w-[75ch] whitespace-pre-wrap text-[0.9375rem] leading-relaxed">{m.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Dossier")}`} className="site-btn site-btn-sm site-btn-primary">
                  <span className="site-btn-label">Reply</span>
                </a>
                <form action={setMessageStatusAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="status" value={m.status === "new" ? "handled" : "new"} />
                  <button type="submit" className="site-btn site-btn-sm site-btn-ghost">
                    <span className="site-btn-label">{m.status === "new" ? "Mark handled" : "Reopen"}</span>
                  </button>
                </form>
                {m.user_id ? (
                  <a href={`/admin/users/${m.user_id}`} className={`ml-1 text-sm ${linkClass}`}>
                    Open user
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{view === "new" ? "Nothing waiting for a reply." : "No messages here."}</Empty>
      )}
    </div>
  )
}
