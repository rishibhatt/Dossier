"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowUpRight, Check, Plus, Search } from "lucide-react"

import { CopyLink } from "@/app/(dashboard)/dashboard/CopyLink"
import { FolderPanel } from "@/app/(dashboard)/dashboard/FolderPanel"
import { DocLibrary } from "@/app/(dashboard)/dashboard/DocLibrary"
import { DashboardNudges } from "@/app/(dashboard)/dashboard/DashboardNudges"
import { LinksFolder, type DashboardLinks } from "@/app/(dashboard)/dashboard/LinksFolder"
import { ShareSiteCard } from "@/app/(dashboard)/dashboard/ShareSiteCard"
import { SiteSearch } from "@/app/(dashboard)/dashboard/SiteSearch"
import { StatsPanel } from "@/app/(dashboard)/dashboard/StatsPanel"
import { SiteSettings } from "@/app/(dashboard)/dashboard/SiteSettings"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { LookShot } from "@/components/marketing/LookShot"
import { UploadSlot } from "@/components/marketing/UploadSlot"
import { openUpgrade } from "@/features/billing/useUpgrade"
import { FeedbackCard } from "@/features/feedback/FeedbackCard"
import { MakerNoteOnce } from "@/features/feedback/MakerNote"
import { LINKS_EDITOR } from "@/features/links/content"
import { openedName, weekLine, type LinkPageSummary } from "@/features/links/stats"
import { platformName } from "@/features/tools/linkPage"
import type { ShareFacts } from "@/features/studio/share/postDraft"
import type { PlanId } from "@/lib/billing/plans"
import { PLAN_CARDS } from "@/lib/billing/pricing"
import { ROUTES } from "@/lib/constants/routes"
import { OWN_SITES_KEY } from "@/lib/analytics"
import { googleFontsHref } from "@/lib/design/googleFonts"
import { firstName } from "@/lib/firstName"
import type { SiteSeo } from "@/lib/portfolio/siteSeo"

export type SiteLook = { bg: string; text: string; font: string }

export type DashboardSite = {
  slug: string
  path: string
  /** Dev only: what the preview frame loads when `path` has nothing to show locally. */
  preview?: string
  title: string
  job: string | null
  look: SiteLook
  facts: ShareFacts
  updatedAt: string
  indexable: boolean
  week: number
  month: number
  /** Visits per day for the last 14 days, oldest first. Null outside Pro. */
  days: number[] | null
  /** One per period the plan includes, as on link pages. */
  stats: LinkPageSummary[]
  seo: SiteSeo
  hasPhoto: boolean
}

type DocRow = { id: string; title: string; updatedAt: string }

export type DashboardHomeProps = {
  plan: PlanId
  planExpiresAt: string | null
  siteLimit: number
  /** Null means no cap. */
  resumeLimit: number | null
  letterLimit: number | null
  shuffles: { used: number | null; limit: number }
  origin: string
  sites: DashboardSite[]
  resumes: DocRow[]
  letters: DocRow[]
  /** The account's one link page; null until it is first saved. */
  links: DashboardLinks[]
  linkLimit: number
  /** The account holder's name; empty when unknown. */
  name: string
  /** They have not answered the feedback question yet, and it can be saved. */
  askFeedback: boolean
}

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })
const day = (iso: string) => dateFormat.format(new Date(iso))

const TOOLS: { id: "stats" | "share" | "search" | "settings"; label: string; sub: string; icon: MotionIconName }[] = [
  { id: "stats", label: "Visits & clicks", sub: "Countries, sources, what they open", icon: "chart" },
  { id: "share", label: "Share", sub: "Post, QR code, share card", icon: "link" },
  { id: "search", label: "Search & previews", sub: "How it shows in Google", icon: "search" },
  { id: "settings", label: "Settings", sub: "Take the site offline", icon: "settings" },
]
type Tool = "preview" | (typeof TOOLS)[number]["id"]

const MAKE: { label: string; sub: string; href: string; icon: MotionIconName; tint: string; ink: string }[] = [
  { label: "Resume PDF", sub: "Pick a layout, download", href: ROUTES.resumeNew, icon: "file", tint: "#ffd84a", ink: "#0b0b0c" },
  { label: "Cover letter", sub: "Written for one job ad", href: ROUTES.coverLetterNew, icon: "mail", tint: "#c3cde0", ink: "#0b0b0c" },
  { label: "Link in bio", sub: "One link for your profiles", href: LINKS_EDITOR, icon: "link", tint: "#ffb7da", ink: "#2a0716" },
  { label: "ATS scan", sub: "Test a resume for a job", href: `${ROUTES.tools}/ats-checker`, icon: "scan", tint: "#2148d9", ink: "#ffffff" },
]

/** Nothing published yet: one job, upload the resume. */
function FirstSite() {
  return (
    <section className="dash-first">
      <div className="relative z-10">
        <h1 className="dash-title">Let&rsquo;s make your website</h1>
        <p className="mt-4 max-w-[34ch] text-lg">Upload your resume. Dossier writes the first version, you change what you like, then publish the link.</p>
        <UploadSlot id="first" className="mt-8" />
        <p className="mt-8 max-w-[40ch]">
          No file? On LinkedIn press <b className="font-semibold">More</b>, then <b className="font-semibold">Save to PDF</b>, and upload that.
        </p>
      </div>
      <div className="dash-first-phones" aria-hidden>
        <LookShot id="true-north" device="phone" sizes="240px" />
        <LookShot id="sugar-rush" device="phone" sizes="240px" priority />
      </div>
    </section>
  )
}

/** The live site at true width, scaled into the canvas; not clickable, so looking at it never counts as a visit. */
function LiveFrame({ src, title, device }: { src: string; title: string; device: "desktop" | "phone" }) {
  const box = useRef<HTMLDivElement>(null)
  const width = device === "desktop" ? 1280 : 390
  useEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => el.style.setProperty("--k", String(Math.min(1, el.clientWidth / width)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={box} className="dsh-frame" data-device={device}>
      <iframe key={src + device} src={src} title={`Preview of ${title}`} loading="lazy" tabIndex={-1} style={{ width }} />
    </div>
  )
}

/** One site: the live preview (or the tool picked) on the left, its card on the right: who, link, actions, visits, tools. */
function SiteStage({ site, origin, first }: { site: DashboardSite; origin: string; first: string }) {
  const [tool, setTool] = useState<Tool>("preview")
  const [device, setDevice] = useState<"desktop" | "phone">("desktop")
  const url = `${origin}${site.path}`
  const open = TOOLS.find((t) => t.id === tool)
  const max = Math.max(1, ...(site.days ?? []))
  return (
    <div className="sx-stage">
      <aside className="sx-side" aria-label={`${site.title}: link, visits and tools`}>
        <div className="sx-id" style={{ background: site.look.bg, color: site.look.text }}>
          <h2 className="sx-name" style={{ fontFamily: site.look.font ? `"${site.look.font}", var(--site-display)` : undefined }}>
            {site.title}
          </h2>
          {site.job ? <p className="sx-job">{site.job}</p> : null}
          <p className="sx-url">
            <span className="dsh-live" aria-hidden />
            <span className="sr-only">Live at </span>
            <span className="truncate">{url.replace(/^https?:\/\//, "")}</span>
          </p>
        </div>

        <div className="sx-acts">
          <Link href={`${ROUTES.build}?site=${encodeURIComponent(site.slug)}`} className="sx-btn sx-btn-ink" data-mi>
            <MotionIcon name="pen" />
            Edit site
          </Link>
          <CopyLink url={url} />
          <a href={site.path} target="_blank" rel="noopener noreferrer" className="sx-btn sx-btn-icon" aria-label="Open the site in a new tab">
            <MotionIcon name="open" />
          </a>
        </div>

        <div className="sx-stats">
          <p>
            <b>{site.week}</b>
            <span>visits, 7 days</span>
          </p>
          <p>
            <b>{site.month}</b>
            <span>visits, 30 days</span>
          </p>
          {site.days ? (
            <div className="sx-bars" role="img" aria-label={`Visits per day, last 14 days, oldest first: ${site.days.join(", ")}`}>
              {site.days.map((n, i) => (
                <span key={i} style={{ height: `${Math.max(8, (n / max) * 100)}%`, opacity: n ? 1 : 0.18 }} />
              ))}
            </div>
          ) : (
            <Link href={ROUTES.billing} className="sx-more">
              Day by day on Pro
            </Link>
          )}
        </div>

        <ul className="sx-tools">
          {TOOLS.map((t) => (
            <li key={t.id}>
              <button type="button" className="sx-tool" aria-pressed={tool === t.id} aria-controls={`${site.slug}-view`} onClick={() => {
                  setTool(tool === t.id ? "preview" : t.id)
                  // Stacked layout: the tool opens below the card, so bring it into view.
                  if (matchMedia("(max-width: 63.99rem)").matches) requestAnimationFrame(() => document.getElementById(`${site.slug}-view`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }))
                }} data-mi>
                <span className="sx-tool-icon" aria-hidden>
                  <MotionIcon name={t.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <b>{t.label}</b>
                  <span>{t.sub}</span>
                </span>
                <MotionIcon name="out" className="sx-tool-go" />
              </button>
            </li>
          ))}
        </ul>
        <p className="sx-meta">
          {site.indexable ? "Shown in Google" : "Link only, hidden from Google"} · Updated {day(site.updatedAt)}
        </p>
      </aside>

      <section id={`${site.slug}-view`} className="sx-view" aria-label={open ? open.label : "Preview"}>
        {open ? (
          <FolderPanel key={open.id} title={open.label} icon={open.icon} front="#2148d9" onBack={() => setTool("preview")}>
            {tool === "stats" ? (
              <StatsPanel
                first={first}
                what="site"
                stats={site.stats}
                opened={(perLink) => Object.entries(perLink).sort((a, b) => b[1] - a[1]).map(([id, hits]) => ({ id, title: openedName(id), hits, icon: platformName(id) ? id : undefined }))}
                openedTitle="What people opened"
                openedEmpty="Nobody has opened a link in this time. Email, phone, profiles and project links all count here."
                nameOf={openedName}
                empty={
                  <>
                    <p>
                      <b>No visits in this time.</b> Add the link to your LinkedIn profile, your resume and your email signature. Your own visits are not counted.
                    </p>
                    <CopyLink url={url} />
                  </>
                }
                csv={`/api/link-page/stats?site=${encodeURIComponent(site.slug)}`}
                chart={site.days !== null}
              />
            ) : null}
            {tool === "share" ? <ShareSiteCard origin={origin} path={site.path} slug={site.slug} facts={site.facts} /> : null}
            {tool === "search" ? (
              <SiteSearch slug={site.slug} url={url} seo={site.seo} indexable={site.indexable} hasPhoto={site.hasPhoto} fallback={{ title: site.facts.name || "Portfolio", description: site.facts.role ? `${site.facts.name}, ${site.facts.role}.` : `${site.facts.name}'s portfolio.` }} />
            ) : null}
            {tool === "settings" ? <SiteSettings slug={site.slug} /> : null}
          </FolderPanel>
        ) : (
          <div className="sx-screen">
            <div role="radiogroup" aria-label="Preview size" className="sx-seg">
              {(["desktop", "phone"] as const).map((d) => (
                <button key={d} type="button" role="radio" aria-checked={device === d} onClick={() => setDevice(d)}>
                  <MotionIcon name={d} />
                  {d === "desktop" ? "Desktop" : "Phone"}
                </button>
              ))}
            </div>
            <LiveFrame src={site.preview ?? site.path} title={site.title} device={device} />
          </div>
        )}
      </section>
    </div>
  )
}

/** A site to pick: a small card in the site's own colours and face. */
function SitePick({ site, on, pick }: { site: DashboardSite; on: boolean; pick: () => void }) {
  return (
    <li>
      <button type="button" className="sx-pick" aria-pressed={on} onClick={pick} style={{ background: site.look.bg, color: site.look.text }}>
        <b style={{ fontFamily: site.look.font ? `"${site.look.font}", var(--site-display)` : undefined }}>{site.title}</b>
        <span>
          {site.week} {site.week === 1 ? "visit" : "visits"} this week
        </span>
        {on ? <Check className="sx-pick-on" aria-hidden /> : null}
      </button>
    </li>
  )
}

type Folder = "sites" | "resumes" | "letters" | "links"
const FOLDERS: { id: Folder; title: string; one: string; band: string; front: string; ink: string; sub: string }[] = [
  { id: "sites", title: "Sites", one: "site", band: "linear-gradient(140deg, #ffb7da 0%, #c3cde0 55%, #2148d9 100%)", front: "#2148d9", ink: "#ffffff", sub: "Edit, share, see visits" },
  { id: "resumes", title: "Resumes", one: "resume", band: "linear-gradient(140deg, #ffd84a 0%, #ffb7da 100%)", front: "#ffffff", ink: "#0b0b0c", sub: "PDFs, free to download" },
  { id: "letters", title: "Cover letters", one: "letter", band: "linear-gradient(140deg, #c3cde0 0%, #6f8f7f 45%, #14432f 100%)", front: "#0b0b0c", ink: "#ffffff", sub: "One for every job ad" },
  { id: "links", title: "Links", one: "link page", band: "linear-gradient(140deg, #ffb7da 0%, #e8344a 60%, #160c10 100%)", front: "#c61f36", ink: "#ffffff", sub: "Your bio link, visits, clicks" },
]

/** The open folder lives in the URL hash, so the browser Back button closes it. */
function useFolder(): [Folder | null, (f: Folder | null) => void] {
  const [open, setOpen] = useState<Folder | null>(null)
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1)
      setOpen(FOLDERS.some((f) => f.id === h) ? (h as Folder) : null)
    }
    read()
    addEventListener("hashchange", read)
    return () => removeEventListener("hashchange", read)
  }, [])
  const go = (f: Folder | null) => {
    if (f) location.hash = f
    else history.pushState(null, "", location.pathname + location.search), setOpen(null)
    window.scrollTo({ top: 0 })
  }
  return [open, go]
}

/**
 * A folder card (after the "Card — Folder" reference): a colour band behind, a front panel with a tab, the count,
 * and on hover the folder's own contents peek out from inside.
 */
function FolderCard({ f, count, peek, onOpen }: { f: (typeof FOLDERS)[number]; count: number; peek: { label: string; bg: string; ink: string }[]; onOpen: () => void }) {
  return (
    <li>
      <button type="button" className="dsh-folder" aria-label={`${f.title}: ${count ? count : "none yet"}`} style={{ "--band": f.band, "--front": f.front, "--fink": f.ink } as React.CSSProperties} onClick={onOpen}>
        <span className="dsh-folder-band" aria-hidden />
        <span className="dsh-folder-peek" aria-hidden>
          {peek.slice(0, 3).reverse().map((p, i, all) => (
            <span key={i} style={{ background: p.bg, color: p.ink, "--i": all.length - 1 - i } as React.CSSProperties}>
              {i === all.length - 1 ? p.label : null}
            </span>
          ))}
        </span>
        <span className="dsh-folder-front">
          <svg className="dsh-folder-tab" viewBox="0 0 40 22" preserveAspectRatio="xMinYMax meet" aria-hidden focusable="false">
            <path d="M0 22C11 22 13 0 26 0H40V22Z" />
          </svg>
          {count ? <span className="dsh-folder-n">{count}</span> : <Plus className="dsh-folder-plus" aria-hidden />}
          {count ? <ArrowUpRight className="dsh-folder-go" aria-hidden /> : null}
          <span className="dsh-folder-copy">
            <b>{f.title}</b>
            <span>{count ? f.sub : `Make your first ${f.one}`}</span>
          </span>
        </span>
      </button>
    </li>
  )
}

export function DashboardHome({ plan, planExpiresAt, siteLimit, resumeLimit, letterLimit, shuffles, origin, sites, resumes, letters, links, linkLimit, name, askFeedback }: DashboardHomeProps) {
  const router = useRouter()
  const card = PLAN_CARDS.find((p) => p.id === plan)!
  const atLimit = sites.length >= siteLimit
  const fonts = sites.map((s) => s.look.font).filter(Boolean)
  const first = sites[0]
  const person = name || first?.facts.name || ""
  const me = firstName(person)
  const week = (all: { stats: LinkPageSummary[] }[]) => (all.length ? all.reduce((n, x) => n + (x.stats.find((s) => s.days === 7)?.visits ?? 0), 0) : null)
  const line = weekLine(me, week(sites), week(links))
  const [open, setOpen] = useFolder()
  const [chosen, setChosen] = useState(first?.slug ?? "")
  const [query, setQuery] = useState("")
  const site = sites.find((s) => s.slug === chosen) ?? first
  const slugs = sites.map((s) => s.slug).join(",")
  useEffect(() => {
    try {
      localStorage.setItem(OWN_SITES_KEY, slugs)
    } catch {
      /* storage blocked: signed-in visits are still left out by the server */
    }
  }, [slugs])
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? sites.filter((s) => `${s.title} ${s.job ?? ""} ${s.path}`.toLowerCase().includes(q)) : sites
  }, [sites, query])

  const newSite = () =>
    atLimit
      ? openUpgrade("portfolio_limit", { plan, secondary: plan === "pro" ? undefined : { label: "Build one to replace my site", href: ROUTES.build } })
      : router.push(ROUTES.build)

  const counts = { sites: sites.length, resumes: resumes.length, letters: letters.length, links: links.length }
  const paper = (t: string) => ({ label: t, bg: "#ffffff", ink: "#0b0b0c" })
  const peeks = {
    sites: sites.map((x) => ({ label: x.title, bg: x.look.bg, ink: x.look.text })),
    resumes: resumes.map((r) => paper(r.title)),
    letters: letters.map((r) => paper(r.title)),
    links: links.flatMap((p) => p.page.links).map((l) => paper(l.title || l.url)),
  }
  const folder = FOLDERS.find((f) => f.id === open)

  return (
    <>
      {fonts.length ? <link rel="stylesheet" href={googleFontsHref(fonts)} precedence="default" /> : null}
      <FeedbackCard ask={askFeedback} hasSite={Boolean(first)} name={person} role={first?.facts.role ?? ""}>
        <DashboardNudges latest={first ? { slug: first.slug, updatedAt: first.updatedAt, latestJob: first.job } : null} resumeId={resumes[0]?.id ?? null} />
      </FeedbackCard>
      {first ? <MakerNoteOnce name={person} /> : null}

      {!folder ? (
        <div key="home" className="dsh-page">
          <h1 className="dsh-title">Your work</h1>
          {line ? <p className="dsh-line">{line}</p> : null}
          <ul className="dsh-folders" aria-label="Folders">
            {FOLDERS.map((f) => (
              <FolderCard key={f.id} f={f} count={counts[f.id]} peek={peeks[f.id]} onOpen={() => setOpen(f.id)} />
            ))}
          </ul>
          <nav aria-labelledby="make-h" className="dsh-make">
            <h2 id="make-h" className="dsh-make-h">
              Make something new
            </h2>
            <ul>
              {MAKE.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className="dsh-make-tile" data-mi style={{ "--tint": m.tint, "--tink": m.ink } as React.CSSProperties}>
                    <span className="dsh-make-icon" aria-hidden>
                      <MotionIcon name={m.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <b>{m.label}</b>
                      <span>{m.sub}</span>
                    </span>
                    <ArrowUpRight className="dsh-make-go" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-label="Your plan" className="dsh-plan">
            <span className="dsh-plan-name">{card.name} plan</span>
            <span className="dsh-plan-meta">
              {planExpiresAt ? `Until ${day(planExpiresAt)}. ` : ""}
              {sites.length} of {siteLimit} {siteLimit === 1 ? "site" : "sites"}. {shuffles.limit >= 100 ? "Unlimited shuffles." : `${shuffles.used ?? 0} of ${shuffles.limit} shuffles today.`}
            </span>
            <Link href={ROUTES.billing} className="dsh-plan-link">
              {plan === "free" ? "Remove the badge" : plan === "pro" ? "Plan details" : "See Pro"}
              <MotionIcon name="arrow" className="size-4" />
            </Link>
          </section>
        </div>
      ) : (
        <div key={folder.id} className="dsh-page">
          <div className="dsh-crumb">
            <button type="button" className="dsh-back" onClick={() => setOpen(null)}>
              <MotionIcon name="back" />
              All work
            </button>
            <span className="dsh-crumb-dot" style={{ background: folder.front === "#ffffff" ? "#ffb7da" : folder.front }} aria-hidden />
            <h1 className="dsh-h">{folder.title}</h1>
          </div>

          {folder.id === "sites" ? (
            <div className="sx">
              <div className="sx-bar">
                <p className="sx-count">
                  {sites.length} of {siteLimit} {siteLimit === 1 ? "site" : "sites"}
                </p>
                {sites.length > 5 ? (
                  <label className="dash-search">
                    <Search className="size-4" aria-hidden />
                    <span className="sr-only">Search your sites</span>
                    <input type="search" value={query} placeholder="Search sites" onChange={(e) => setQuery(e.target.value)} />
                  </label>
                ) : null}
                <button type="button" className="dsh-new ml-auto" onClick={newSite}>
                  <Plus className="size-[1.125rem]" aria-hidden />
                  New site
                </button>
              </div>
              {sites.length ? (
                <ul className="sx-picks" aria-label="Your sites">
                  {shown.map((s) => (
                    <SitePick key={s.slug} site={s} on={s.slug === site?.slug} pick={() => setChosen(s.slug)} />
                  ))}
                  {shown.length ? null : <li className="px-2 py-3 text-[var(--site-ink-2)]">Nothing called &ldquo;{query}&rdquo;.</li>}
                </ul>
              ) : null}
              {site ? <SiteStage key={site.slug} site={site} origin={origin} first={me} /> : <FirstSite />}
            </div>
          ) : folder.id === "links" ? (
            <LinksFolder pages={links} limit={linkLimit} origin={origin} first={me} />
          ) : (
            <div className="dsh-canvas mt-4">
              <div className="dsh-stage">
                <DocLibrary resumes={resumes} letters={letters} limits={{ resumes: resumeLimit, letters: letterLimit }} start={folder.id} />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
