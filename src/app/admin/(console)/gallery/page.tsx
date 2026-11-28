import { ExternalLink } from "lucide-react"
import Link from "next/link"

import { PageHead, Segmented } from "@/components/admin/Charts"
import { siteConfig } from "@/config/site"
import { requireAdmin } from "@/lib/admin/auth"

import { setGalleryStatusAction } from "../../actions"

export const dynamic = "force-dynamic"

type Doc = { meta?: { title?: string }; sections?: { type?: string; data?: { name?: string; title?: string } }[] }
const STATUSES = ["pending", "approved", "rejected"] as const
type Status = (typeof STATUSES)[number]
const TAB = { pending: "To review", approved: "Live in gallery", rejected: "Rejected" } as const
const EMPTY = { pending: "Nothing waiting. New opt-ins show up here.", approved: "No approved sites yet.", rejected: "Nothing rejected." } as const
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "–")
// Public pages live on the main site; relative links here would open on the admin host.
const site = (path: string) => `${siteConfig.url}${path}`

function identity(payload: unknown) {
  const doc = (payload as { document?: Doc } | null)?.document
  const hero = doc?.sections?.find((s) => s.type === "hero")?.data
  return { name: hero?.name?.trim() || doc?.meta?.title?.trim() || "Portfolio", role: hero?.title?.trim() || "" }
}

function StatusButton({ siteId, status, children, primary = false }: { siteId: string; status: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <form action={setGalleryStatusAction}>
      <input type="hidden" name="siteId" value={siteId} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`site-btn site-btn-sm w-full ${primary ? "site-btn-primary" : "site-btn-ghost"}`}>
        <span className="site-btn-label">{children}</span>
      </button>
    </form>
  )
}

/** Sites whose owners opted in to the public gallery. Nothing is shown publicly until it is approved here. */
export default async function AdminGallery({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { admin } = await requireAdmin()
  const sp = await searchParams
  const status: Status = STATUSES.find((s) => s === sp.status) ?? "pending"
  const { data } = await admin
    .from("published_portfolios")
    .select("id, slug, payload, user_id, gallery_status, gallery_requested_at")
    .not("gallery_status", "is", null)
    .order("gallery_requested_at", { ascending: false })
    .limit(300)
  const rows = data ?? []
  const list = rows.filter((r) => r.gallery_status === status)
  const ids = [...new Set(list.map((r) => r.user_id).filter((v): v is string => Boolean(v)))]
  const { data: owners } = ids.length ? await admin.from("users").select("id, email").in("id", ids) : { data: [] }
  const emailOf = new Map((owners ?? []).map((o) => [o.id, o.email]))
  const count = (s: Status) => rows.filter((r) => r.gallery_status === s).length

  return (
    <div className="grid gap-5">
      <PageHead
        title="Gallery"
        actions={
          <a href={site("/portfolio-examples")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm underline underline-offset-4">
            Public gallery <ExternalLink aria-hidden className="size-3.5" />
          </a>
        }
      >
        Approve only real content: no unedited samples, nothing offensive, no home address or ID numbers.
      </PageHead>

      <Segmented
        label="Review status"
        items={STATUSES.map((s) => ({
          href: s === "pending" ? "/admin/gallery" : `/admin/gallery?status=${s}`,
          active: s === status,
          label: (
            <>
              {TAB[s]} <span className="sp-no ml-1.5 opacity-70">{count(s)}</span>
            </>
          ),
        }))}
      />

      {list.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => {
            const { name, role } = identity(r.payload)
            return (
              <li key={r.id} className="flex flex-col overflow-hidden rounded-[2px] border border-[var(--site-rule-strong)] bg-[var(--site-sheet)]">
                <a href={site(`/p/${r.slug}`)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name}'s site`} className="block border-b border-[var(--site-rule)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- generated share card */}
                  <img src={site(`/og/site/${encodeURIComponent(r.slug)}`)} alt="" width={1200} height={630} loading="lazy" className="block aspect-[1200/630] w-full bg-[var(--site-paper-deep)] object-cover" />
                </a>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{name}</p>
                    {role ? <p className="truncate text-sm text-[var(--site-ink-2)]">{role}</p> : null}
                    <p className="mt-2 truncate text-xs text-[var(--site-ink-2)]">
                      {r.user_id ? (
                        <Link href={`/admin/users/${r.user_id}`} className="underline underline-offset-4">
                          {emailOf.get(r.user_id) ?? "owner"}
                        </Link>
                      ) : (
                        "no owner"
                      )}
                      {" · asked "}
                      {when(r.gallery_requested_at)}
                    </p>
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-2">
                    {status !== "approved" ? (
                      <StatusButton siteId={r.id} status="approved" primary>
                        Approve
                      </StatusButton>
                    ) : null}
                    {status !== "rejected" ? (
                      <StatusButton siteId={r.id} status="rejected">
                        {status === "approved" ? "Remove" : "Reject"}
                      </StatusButton>
                    ) : (
                      <StatusButton siteId={r.id} status="pending">
                        Back to queue
                      </StatusButton>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-[2px] border border-dashed border-[var(--site-rule-strong)] px-4 py-10 text-center text-sm text-[var(--site-ink-2)]">{EMPTY[status]}</p>
      )}
    </div>
  )
}
