import Link from "next/link"

import { cardClass, linkClass, num, PageHead } from "@/components/admin/Charts"
import { PeopleTable } from "@/components/admin/People"
import { requireAdmin } from "@/lib/admin/auth"
import { listUsers, PAGE_SIZE } from "@/lib/admin/data"

import { UserFilters } from "./UserFilters"

export const dynamic = "force-dynamic"

type Props = { searchParams: Promise<{ q?: string; plan?: string; who?: string; joined?: string; sort?: string; page?: string }> }


export default async function AdminUsers({ searchParams }: Props) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const q = (sp.q ?? "").slice(0, 80)
  const plan = ["free", "starter", "pro"].includes(sp.plan ?? "") ? sp.plan! : ""
  const who = sp.who === "test" || sp.who === "all" ? sp.who : "real"
  const joined = [7, 30, 90].find((d) => String(d) === sp.joined) ?? 0
  const sort = sp.sort === "oldest" ? "oldest" : "newest"
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1)
  const { users, total } = await listUsers(admin, { q, page, plan, who, joined, sort })
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const kept = { ...(q ? { q } : {}), ...(plan ? { plan } : {}), ...(who !== "real" ? { who } : {}), ...(joined ? { joined: String(joined) } : {}), ...(sort !== "newest" ? { sort } : {}) }
  const filtered = Object.keys(kept).length > 0
  const href = (p: number) => `/admin/users?${new URLSearchParams({ ...kept, page: String(p) })}`
  const first = total ? (page - 1) * PAGE_SIZE + 1 : 0

  return (
    <div className="grid gap-5">
      <PageHead title="Users">
        {num(total)} {filtered ? (total === 1 ? "person matches" : "people match") : "real accounts, newest first"}
      </PageHead>

      <UserFilters values={{ q, plan, who, joined: joined ? String(joined) : "", sort }} filtered={filtered} />

      <div className={`${cardClass} overflow-hidden`}>
        <PeopleTable users={users} empty={<>Nobody matches. {filtered ? <Link href="/admin/users" className={linkClass}>Clear the filters</Link> : null}</>} />
      </div>

      {pages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4 text-sm">
          <span className="text-[var(--site-ink-2)]">
            {num(first)}–{num(Math.min(total, page * PAGE_SIZE))} of {num(total)}
          </span>
          <span className="flex gap-2">
            {page > 1 ? (
              <Link href={href(page - 1)} className="site-btn site-btn-sm site-btn-ghost">
                <span className="site-btn-label">Previous</span>
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={href(page + 1)} className="site-btn site-btn-sm site-btn-ghost">
                <span className="site-btn-label">Next</span>
              </Link>
            ) : null}
          </span>
        </nav>
      ) : null}
    </div>
  )
}
