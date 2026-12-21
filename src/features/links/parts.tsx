import Link from "next/link"
import type { ReactNode } from "react"

import { Wordmark } from "@/components/marketing/primitives"
import { LINKS_EDITOR, LINKS_HOME, PROFESSIONS, RIVALS } from "@/features/links/content"
import { ClaimForm, SlideClaim } from "@/features/links/LinksClient"

/**
 * Dossier Links' own identity, apart from Dossier's black-and-white site: Links red, Bricolage Grotesque, and a
 * logotype whose i is a link button (the dot is a pill). Signed with Dossier's real signature wordmark.
 */

/** The logotype: "links", the dot over the i drawn as a pill, the same shape as every button on a link page. */
/** Text that swaps letter by letter when its link is hovered. Screen readers get the word once. */
export function Swap({ text }: { text: string }) {
  return (
    <>
      <span className="lk-swap" aria-hidden>
        {[...text].map((c, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  )
}

/**
 * The Links mark: three lanes that run down and turn right together, an "l" drawn as three link rows heading
 * somewhere. On hover a pulse runs along the lanes, one after another.
 */
export function LinksMark({ className }: { className?: string }) {
  return (
    <svg className={`lk-mark ${className ?? ""}`} viewBox="0 0 32 32" aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round">
        <path d="M3.5 3.5V16a14 14 0 0 0 14 14h11" />
        <path d="M10 3.5V16a7.5 7.5 0 0 0 7.5 7.5h11" />
        <path d="M16.5 3.5V16a1 1 0 0 0 1 1h11" />
      </g>
    </svg>
  )
}

export function LinksLogo({ className }: { className?: string }) {
  return (
    <span className={`lk-logo ${className ?? ""}`}>
      <LinksMark />
      <span className="lk-logo-word">links</span>
    </span>
  )
}

/** Three floating pills: page links on the left, the logo in the middle, log in and start on the right. */
export function LinksHeader() {
  return (
    <header className="lk-header">
      <div className="lk-bar">
        <nav aria-label="Links" className="lk-head-pill lk-head-l">
          <Link href={`${LINKS_HOME}/templates`}>
            <Swap text="Templates" />
          </Link>
          <Link href={LINKS_EDITOR}>
            <Swap text="Studio" />
          </Link>
          <Link href={`${LINKS_HOME}/vs/linktree`}>
            <Swap text="Compare" />
          </Link>
        </nav>
        <Link href={LINKS_HOME} aria-label="Links by Dossier, home" className="lk-head-pill lk-head-home">
          <LinksLogo />
        </Link>
        <div className="lk-head-pill lk-head-r">
          <Link href="/login" className="lk-head-login">
            <Swap text="Log in" />
          </Link>
          <Link href={LINKS_EDITOR} className="lk-btn lk-btn-sm">
            Start free
          </Link>
        </div>
      </div>
    </header>
  )
}

export function LinksFooter() {
  const col = (title: string, items: [string, string][]) => (
    <div>
      <p className="lk-foot-h">{title}</p>
      <ul>
        {items.map(([label, href]) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <footer className="lk-footer">
      <div className="lk-wrap">
        {/* "Claim your handle" (cta.gallery): the address itself is the call to action, in a field with marching red dashes. */}
        <div className="lk-foot-claim">
          <h2 className="lk-foot-title">Claim your name.</h2>
          <p>One short address for every bio. Change the rest whenever you like.</p>
          <div className="lk-foot-handle">
            <svg className="lk-ants" aria-hidden focusable="false">
              <rect x="1" y="1" rx="40" ry="40" />
            </svg>
            <ClaimForm id="lk-foot-claim" />
          </div>
        </div>
        <div className="lk-foot-top">
          <div className="lk-foot-brand">
            <Link href={LINKS_HOME} className="lk-foot-home" aria-label="Links home">
              <LinksLogo />
            </Link>
            <p>One link for your bio, with your best work first.</p>
          </div>
          <div className="lk-foot-cols">
            {col("Links", [
              ["Start your page", LINKS_EDITOR],
              ["Templates", `${LINKS_HOME}/templates`],
              ["Import from Linktree", `${LINKS_HOME}/import/linktree`],
              ["QR code", `${LINKS_HOME}/qr-code`],
              ["Guides", `${LINKS_HOME}/blog`],
              ["Pricing", "/pricing"],
              ["Log in", "/login"],
            ])}
            {col("For", PROFESSIONS.map((p) => [p.who[0]!.toUpperCase() + p.who.slice(1), `${LINKS_HOME}/for/${p.slug}`]))}
            {col("Compare", RIVALS.map((r) => [`vs ${r.name}`, `${LINKS_HOME}/vs/${r.slug}`]))}
            {col("Dossier", [
              ["Portfolio from your resume", "/"],
              ["Resume builder", "/resume"],
              ["Free tools", "/tools"],
            ])}
          </div>
        </div>
        <div className="lk-foot-by">
          <span className="lk-foot-made">
            A product of <Wordmark className="lk-wm" />
          </span>
          <span>
            <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
          </span>
        </div>
      </div>
      {/* A band of the mark, tiled like a printed border and drifting sideways. */}
      <div className="lk-foot-band" aria-hidden />
    </footer>
  )
}

/** A phone-sized frame around a real link page (the same component users publish), never a picture of one. */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`lk-phone ${className ?? ""}`}>{children}</div>
}

export function Stage({ tone, children, id, className }: { tone: "red" | "ink" | "white" | "blush"; children: ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`lk-stage ${className ?? ""}`} data-tone={tone}>
      <div className="lk-wrap">{children}</div>
    </section>
  )
}

/** The closing band on every Links page: the claim again. */
export function LinksClose({ title = "Your page is a slide away." }: { title?: string }) {
  return (
    <Stage tone="red" className="lk-close lk-sky">
      <h2 className="lk-h2 lk-close-title">{title}</h2>
      <SlideClaim />
      <p className="lk-fine">Free. No card. Your draft saves as you type.</p>
    </Stage>
  )
}
