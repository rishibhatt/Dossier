import Link from "next/link"
import type { ReactNode } from "react"

import { Wordmark } from "@/components/marketing/primitives"
import { LINKS_EDITOR, LINKS_HOME, PROFESSIONS, RIVALS } from "@/features/links/content"
import { ClaimForm } from "@/features/links/LinksClient"

/**
 * Dossier Links' own identity, apart from Dossier's black-and-white site: Links red, Bricolage Grotesque, and a
 * logotype whose i is a link button (the dot is a pill). Signed with Dossier's real signature wordmark.
 */

/** The logotype: "links", the dot over the i drawn as a pill, the same shape as every button on a link page. */
export function LinksLogo({ className }: { className?: string }) {
  return (
    <span className={`lk-logo ${className ?? ""}`}>
      <span aria-hidden>
        l<span className="lk-logo-i">ı<span className="lk-logo-dot" /></span>nks
      </span>
      <span className="sr-only">Links</span>
    </span>
  )
}

/** Logotype plus "by" and Dossier's signature wordmark. */
export function LinksLockup({ className }: { className?: string }) {
  return (
    <span className={`lk-lockup ${className ?? ""}`}>
      <LinksLogo />
      <span className="lk-lockup-by">
        by <Wordmark className="lk-wm" />
      </span>
    </span>
  )
}

export function LinksHeader() {
  return (
    <header className="lk-header">
      <div className="lk-header-pill">
        <Link href={LINKS_HOME} aria-label="Links by Dossier, home" className="lk-header-home">
          <LinksLockup />
        </Link>
        <nav aria-label="Links" className="lk-nav">
          <Link href={`${LINKS_HOME}#how`} className="lk-nav-wide">
            How it works
          </Link>
          <Link href={`${LINKS_HOME}/vs/linktree`} className="lk-nav-wide">
            Compare
          </Link>
          <Link href="/login" className="lk-nav-mid">
            Log in
          </Link>
          <Link href={LINKS_EDITOR} className="lk-btn lk-btn-sm">
            Start free
          </Link>
        </nav>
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
      <div className="lk-wrap lk-foot-cols">
        {col("Links", [
          ["Start your page", LINKS_EDITOR],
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
      <div className="lk-wrap lk-foot-mark">
        <LinksLogo className="lk-logo-giant" />
        <p className="lk-foot-by">
          A Dossier product. <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
        </p>
      </div>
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
export function LinksClose({ title = "Claim your link before someone else does." }: { title?: string }) {
  return (
    <Stage tone="red" className="lk-close">
      <h2 className="lk-h2 lk-close-title">{title}</h2>
      <ClaimForm id="lk-claim-close" />
      <p className="lk-fine">Free. Unlimited links. No card.</p>
    </Stage>
  )
}
