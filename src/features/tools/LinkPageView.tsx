import type { CSSProperties, ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"

import { DossierCredit } from "@/components/portfolio/DossierCredit"
import { siteConfig } from "@/config/site"
import { linksFonts } from "@/features/links/fonts"
import { BrandIcon } from "@/features/tools/BrandIcon"
import { RemoteImage } from "@/features/tools/LinkPageClient"
import { displayUrl, FIELD_TINTS, safeImageUrl, THEMES, visibleLinks, type LinkPage } from "@/features/tools/linkPage"

/** Backlinks from a published page, tagged so first-touch attribution (dx_src) records the page it came from. */
export function linkCreditHref(handle?: string | null, path = "/links") {
  const p = new URLSearchParams({
    utm_source: "linkinbio",
    utm_medium: "badge",
    utm_campaign: "made_with",
  })
  if (handle) p.set("ref", handle)
  return `${siteConfig.url}${path}?${p.toString()}`
}

type Props = {
  page: LinkPage
  handle?: string | null
  /** The account photo, used when the photo is on and no photo URL was given. */
  avatarUrl?: string | null
  /** Top-right slot: the share button on the public page. */
  action?: ReactNode
  /** In the editor preview links do not navigate away from the editor. */
  preview?: boolean
  /** The public page: fill the viewport. */
  full?: boolean
  /** Show the "Made with Dossier" badge (free plans). */
  credit?: boolean
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")

/**
 * The link-in-bio page itself. The editor's preview and /l/<username> both render this, so the preview is exactly
 * the published page. One markup for every look; each look is CSS on [data-theme], [data-face] and [data-style]
 * (link-page.css), and LinkPageMotion adds the one entrance all looks share.
 */
export function LinkPageView({ page, handle, avatarUrl, action, preview, full, credit = true }: Props) {
  const base = THEMES[page.theme] ?? THEMES.paper
  // Field takes its ground from the chosen tint; every other look ignores it.
  const tint = page.theme === "field" && page.tint ? FIELD_TINTS[page.tint] : null
  const t = tint
    ? { ...base, bg: tint.bg, ink: tint.ink, btnInk: tint.btnInk, mute: `color-mix(in srgb, ${tint.ink} 82%, transparent)`, line: `color-mix(in srgb, ${tint.ink} 28%, transparent)`, accent: tint.btnInk }
    : base
  const { buttons, icons } = visibleLinks(page)
  const vars = {
    "--lp-bg": t.bg,
    "--lp-ink": t.ink,
    "--lp-mute": t.mute,
    "--lp-btn": t.btn,
    "--lp-btn-ink": t.btnInk,
    "--lp-line": t.line,
    "--lp-accent": t.accent,
  } as CSSProperties
  const out = preview ? {} : { target: "_blank", rel: "noopener noreferrer me" }
  const Name = preview ? "p" : "h1"
  const name = page.name.trim() || "Your name"
  const initials = <span className="lp-photo lp-initials">{initialsOf(name)}</span>
  const photo = page.photo ? (safeImageUrl(page.photoUrl) ?? safeImageUrl(avatarUrl)) : null

  return (
    <div className={`${full ? "lp lp-full" : "lp"} ${linksFonts}`} style={vars} data-theme={page.theme} data-face={t.face} data-style={t.style} data-tint={tint ? page.tint : undefined}>
      <div className="lp-col">
        {handle || action ? (
          <div className="lp-head">
            <span className="lp-handle">{handle ? `@${handle}` : null}</span>
            {action}
          </div>
        ) : null}

        <div className="lp-card">
          <div className="lp-id" data-lp-rise>
            {photo ? <RemoteImage key={photo} src={photo} size={96} className="lp-photo" fallback={initials} eager /> : initials}
            {/* The editor preview sits inside a page that has its own h1. */}
            <Name className="lp-name">
              {/* Keyed: the entrance's SplitText rewrites this span's nodes, so a new name gets a fresh span from React. */}
              <span key={name} data-lp-name>
                {name}
              </span>
            </Name>
            {page.bio.trim() ? <p className="lp-bio" data-text={page.bio}>{page.bio}</p> : null}
          </div>

          {buttons.length ? (
            <ul className="lp-links">
              {buttons.map((l) => (
                <li key={l.id} data-lp-rise data-featured={l.featured || undefined}>
                  <a className="lp-btn" href={preview ? undefined : l.href} data-link={l.id} {...out}>
                    <span className="lp-ico" data-letter={(!l.platform && !l.favicon) || undefined} aria-hidden>
                      {l.platform ? (
                        <BrandIcon name={l.platform.key} />
                      ) : l.favicon ? (
                        <RemoteImage key={l.favicon} src={l.favicon} size={20} className="lp-favicon" fallback={l.title[0]?.toUpperCase()} />
                      ) : (
                        l.title[0]?.toUpperCase()
                      )}
                    </span>
                    <span className="lp-txt">
                      <span className="lp-t" data-label={l.title}>
                        <span>{l.title}</span>
                      </span>
                      <span className="lp-u">{displayUrl(l.href)}</span>
                    </span>
                    <ArrowUpRight className="lp-btn-arrow" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lp-empty">Links you add show here.</p>
          )}

          {icons.length ? (
            <ul className="lp-icons" aria-label="Profiles" data-lp-rise>
              {icons.map((l) => (
                <li key={l.id}>
                  <a className="lp-icon" href={preview ? undefined : l.href} data-link={l.id} aria-label={l.title} title={l.title} {...out}>
                    <BrandIcon name={l.platform!.key} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {/* The portfolio's "Made with" floater, in Links' name and three-lane mark, pointed back at Links. Off on paid plans. */}
      {credit ? (
        <DossierCredit
          href={preview ? "#" : linkCreditHref(handle)}
          label="Made with Links: make your own link page, free"
          name="Links"
          mark={
            <g className="pf-float__mark" style={{ fill: "none" }} strokeWidth="3.4" strokeLinecap="round" transform="translate(7.5 7.5) scale(0.8)">
              <path d="M3.5 3.5V16a14 14 0 0 0 14 14h11" />
              <path d="M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11" />
              <path d="M16.5 3.5V16a1 1 0 0 0 1 1h11" />
            </g>
          }
          onClick={preview ? () => {} : undefined}
        />
      ) : null}
    </div>
  )
}
