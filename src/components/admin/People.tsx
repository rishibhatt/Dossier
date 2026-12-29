import Link from "next/link"

import { ago, day } from "@/lib/admin/format"
import type { UserRow } from "@/lib/admin/data"
import { NO_LANDING, sourceLabel, toSignupSource } from "@/lib/attribution"
import { cn } from "@/lib/utils"

type Progress = Pick<UserRow, "confirmed" | "resumes" | "portfolios" | "linkPage">

/** The furthest point a person reached. */
export function stageOf(u: Progress): { label: string; tone: "ok" | "mid" | "wait" | "stuck" } {
  if (u.portfolios) return { label: u.portfolios > 1 ? `${u.portfolios} sites live` : "Site live", tone: "ok" }
  if (u.linkPage) return { label: "Link page live", tone: "ok" }
  if (u.resumes) return { label: "Made a resume", tone: "mid" }
  if (u.confirmed === false) return { label: "Email not confirmed", tone: "stuck" }
  return { label: "Signed up only", tone: "wait" }
}

const DOT = { ok: "bg-[var(--site-ok)]", mid: "bg-[#2148d9]", wait: "bg-[#a3a3ab]", stuck: "bg-[var(--site-danger)]" }

export function Stage({ of }: { of: Progress }) {
  const s = stageOf(of)
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", DOT[s.tone])} />
      {s.label}
    </span>
  )
}

export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-[var(--site-paper-deep)] px-1.5 py-0.5 text-xs font-medium text-[var(--site-ink-2)]">{children}</span>
}

const th = "whitespace-nowrap px-4 py-2.5 text-left text-sm font-normal text-[var(--site-ink-2)] sm:px-5"
const td = "relative px-4 py-3 align-top sm:px-5"

/**
 * Makes one cell open the person. Each cell holds its own link, because Safari ignores `position: relative` on a
 * table row: a link stretched over the row covered the whole page there, and every tap opened one person.
 */
function Open({ id }: { id: string }) {
  return <Link href={`/admin/users/${id}`} aria-hidden tabIndex={-1} className="absolute inset-0" />
}

/** People as a table. On a phone the extra columns fold under the name, so nothing scrolls sideways. */
export function PeopleTable({ users, empty }: { users: UserRow[]; empty: React.ReactNode }) {
  if (!users.length) return <p className="px-5 py-12 text-center text-sm text-[var(--site-ink-2)]">{empty}</p>
  return (
    <table className="w-full border-collapse text-sm">
      <thead className="border-b border-[var(--site-rule)]">
        <tr>
          <th scope="col" className={th}>Person</th>
          <th scope="col" className={cn(th, "hidden md:table-cell")}>Came from</th>
          <th scope="col" className={cn(th, "hidden md:table-cell")}>Got as far as</th>
          <th scope="col" className={cn(th, "hidden xl:table-cell")}>Last sign-in</th>
          <th scope="col" className={cn(th, "text-right")}>Joined</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => {
          const source = toSignupSource(u.signup_source)
          const from = sourceLabel(source)
          const known = source && source.landing !== NO_LANDING
          return (
            <tr key={u.id} className="border-b border-[var(--site-rule)] last:border-b-0 hover:bg-[var(--site-paper-deep)]">
              <td className={cn(td, "w-full max-w-0 md:w-[36%]")}>
                <Open id={u.id} />
                <span className="flex items-center gap-2">
                  <Link href={`/admin/users/${u.id}`} className="truncate font-medium">
                    {u.full_name || u.email || u.id}
                  </Link>
                  {u.plan !== "free" ? <Tag>{u.plan}</Tag> : null}
                  {u.is_test ? <Tag>test</Tag> : null}
                </span>
                {u.full_name && u.email ? <span className="block truncate text-[var(--site-ink-2)]">{u.email}</span> : null}
                <span className="mt-1.5 grid gap-0.5 text-[var(--site-ink-2)] md:hidden">
                  <Stage of={u} />
                  <span className="truncate">From {from}</span>
                </span>
              </td>
              <td className={cn(td, "hidden max-w-0 md:table-cell md:w-[26%]")}>
                <Open id={u.id} />
                <span className={cn("block truncate", known ? null : "text-[var(--site-ink-2)]")}>{from}</span>
                {known ? <span className="block truncate text-[var(--site-ink-2)]" title={source.landing}>{source.landing === "/" ? "Home page" : source.landing}</span> : null}
              </td>
              <td className={cn(td, "hidden md:table-cell")}><Open id={u.id} /><Stage of={u} /></td>
              <td className={cn(td, "hidden whitespace-nowrap text-[var(--site-ink-2)] xl:table-cell")}><Open id={u.id} />{u.last_seen ? ago(u.last_seen) : "Never"}</td>
              <td className={cn(td, "whitespace-nowrap text-right text-[var(--site-ink-2)]")} title={day(u.created_at)}><Open id={u.id} />{ago(u.created_at)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
