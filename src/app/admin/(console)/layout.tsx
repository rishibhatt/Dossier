import { ExternalLink, LogOut, Mail } from "lucide-react"

import { Logo } from "@/components/marketing/primitives"
import { siteConfig } from "@/config/site"
import { requireAdmin } from "@/lib/admin/auth"
import { getInbox } from "@/lib/admin/data"

import { adminSignOutAction, sendTestEmailsAction } from "../actions"
import { AdminNav } from "./AdminNav"

const util = "flex min-h-10 w-full items-center gap-2.5 rounded-[3px] px-2.5 text-sm text-[var(--site-ink-2)] transition-colors hover:bg-[var(--site-paper-deep)] hover:text-[var(--site-ink)]"

/** Every console page passes through here: signed in, on the admin list, and past the authenticator code. */
export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const { user, admin } = await requireAdmin()
  const inbox = await getInbox(admin)

  return (
    <div className="min-h-dvh bg-[var(--site-paper)] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="border-b border-[var(--site-rule-strong)] bg-[var(--site-paper)] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 lg:px-5 lg:pt-5">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="sp-data rounded-[2px] border border-[var(--site-ink)] px-1.5 py-0.5">Admin</span>
          </div>
          <form action={adminSignOutAction} className="lg:hidden">
            <button type="submit" className="min-h-11 text-sm text-[var(--site-ink-2)] underline underline-offset-4 hover:text-[var(--site-ink)]">
              Sign out
            </button>
          </form>
        </div>
        <div className="px-2 lg:mt-6 lg:flex-1 lg:px-3">
          <AdminNav inbox={inbox} />
        </div>
        <div className="hidden gap-0.5 border-t border-[var(--site-rule)] p-3 lg:grid">
          <a href={siteConfig.url} target="_blank" rel="noopener noreferrer" className={util}>
            <ExternalLink aria-hidden className="size-4" /> Open the live site
          </a>
          <form action={sendTestEmailsAction}>
            <button type="submit" className={util} title="Sends one copy of every app email to your inbox">
              <Mail aria-hidden className="size-4" /> Email me test copies
            </button>
          </form>
          <form action={adminSignOutAction}>
            <button type="submit" className={util}>
              <LogOut aria-hidden className="size-4" /> Sign out
            </button>
          </form>
          <p className="truncate px-2.5 pt-2 text-xs text-[var(--site-ink-3)]" title={user.email ?? undefined}>
            {user.email}
          </p>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-[78rem] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
    </div>
  )
}
