import type { MouseEvent, ReactNode } from "react"

import { DOSSIER_LANES } from "@/lib/brand/mark"
import { siteConfig } from "@/config/site"

export type CreditMode = "free" | "none"

export function creditHref(slug?: string | null): string {
  const p = new URLSearchParams({ utm_source: "portfolio", utm_medium: "badge", utm_campaign: "made_with" })
  if (slug) p.set("ref", slug)
  return `${siteConfig.url}/?${p.toString()}`
}

type Props = {
  slug?: string | null
  /** Studio: open the upgrade sheet instead of following the link. */
  onClick?: () => void
  /** The link-in-bio page points the badge at its own tool. */
  href?: string
  label?: string
  /** A sub-brand's own mark (drawn on the tile) and name, e.g. Links. Defaults to Dossier's. */
  mark?: ReactNode
  name?: string
}

/**
 * "Made with Dossier" floater: a small paper pill pinned bottom-right of the portfolio (sticky inside the page,
 * so the studio canvas keeps it over the preview, not over the studio UI). Shows the full logo + wordmark on
 * load, tucks into the logo tile after a few seconds, opens again on hover or focus. It takes the site's own
 * surface, ink and body font (the --de-* tokens), so it matches every look and loads no brand font. Backlink with UTM tags. Pure, so it renders in the static export too.
 */
export function DossierCredit({ slug, onClick, href, label = "Made with Dossier: build your own portfolio", mark, name = "Dossier" }: Props) {
  const handle = onClick
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        onClick()
      }
    : undefined
  return (
    <div className="pf-float" data-dossier-credit="">
      <a href={href ?? creditHref(slug)} target="_blank" rel="noopener" onClick={handle} aria-label={label}>
        <svg className="pf-float__tile" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
          <rect width="40" height="40" rx="10" fill="currentColor" />
          {mark ?? (
            <g className="pf-float__mark" strokeWidth="4.2" strokeLinecap="round" transform="translate(7.5 7.5) scale(0.78)">
              {/* fill="none" on each lane: the badge CSS fills the first path of a sub-brand mark. */}
              {DOSSIER_LANES.map((d) => (
                <path key={d} d={d} fill="none" />
              ))}
            </g>
          )}
        </svg>
        {/* Plain text in the site's own font and colours, so the badge belongs to whichever look it sits on. */}
        <span className="pf-float__label" aria-hidden="true">
          Made with <b>{name}</b>
        </span>
      </a>
    </div>
  )
}