import { ExternalLink, LogOut, Search } from "lucide-react"

import Form from "next/form"

import { Logo } from "@/components/marketing/primitives"
import { siteConfig } from "@/config/site"
import { requireAdmin } from "@/lib/admin/auth"
import { getInbox } from "@/lib/admin/data"

import { adminSignOutAction } from "../actions"
import { AdminNav } from "./AdminNav"

const util = "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-[var(--site-ink-2)] transition-colors hover:text-[var(--site-ink)]"

/** Every console page passes through here: signed in, on the admin list, and past the authenticator code. */
export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const { user, admin } = await requireAdmin()
  const inbox = await getInbox(admin)

  return (
    <div className="min-h-dvh bg-[var(--site-paper)] text-[var(--site-ink)] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 z-20 border-b border-[var(--site-rule)] bg-[var(--site-paper)] lg:bg-[var(--site-paper-deep)] lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 lg:px-5 lg:pt-5">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="text-sm text-[var(--site-ink-2)]">Admin</span>
          </div>
          <form action={adminSignOutAction} className="lg:hidden">
            <button type="submit" className="min-h-11 text-sm text-[var(--site-ink-2)] underline underline-offset-4 hover:text-[var(--site-ink)]">
              Sign out
            </button>
          </form>
        </div>
        <div className="px-2 lg:mt-6 lg:flex-1 lg:px-3">
          <Form action="/admin/users" role="search" className="relative mb-3 hidden lg:block">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--site-ink-3)]" />
            <input name="q" type="search" aria-label="Find a person" placeholder="Find a person" autoComplete="off" className="h-10 w-full rounded-lg border border-[var(--site-rule)] bg-[var(--site-sheet)] pr-2 pl-9 text-sm" />
            {/* People search looks at every account, test ones too. */}
            <input type="hidden" name="who" value="all" />
          </Form>
          <AdminNav inbox={inbox} />
        </div>
        <div className="hidden gap-0.5 border-t border-[var(--site-rule)] p-3 lg:grid">
          <a href={siteConfig.url} target="_blank" rel="noopener noreferrer" className={util}>
            <ExternalLink aria-hidden className="size-4" /> Open the live site
          </a>
          <form action={adminSignOutAction}>
            <button type="submit" className={util}>
              <LogOut aria-hidden className="size-4" /> Sign out
            </button>
          </form>
          <p className="truncate px-3 pt-2 text-sm text-[var(--site-ink-3)]" title={user.email ?? undefined}>
            {user.email}
          </p>
        </div>
      </aside>
      <main className="[&>div]:grid-cols-[minmax(0,1fr)] mx-auto w-full max-w-[76rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  )
}
