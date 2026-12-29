"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowUp } from "lucide-react"
import { toast } from "sonner"

import { CopyLink } from "@/app/(dashboard)/dashboard/CopyLink"
import { FolderPanel } from "@/app/(dashboard)/dashboard/FolderPanel"
import { count, day, StatsPanel, type OpenedRow } from "@/app/(dashboard)/dashboard/StatsPanel"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { ConfirmDialog } from "@/components/molecules/ConfirmDialog"
import { openUpgrade } from "@/features/billing/useUpgrade"
import { LINKS_EDITOR, LINKS_HOME, SAMPLE } from "@/features/links/content"
import { linkTip, type LinkPageSummary } from "@/features/links/stats"
import { FIELD_TINTS, guessTitle, pagePath, THEMES, upgradeDraft, visibleLinks, type LinkPage } from "@/features/tools/linkPage"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { useSaved } from "@/features/tools/useSaved"

export type DashboardLinks = {
  handle: string
  /** '' for the main page, else the last part of /@name/<slug>. */
  slug: string
  /** As visitors see it: a Pro look without Pro is already swapped for its free one. */
  page: LinkPage
  avatarUrl: string | null
  published: boolean
  updatedAt: string
  credit: boolean
  /** One per period the plan includes. */
  stats: LinkPageSummary[]
}

const editorFor = (slug: string) => `${LINKS_EDITOR}${slug ? `?page=${slug}` : ""}`

const TOOLS: { id: "stats" | "preview"; label: string; sub: string; icon: MotionIconName }[] = [
  { id: "stats", label: "Visits & clicks", sub: "What people open, where from", icon: "chart" },
  { id: "preview", label: "Preview", sub: "Your page on a phone", icon: "phone" },
]

/** The page's own ground and text colour, for its card. */
function groundOf(page: LinkPage) {
  const { bg, ink } = page.theme === "field" && page.tint ? FIELD_TINTS[page.tint] : THEMES[page.theme]
  return { background: bg, color: ink }
}

function Phone({ page, handle, avatarUrl, credit }: { page: LinkPage; handle?: string; avatarUrl?: string | null; credit: boolean }) {
  return (
    <div className="dsh-frame lnk-phone" data-device="phone" inert>
      <LinkPageView preview page={page} handle={handle} avatarUrl={avatarUrl} credit={credit} />
    </div>
  )
}

/** No saved page yet. A draft made before logging in lives in this browser, so it is offered instead of a blank start. */
function FirstLinks() {
  const [raw] = useSaved<LinkPage | null>("bio_page", null)
  const draft = raw && Array.isArray(raw.links) && (raw.name || raw.links.length) ? upgradeDraft(raw) : null
  return (
    <section className="dash-first lnk-first">
      <div className="relative z-10">
        <h2 className="dash-title">{draft ? "Your draft is waiting" : "One link for everything"}</h2>
        <p className="mt-4 max-w-[34ch] text-lg">
          {draft
            ? `${draft.name || "Your page"}, with ${count(draft.links.length, "link")}. It is saved in this browser only. Publish it and it shows up here with its visits and clicks.`
            : "Put your site, resume and profiles on one page, then use that link in every bio. You see here what people open."}
        </p>
        <Link href={draft ? `${LINKS_EDITOR}#lb-publish` : LINKS_EDITOR} className="dsh-new mt-8" data-mi>
          <MotionIcon name={draft ? "arrow" : "plus"} className="size-[1.125rem]" />
          {draft ? "Finish and publish" : "Make my link page"}
        </Link>
      </div>
      <div className="lnk-first-phone">
        <Phone page={draft ?? { ...SAMPLE, theme: "paper" }} credit={false} />
        {draft ? null : <p className="lnk-first-note">Sample page</p>}
      </div>
    </section>
  )
}

/** What to change on the page, when the clicks say so. */
function Tip({ page, slug, perLink }: { page: LinkPage; slug: string; perLink: Record<string, number> }) {
  const { buttons } = visibleLinks(page)
  const tip = linkTip(buttons.map((l) => l.id), perLink)
  if (!tip) return null
  const title = buttons.find((l) => l.id === tip.id)!.title
  return (
    <p className="lnk-tip">
      <ArrowUp aria-hidden data-kind={tip.kind} />
      <span>
        {tip.kind === "move-up" ? (
          <>
            <b>{title}</b> gets the most clicks but is not first. Move it to the top.
          </>
        ) : (
          <>
            Nobody opened <b>{title}</b> in this time. Give it a clearer title, or take it off.
          </>
        )}{" "}
        <Link href={editorFor(slug)}>Edit links</Link>
      </span>
    </p>
  )
}

/** Clicks per link in page order, so the order itself can be judged, then clicks on links that are off or gone. */
function openedOn(page: LinkPage, perLink: Record<string, number>): OpenedRow[] {
  const { buttons, icons } = visibleLinks(page)
  const links = [...buttons, ...icons]
  const removed = Object.entries(perLink).reduce((n, [id, hits]) => n + (page.links.some((l) => l.id === id) ? 0 : hits), 0)
  return [
    ...links.map((l) => ({ id: l.id, title: l.title, hits: perLink[l.id] ?? 0 })),
    ...page.links.filter((l) => perLink[l.id] && !links.some((x) => x.id === l.id)).map((l) => ({ id: l.id, title: `${l.title || guessTitle(l.url)} (switched off)`, hits: perLink[l.id]! })),
    ...(removed ? [{ id: "removed", title: "Links you removed or pointed elsewhere", hits: removed }] : []),
  ]
}

function Stats({ links, url, first }: { links: DashboardLinks; url: string; first: string }) {
  const { page, slug } = links
  return (
    <StatsPanel
      first={first}
      what="link page"
      stats={links.stats}
      opened={(perLink) => openedOn(page, perLink)}
      openedTitle="Clicks for each link"
      openedEmpty="No links on the page yet."
      nameOf={(id) => {
        const l = page.links.find((x) => x.id === id)
        return l ? l.title || guessTitle(l.url) : null
      }}
      tip={(perLink) => <Tip page={page} slug={slug} perLink={perLink} />}
      empty={
        <>
          <p>
            <b>No visits in this time.</b> Put your link in the bio people already read: Instagram, LinkedIn or your email signature. Your own visits are not counted.
          </p>
          {links.published ? <CopyLink url={url} /> : null}
        </>
      }
      csv={`/api/link-page/stats${slug ? `?page=${slug}` : ""}`}
    />
  )
}

/** The Links folder: one link page at a time, laid out like a site, with its card and tools beside its stats. */
export function LinksFolder({ pages, limit, origin, first }: { pages: DashboardLinks[]; limit: number; origin: string; first: string }) {
  const router = useRouter()
  const [chosen, setChosen] = useState("")
  const [asking, setAsking] = useState(false)
  const [tool, setTool] = useState<"stats" | "preview">("stats")
  const links = pages.find((p) => p.slug === chosen) ?? pages[0]
  if (!links) return <div className="sx"><FirstLinks /></div>
  const { page, handle, slug, published } = links
  const edit = editorFor(slug)
  const path = pagePath(handle, slug)
  const url = `${origin}${path}`
  const { buttons, icons } = visibleLinks(page)
  const shown = buttons.length + icons.length
  const full = pages.filter((p) => p.slug).length >= limit - 1

  async function remove() {
    setAsking(false)
    const res = await fetch(`/api/link-page?page=${slug}`, { method: "DELETE" }).catch(() => null)
    if (!res?.ok) return toast.error("The page was not deleted. Try again.")
    // Its draft in this browser would otherwise bring the page back at the next visit to the Studio.
    try {
      localStorage.removeItem(`dossier_tool_bio_page_${slug}`)
      localStorage.removeItem(`dossier_tool_bio_page_${slug}_base`)
    } catch {
      /* storage blocked: there is no draft to clear */
    }
    toast.success("Page deleted.")
    setChosen("")
    router.refresh()
  }

  return (
    <div className="sx">
      {pages.length > 1 ? (
        <div role="radiogroup" aria-label="Link page" className="dash-seg lnk-pages">
          {pages.map((p) => (
            <button key={p.slug} type="button" role="radio" aria-checked={p === links} onClick={() => setChosen(p.slug)}>
              {p.slug ? `/${p.slug}` : "Main page"}
            </button>
          ))}
        </div>
      ) : null}
      <div className="sx-bar">
        <p className="sx-count">
          {count(shown, "link")} on the page{page.links.length > shown ? `, ${page.links.length - shown} hidden` : ""}
        </p>
        {full ? (
          <button type="button" className="sx-btn ml-auto" onClick={() => openUpgrade("link_page_limit")}>
            New page
          </button>
        ) : (
          <Link href={`${LINKS_EDITOR}#new-page`} className="sx-btn ml-auto">
            New page
          </Link>
        )}
        <Link href={edit} className="dsh-new" data-mi>
          <MotionIcon name="plus" className="size-[1.125rem]" />
          Add a link
        </Link>
      </div>
      <div className="sx-stage">
        <aside className="sx-side" aria-label="Your link page: address and tools">
          <div className="sx-id" style={{ ...groundOf(page), boxShadow: "inset 0 0 0 1px rgb(11 11 12 / 0.1)" }}>
            <h2 className="sx-name">{page.name || `@${handle}`}</h2>
            {page.bio ? <p className="sx-job">{page.bio}</p> : null}
            <p className="sx-url">
              {published ? <span className="dsh-live" aria-hidden /> : null}
              <span className="sr-only">{published ? "Live at " : "Offline: "}</span>
              <span className="truncate">{published ? url.replace(/^https?:\/\//, "") : "Offline"}</span>
            </p>
          </div>
          <div className="sx-acts">
            <Link href={published ? edit : `${edit}#lb-publish`} className="sx-btn sx-btn-ink" data-mi>
              <MotionIcon name="pen" />
              {published ? "Edit page" : "Edit and publish"}
            </Link>
            {published ? (
              <>
                <CopyLink url={url} />
                <a href={path} target="_blank" rel="noopener noreferrer" className="sx-btn sx-btn-icon" aria-label="Open the page in a new tab">
                  <MotionIcon name="open" />
                </a>
              </>
            ) : null}
          </div>
          <ul className="sx-tools">
            {TOOLS.map((t) => (
              <li key={t.id}>
                <button type="button" className="sx-tool" aria-pressed={tool === t.id} aria-controls="lnk-view" onClick={() => {
                    setTool(t.id)
                    // Stacked layout: the view is below the card, so bring it up.
                    if (matchMedia("(max-width: 63.99rem)").matches) requestAnimationFrame(() => document.getElementById("lnk-view")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }))
                  }} data-mi>
                  <span className="sx-tool-icon" aria-hidden>
                    <MotionIcon name={t.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b>{t.label}</b>
                    <span>{t.sub}</span>
                  </span>
                </button>
              </li>
            ))}
            <li>
              <a className="sx-tool" href={`${LINKS_HOME}/qr-code#link=${encodeURIComponent(url)}`} target="_blank" rel="noopener" data-mi>
                <span className="sx-tool-icon" aria-hidden>
                  <MotionIcon name="qr" />
                </span>
                <span className="min-w-0 flex-1">
                  <b>QR code</b>
                  <span>20 designs, free to download</span>
                </span>
              </a>
            </li>
          </ul>
          <p className="sx-meta">Updated {day(links.updatedAt)}. Days follow UTC time.</p>
          {slug ? (
            <button type="button" className="lnk-del" onClick={() => setAsking(true)}>
              Delete this page
            </button>
          ) : null}
          <ConfirmDialog
            open={asking}
            onOpenChange={setAsking}
            title={`Delete ${path}?`}
            body="The page goes offline and its visit and click counts are erased. This cannot be undone."
            confirmLabel="Delete page"
            onConfirm={() => void remove()}
          />
        </aside>
        <section id="lnk-view" className="sx-view" aria-label={TOOLS.find((t) => t.id === tool)!.label}>
          {tool === "stats" ? <FolderPanel title="Visits & clicks" icon="chart" front="#c61f36"><Stats key={slug} links={links} url={url} first={first} /></FolderPanel> : <div className="sx-screen"><Phone page={page} handle={handle} avatarUrl={links.avatarUrl} credit={links.credit} /></div>}
        </section>
      </div>
    </div>
  )
}
