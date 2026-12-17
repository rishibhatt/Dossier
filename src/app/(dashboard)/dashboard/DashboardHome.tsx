"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, Copy, ExternalLink, Monitor, Plus, Search, Smartphone } from "lucide-react"

import { DocLibrary } from "@/app/(dashboard)/dashboard/DocLibrary"
import { DashboardNudges } from "@/app/(dashboard)/dashboard/DashboardNudges"
import { ShareSiteCard } from "@/app/(dashboard)/dashboard/ShareSiteCard"
import { SiteSearch } from "@/app/(dashboard)/dashboard/SiteSearch"
import { SiteSettings } from "@/app/(dashboard)/dashboard/SiteSettings"
import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { LookShot } from "@/components/marketing/LookShot"
import { UploadSlot } from "@/components/marketing/UploadSlot"
import { openUpgrade } from "@/features/billing/useUpgrade"
import type { ShareFacts } from "@/features/studio/share/postDraft"
import type { PlanId } from "@/lib/billing/plans"
import { PLAN_CARDS } from "@/lib/billing/pricing"
import { ROUTES } from "@/lib/constants/routes"
import { googleFontsHref } from "@/lib/design/googleFonts"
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
}

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })
const day = (iso: string) => dateFormat.format(new Date(iso))

const TOOLS: { id: "preview" | "share" | "search" | "visits" | "settings"; label: string; icon: MotionIconName }[] = [
  { id: "preview", label: "Preview", icon: "layout" },
  { id: "share", label: "Share", icon: "link" },
  { id: "search", label: "Search & previews", icon: "search" },
  { id: "visits", label: "Visits", icon: "chart" },
  { id: "settings", label: "Settings", icon: "settings" },
]
type Tool = (typeof TOOLS)[number]["id"]

const MAKE: { label: string; href: string; icon: MotionIconName }[] = [
  { label: "Resume PDF", href: ROUTES.resumeNew, icon: "file" },
  { label: "Cover letter", href: ROUTES.coverLetterNew, icon: "mail" },
  { label: "Link in bio", href: `${ROUTES.tools}/link-in-bio`, icon: "link" },
  { label: "ATS scan", href: `${ROUTES.tools}/ats-checker`, icon: "scan" },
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

function Visits({ site }: { site: DashboardSite }) {
  const max = Math.max(1, ...(site.days ?? []))
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap gap-x-12 gap-y-4">
        <p>
          <span className="dash-count block">{site.week}</span>
          <span className="text-[var(--site-ink-2)]">visits in 7 days</span>
        </p>
        <p>
          <span className="dash-count block">{site.month}</span>
          <span className="text-[var(--site-ink-2)]">in 30 days</span>
        </p>
      </div>
      {site.days ? (
        <div className="flex h-32 w-full max-w-xl items-end gap-1.5" role="img" aria-label={`Visits per day, last 14 days, oldest first: ${site.days.join(", ")}`}>
          {site.days.map((n, i) => (
            <span key={i} className="flex-1 rounded-full bg-[var(--site-ink)]" style={{ height: `${Math.max(6, (n / max) * 100)}%`, opacity: n ? 1 : 0.12 }} />
          ))}
        </div>
      ) : (
        <p className="max-w-[34ch] text-[var(--site-ink-2)]">Pro shows visits day by day.</p>
      )}
    </div>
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

function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="ws-icon-btn"
      aria-label={copied ? "Link copied" : "Copy link"}
      title="Copy link"
      onClick={() =>
        void navigator.clipboard.writeText(url).then(() => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1800)
        }, () => undefined)
      }
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  )
}

/** One site on the canvas: its toolbar, then the tool chosen in the tabs, the live preview by default. */
function SiteStage({ site, origin }: { site: DashboardSite; origin: string }) {
  const [tool, setTool] = useState<Tool>("preview")
  const [device, setDevice] = useState<"desktop" | "phone">("desktop")
  const url = `${origin}${site.path}`
  return (
    <div className="dsh-stage">
      <div className="dsh-stage-bar">
        <div className="min-w-0">
          <h2 className="dsh-stage-title truncate">{site.title}</h2>
          <p className="flex min-w-0 items-center gap-2 text-[var(--site-ink-2)]">
            <span className="dsh-live" aria-hidden />
            <span className="sr-only">Live:</span>
            <span className="truncate">{url.replace(/^https?:\/\//, "")}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <CopyLink url={url} />
          <a href={site.path} target="_blank" rel="noopener noreferrer" className="ws-icon-btn" aria-label="Open the site in a new tab" title="Open the site">
            <ExternalLink className="size-4" aria-hidden />
          </a>
          <Link href={`${ROUTES.build}?site=${encodeURIComponent(site.slug)}`} className="site-btn site-btn-primary site-btn-sm ml-1" data-mi>
            <MotionIcon name="pen" className="size-4" />
            <span className="site-btn-label">Edit</span>
          </Link>
        </div>
      </div>

      <div className="dsh-tools" role="tablist" aria-label="Site tools">
        {TOOLS.map((t) => (
          <button key={t.id} type="button" role="tab" className="ws-tab" id={`${site.slug}-${t.id}`} aria-selected={tool === t.id} aria-controls={`${site.slug}-panel`} onClick={() => setTool(t.id)} data-mi>
            <MotionIcon name={t.icon} className="size-[1.125rem]" />
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${site.slug}-panel`} role="tabpanel" aria-labelledby={`${site.slug}-${tool}`} className="dsh-panel" data-tool={tool}>
        {tool === "preview" ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[var(--site-ink-2)]">
                {site.indexable ? "Shown in Google" : "Link only"} · Updated {day(site.updatedAt)} · {site.week} {site.week === 1 ? "visit" : "visits"} this week
              </p>
              <div role="radiogroup" aria-label="Preview size" className="ws-seg">
                {(["desktop", "phone"] as const).map((d) => (
                  <button key={d} type="button" role="radio" aria-checked={device === d} aria-label={d === "desktop" ? "Desktop preview" : "Phone preview"} onClick={() => setDevice(d)}>
                    {d === "desktop" ? <Monitor className="size-4" aria-hidden /> : <Smartphone className="size-4" aria-hidden />}
                  </button>
                ))}
              </div>
            </div>
            <LiveFrame src={site.preview ?? site.path} title={site.title} device={device} />
          </>
        ) : null}
        {tool === "share" ? <ShareSiteCard origin={origin} path={site.path} slug={site.slug} facts={site.facts} /> : null}
        {tool === "search" ? (
          <SiteSearch slug={site.slug} url={url} seo={site.seo} indexable={site.indexable} hasPhoto={site.hasPhoto} fallback={{ title: site.facts.name || "Portfolio", description: site.facts.role ? `${site.facts.name}, ${site.facts.role}.` : `${site.facts.name}'s portfolio.` }} />
        ) : null}
        {tool === "visits" ? <Visits site={site} /> : null}
        {tool === "settings" ? <SiteSettings slug={site.slug} /> : null}
      </div>
    </div>
  )
}

/** A site in the side list: its own colours and face as a swatch, then the name and visits. */
function SiteRow({ site, on, pick }: { site: DashboardSite; on: boolean; pick: () => void }) {
  return (
    <li>
      <button type="button" className="ws-row dsh-row" data-selected={on} aria-current={on || undefined} onClick={pick}>
        <span className="dsh-swatch" style={{ background: site.look.bg, color: site.look.text, fontFamily: site.look.font ? `"${site.look.font}", var(--site-display)` : undefined }} aria-hidden>
          {site.title.trim().charAt(0) || "D"}
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate font-semibold">{site.title}</span>
          <span className="block truncate text-[0.9375rem] text-[var(--site-ink-2)]">
            {site.week} {site.week === 1 ? "visit" : "visits"} this week
          </span>
        </span>
      </button>
    </li>
  )
}

/**
 * The signed-in home, built like the studio: a side panel to choose what to work on, a grey canvas that shows it.
 * Sites: the list on the side, the chosen site live on the canvas with its tools. Documents: the library on the canvas.
 * Takes plain data so `/dev/dashboard` can show it without an account.
 */
export function DashboardHome({ plan, planExpiresAt, siteLimit, resumeLimit, letterLimit, shuffles, origin, sites, resumes, letters }: DashboardHomeProps) {
  const router = useRouter()
  const card = PLAN_CARDS.find((p) => p.id === plan)!
  const atLimit = sites.length >= siteLimit
  const fonts = sites.map((s) => s.look.font).filter(Boolean)
  const first = sites[0]
  const [view, setView] = useState<"sites" | "docs">("sites")
  const [chosen, setChosen] = useState(first?.slug ?? "")
  const [query, setQuery] = useState("")
  const site = sites.find((s) => s.slug === chosen) ?? first
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? sites.filter((s) => `${s.title} ${s.job ?? ""} ${s.path}`.toLowerCase().includes(q)) : sites
  }, [sites, query])
  const docCount = resumes.length + letters.length

  const newSite = () =>
    atLimit
      ? openUpgrade("portfolio_limit", { plan, secondary: plan === "pro" ? undefined : { label: "Build one to replace my site", href: ROUTES.build } })
      : router.push(ROUTES.build)

  return (
    <>
      {fonts.length ? <link rel="stylesheet" href={googleFontsHref(fonts)} precedence="default" /> : null}
      <DashboardNudges latest={first ? { slug: first.slug, updatedAt: first.updatedAt, latestJob: first.job } : null} resumeId={resumes[0]?.id ?? null} />

      <div className="dsh">
        <aside className="dsh-side" aria-label="Your work">
          <div className="ws-tabs grid grid-cols-2" role="tablist" aria-label="Show">
            <button type="button" role="tab" className="ws-tab" aria-selected={view === "sites"} onClick={() => setView("sites")} data-mi>
              <MotionIcon name="globe" className="size-[1.125rem]" />
              Sites <span className="dsh-n">{sites.length}</span>
            </button>
            <button type="button" role="tab" className="ws-tab" aria-selected={view === "docs"} onClick={() => setView("docs")} data-mi>
              <MotionIcon name="file" className="size-[1.125rem]" />
              Documents <span className="dsh-n">{docCount}</span>
            </button>
          </div>

          {view === "sites" ? (
            <div className="mt-5 grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <h1 className="dsh-h">{sites.length === 1 ? "Your site" : "Your sites"}</h1>
                <button type="button" className="ws-quiet-btn" onClick={newSite}>
                  <Plus className="size-4" aria-hidden />
                  New site
                </button>
              </div>
              {sites.length > 5 ? (
                <label className="dash-search">
                  <Search className="size-4" aria-hidden />
                  <span className="sr-only">Search your sites</span>
                  <input type="search" value={query} placeholder="Search sites" onChange={(e) => setQuery(e.target.value)} />
                </label>
              ) : null}
              {sites.length ? (
                <ul className="ws-rows dsh-list">
                  {shown.map((s) => (
                    <SiteRow key={s.slug} site={s} on={s.slug === site?.slug} pick={() => (setChosen(s.slug), matchMedia("(max-width: 1023px)").matches && document.getElementById("dsh-canvas")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }))} />
                  ))}
                  {shown.length ? null : <li className="px-2 py-3 text-[var(--site-ink-2)]">Nothing called &ldquo;{query}&rdquo;.</li>}
                </ul>
              ) : (
                <p className="text-[var(--site-ink-2)]">No site yet. Upload your resume to make the first one.</p>
              )}
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              <h1 className="dsh-h">Your documents</h1>
              <p className="text-[var(--site-ink-2)]">Resumes and cover letters, each a PDF in the same design.</p>
              <div className="grid grid-cols-2 gap-2">
                <Link href={ROUTES.resumeNew} className="dsh-make" data-mi>
                  <MotionIcon name="file" />
                  New resume
                </Link>
                <Link href={ROUTES.coverLetterNew} className="dsh-make" data-mi>
                  <MotionIcon name="mail" />
                  New letter
                </Link>
              </div>
            </div>
          )}

          <div className="dsh-side-foot">
            <section aria-label="Your plan" className="dsh-plan">
              <p className="font-semibold">{card.name} plan</p>
              <p className="mt-1 text-[0.9375rem] text-[var(--site-ink-2)]">
                {planExpiresAt ? `Until ${day(planExpiresAt)}. ` : ""}
                {sites.length} of {siteLimit} {siteLimit === 1 ? "site" : "sites"}. {shuffles.limit >= 100 ? "Unlimited shuffles." : `${shuffles.used ?? 0} of ${shuffles.limit} shuffles today.`}
              </p>
              <Link href={ROUTES.billing} className="ws-quiet-btn mt-2 -ml-3.5">
                {plan === "free" ? "Remove the badge" : plan === "pro" ? "Plan details" : "See Pro"}
                <MotionIcon name="arrow" className="size-4" />
              </Link>
            </section>
            {view === "sites" ? (
              <nav aria-label="Make something else" className="grid grid-cols-2 gap-1">
                {MAKE.map((m) => (
                  <Link key={m.href} href={m.href} className="ws-quiet-btn !justify-start" data-mi>
                    <MotionIcon name={m.icon} className="size-[1.125rem]" />
                    {m.label}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        </aside>

        <section id="dsh-canvas" className="dsh-canvas scroll-mt-4" aria-label={view === "sites" ? "Site" : "Documents"}>
          {view === "docs" ? (
            <div className="dsh-stage">
              <DocLibrary resumes={resumes} letters={letters} limits={{ resumes: resumeLimit, letters: letterLimit }} />
            </div>
          ) : site ? (
            <SiteStage key={site.slug} site={site} origin={origin} />
          ) : (
            <FirstSite />
          )}
        </section>
      </div>
    </>
  )
}
