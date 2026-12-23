import type { ReactNode } from "react"

import type { PortfolioSectionType } from "@/types/dossier"

export type NavItem = { href: string; label: string; type: PortfolioSectionType }

type Props = {
  /** No nav when navStyle is "none" or only one destination exists. */
  nav: NavItem[] | null
  name: string
  role: string
  /** A theme's own nav, drawn instead of the bar. */
  themedNav?: ReactNode
  children: ReactNode
}

/** The side menu of every look. A plain <details>, so it opens without a script; `navigation.ts` does the rest. */
export function Drawer({ items, label = "Menu", icons }: { items: NavItem[]; label?: string; icons?: Record<PortfolioSectionType, ReactNode> }) {
  return (
    <details className="th-drawer" data-th-drawer="">
      <summary>
        <span className="th-drawer__open">{label}</span>
        <span className="th-drawer__close">Close</span>
      </summary>
      <nav aria-label="Menu">
        <ul>
          {items.map((it) => (
            <li key={it.href}>
              <a href={it.href} data-th-spy="">
                {icons ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    {icons[it.type]}
                  </svg>
                ) : null}
                {it.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  )
}

/**
 * Pure shell for all three layouts (stack / rail / wide are CSS, keyed by data-pf-shell on the root).
 * Nav is built from the sections that render. Narrow widths get the Drawer.
 */
export function PortfolioShell({ nav, name, role, themedNav, children }: Props) {
  return (
    <div className="pf-shell">
      {nav && themedNav ? (
        themedNav
      ) : nav ? (
        // Past 7 links a top bar runs off the edge: wide layouts keep the Menu instead (the side rail lists them all).
        <header className="pf-nav" {...(nav.length > 7 ? { "data-pf-many": "" } : {})}>
          <div className="pf-wrap pf-nav__in">
            <div className="pf-nav__id">
              <a className="pf-nav__brand" href="#pf-top">
                {name}
              </a>
              {role ? <p className="pf-nav__role">{role}</p> : null}
            </div>
            <nav className="pf-nav__links" aria-label="Portfolio sections">
              <ul>
                {nav.map((it) => (
                  <li key={it.href}>
                    <a className="pf-nav__link" href={it.href} data-th-spy="">
                      {it.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <Drawer items={nav} />
          </div>
        </header>
      ) : null}
      {/* the host page owns <main>; this is the skip-link target */}
      <div className="pf-main" id="pf-content">
        {children}
      </div>
    </div>
  )
}
