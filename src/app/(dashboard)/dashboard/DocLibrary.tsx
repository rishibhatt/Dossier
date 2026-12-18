"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog"
import { ROUTES } from "@/lib/constants/routes"

export type LibraryRow = { id: string; title: string; updatedAt: string }

const KINDS = {
  resumes: { label: "Resumes", one: "resume", icon: "file", api: "/api/resumes", edit: ROUTES.resumeEdit, make: ROUTES.resumeNew, empty: "Start from a tested template. The PDF is free to download." },
  letters: { label: "Cover letters", one: "cover letter", icon: "mail", api: "/api/cover-letters", edit: ROUTES.coverLetterEdit, make: ROUTES.coverLetterNew, empty: "Written from your resume and the job ad, in the same design." },
} as const satisfies Record<string, { label: string; one: string; icon: MotionIconName; api: string; edit: string; make: string; empty: string }>
type Kind = keyof typeof KINDS

const PAGE = 8
/** How long Undo stays on offer before the delete is sent. */
const UNDO_MS = 6000
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

/**
 * Every resume and cover letter, built to stay usable at hundreds: tabs, search, sort and paging.
 * Delete asks first, hides the row at once and offers Undo; the request goes out only when Undo has passed.
 */
export function DocLibrary({ resumes, letters, limits, start }: { resumes: LibraryRow[]; letters: LibraryRow[]; limits: Record<Kind, number | null>; start?: Kind }) {
  const router = useRouter()
  const [kind, setKind] = useState<Kind>(start ?? "resumes")
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<"recent" | "name">("recent")
  const [shown, setShown] = useState(PAGE)
  const [gone, setGone] = useState<Set<string>>(new Set())
  const [asking, setAsking] = useState<LibraryRow | null>(null)
  const pending = useRef(new Map<string, () => void>())

  // Leaving the page sends any delete still waiting on its Undo, so nothing is left half done.
  useEffect(() => {
    const flush = () => pending.current.forEach((send) => send())
    window.addEventListener("pagehide", flush)
    return () => window.removeEventListener("pagehide", flush)
  }, [])

  const all = { resumes, letters }
  const k = KINDS[kind]
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = all[kind].filter((r) => !gone.has(r.id) && (!q || r.title.toLowerCase().includes(q)))
    return sort === "name" ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list
    // eslint-disable-next-line react-hooks/exhaustive-deps -- all is rebuilt from the two props listed
  }, [resumes, letters, kind, query, sort, gone])
  const total = all[kind].filter((r) => !gone.has(r.id)).length

  function remove(row: LibraryRow, from: Kind) {
    const kindInfo = KINDS[from]
    setGone((g) => new Set(g).add(row.id))
    let sent = false
    const send = () => {
      if (sent) return
      sent = true
      pending.current.delete(row.id)
      void fetch(`${kindInfo.api}/${row.id}`, { method: "DELETE", keepalive: true }).then(
        (res) => (res.ok ? router.refresh() : Promise.reject()),
        () => Promise.reject()
      ).catch(() => {
        setGone((g) => (g.delete(row.id), new Set(g)))
        toast.error(`“${row.title}” could not be deleted. It is still here.`)
      })
    }
    const timer = window.setTimeout(send, UNDO_MS)
    pending.current.set(row.id, () => (window.clearTimeout(timer), send()))
    toast(`“${row.title}” deleted`, {
      duration: UNDO_MS,
      action: {
        label: "Undo",
        onClick: () => {
          window.clearTimeout(timer)
          pending.current.delete(row.id)
          setGone((g) => (g.delete(row.id), new Set(g)))
        },
      },
    })
  }

  return (
    <section aria-labelledby="lib-h" className="dash-lib">
      <h2 id="lib-h" className="sr-only">
        {k.label}
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={k.make} className="dsh-new" data-mi>
          <MotionIcon name="plus" className="size-[1.125rem]" />
          New {k.one}
        </Link>
        {/* Inside a folder the folder already says which kind this is. */}
        <div hidden={start !== undefined} className="ws-tabs grid w-full grid-cols-2 sm:flex sm:w-auto" role="tablist" aria-label="Document type">
          {(Object.keys(KINDS) as Kind[]).map((id) => (
            <button key={id} type="button" role="tab" className="ws-tab px-3 sm:px-4" aria-selected={kind === id} onClick={() => (setKind(id), setShown(PAGE), setQuery(""))}>
              <MotionIcon name={KINDS[id].icon} className="size-[1.125rem]" />
              {KINDS[id].label}
              <span className="dsh-n">{all[id].filter((r) => !gone.has(r.id)).length}</span>
            </button>
          ))}
        </div>
        {total > 4 ? (
          <div className="ml-auto flex w-full gap-2 sm:w-auto">
            <label className="dash-search">
              <Search className="size-4" aria-hidden />
              <span className="sr-only">Search {k.label.toLowerCase()}</span>
              <input type="search" value={query} placeholder="Search" onChange={(e) => (setQuery(e.target.value), setShown(PAGE))} />
            </label>
            <label className="sr-only" htmlFor="lib-sort">
              Sort
            </label>
            <select id="lib-sort" className="dash-select" value={sort} onChange={(e) => setSort(e.target.value as "recent" | "name")}>
              <option value="recent">Recent</option>
              <option value="name">A to Z</option>
            </select>
          </div>
        ) : null}
      </div>

      {rows.length ? (
        <ul className="dash-lib-list" role={start ? undefined : "tabpanel"}>
          {rows.slice(0, shown).map((r) => (
            <li key={r.id} className="dash-lib-row">
              <Link href={`${k.edit}?id=${r.id}`} className="dash-lib-open" data-mi>
                <span className="dash-lib-icon" aria-hidden>
                  <MotionIcon name={k.icon} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{r.title}</span>
                  <span className="block text-[0.9375rem] text-[var(--site-ink-2)]">Edited {day(r.updatedAt)}</span>
                </span>
                <ArrowRight className="dash-lib-arrow size-5 shrink-0" aria-hidden />
              </Link>
              <button type="button" className="dash-lib-del" aria-label={`Delete ${r.title}`} onClick={() => setAsking(r)}>
                <Trash2 className="size-[1.125rem]" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-3xl bg-[var(--site-paper-deep)] p-6 text-[var(--site-ink-2)]" role="tabpanel">
          {query ? `Nothing called “${query}”.` : k.empty}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[0.9375rem] text-[var(--site-ink-2)]">
        <span>
          {limits[kind] ? `${total} of ${limits[kind]} on the Free plan` : rows.length > PAGE ? `Showing ${Math.min(shown, rows.length)} of ${rows.length}` : ""}
        </span>
        {rows.length > shown ? (
          <button type="button" className="dx-btn dx-btn-outline dx-btn-sm" onClick={() => setShown((n) => n + PAGE)}>
            Show {Math.min(PAGE, rows.length - shown)} more
          </button>
        ) : null}
      </div>

      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(o) => !o && setAsking(null)}
        title={`Delete this ${k.one}?`}
        body={
          <>
            “{asking?.title}” goes for good once the Undo note closes. Your published sites are not affected.
          </>
        }
        confirmLabel="Delete"
        onConfirm={() => asking && remove(asking, kind)}
      />
    </section>
  )
}
