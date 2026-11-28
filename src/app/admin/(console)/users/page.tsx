import Link from "next/link"

import { num, PageHead } from "@/components/admin/Charts"
import { requireAdmin } from "@/lib/admin/auth"
import { listUsers, PAGE_SIZE } from "@/lib/admin/data"
import { sourceLabel, toSignupSource } from "@/lib/attribution"

import { UserFilters } from "./UserFilters"

export const dynamic = "force-dynamic"

type Props = { searchParams: Promise<{ q?: string; plan?: string; who?: string; joined?: string; sort?: string; page?: string }> }

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
const th = "px-3 py-2.5 text-left text-xs font-medium text-[var(--site-ink-2)]"
const td = "px-3 py-3 align-top"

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
        {num(total)} {filtered ? "match these filters" : who === "real" ? "real accounts" : "accounts"}
      </PageHead>

      <UserFilters values={{ q, plan, who, joined: joined ? String(joined) : "", sort }} filtered={filtered} />

      <div className="overflow-x-auto rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-sheet)]">
        <table className="w-full min-w-[46rem] border-collapse text-sm">
          <thead className="border-b border-[var(--site-rule-strong)] bg-[var(--site-paper)]">
            <tr>
              <th scope="col" className={th}>User</th>
              <th scope="col" className={th}>Plan</th>
              <th scope="col" className={`${th} text-right`}>Sites</th>
              <th scope="col" className={`${th} text-right`}>Credits</th>
              <th scope="col" className={th}>Came from</th>
              <th scope="col" className={th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="relative border-b border-[var(--site-rule)] last:border-b-0 hover:bg-[var(--site-paper)]">
                <td className={td}>
                  {/* The link covers the whole row, so any cell opens the user. */}
                  <Link href={`/admin/users/${u.id}`} className="font-medium after:absolute after:inset-0 hover:underline hover:underline-offset-4">
                    {u.email ?? u.id}
                  </Link>
                  {u.is_test ? <span className="sp-data ml-2 rounded-[2px] border border-[var(--site-rule-strong)] px-1">test</span> : null}
                  {u.username ? <p className="text-xs text-[var(--site-ink-2)]">@{u.username}</p> : null}
                </td>
                <td className={td}>
                  <span className={u.plan === "free" ? "text-[var(--site-ink-2)]" : "font-semibold"}>{u.plan}</span>
                  {u.plan_expires_at ? <p className="text-xs text-[var(--site-ink-2)]">until {day(u.plan_expires_at)}</p> : null}
                </td>
                <td className={`${td} sp-no text-right`}>{u.portfolios || <span className="text-[var(--site-ink-3)]">0</span>}</td>
                <td className={`${td} sp-no text-right`}>{u.balance}</td>
                <td className={`${td} text-[var(--site-ink-2)]`}>{u.signup_source ? sourceLabel(toSignupSource(u.signup_source)) : "–"}</td>
                <td className={`${td} whitespace-nowrap text-[var(--site-ink-2)]`}>{day(u.created_at)}</td>
              </tr>
            ))}
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-[var(--site-ink-2)]">
                  No users match. {filtered ? <Link href="/admin/users" className="underline underline-offset-4">Clear filters</Link> : null}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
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
