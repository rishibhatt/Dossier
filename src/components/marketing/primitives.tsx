import Link from "next/link"

import { DOSSIER_LANES } from "@/lib/brand/mark"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export type SiteButtonVariant = "primary" | "secondary" | "ghost" | "paper" | "quiet"
export type SiteButtonSize = "sm" | "md" | "lg" | "default"

/**
 * Class string for the Dossier button system (styles: `site.css`, "Button system").
 * Use it on any `<button>` or `<a>` so auth, builder and studio screens share the same look:
 *   <button className={siteBtnClass({ variant: "primary", size: "sm" })}><span className="site-btn-label">Save</span></button>
 */
export function siteBtnClass({
  variant = "primary",
  size = "md",
  arrow = false,
  className,
}: {
  variant?: SiteButtonVariant
  size?: SiteButtonSize
  arrow?: boolean
  className?: string
} = {}) {
  return cn(
    "site-btn",
    `site-btn-${variant}`,
    size === "sm" && "site-btn-sm",
    size === "lg" && "site-btn-lg",
    arrow && "site-btn-has-arrow",
    className
  )
}

/** Where the pointer entered the button, as percentages. The secondary/ghost wipe grows from there. */
function setEntryVars(btn: HTMLElement, e: PointerEvent) {
  const r = btn.getBoundingClientRect()
  if (!r.width || !r.height) return
  btn.style.setProperty("--px", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
  btn.style.setProperty("--py", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
}

// One delegated listener serves every .site-btn on the page, whether it is a SiteButton or a raw <button>.
if (typeof document !== "undefined") {
  const w = window as unknown as { __siteBtnPointer?: boolean }
  if (!w.__siteBtnPointer) {
    w.__siteBtnPointer = true
    const handle = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const t = e.target
      if (!(t instanceof Element)) return
      const btn = t.closest<HTMLElement>(".site-btn")
      if (!btn) return
      const from = e.relatedTarget
      if (from instanceof Node && btn.contains(from)) return
      setEntryVars(btn, e)
    }
    document.addEventListener("pointerover", handle, { passive: true })
    document.addEventListener("pointerout", handle, { passive: true })
    // A light tick on phones that can (Android). iOS Safari has no vibration API.
    document.addEventListener("click", (e) => e.target instanceof Element && e.target.closest(".site-btn, .dx-btn") && navigator.vibrate?.(8))
    // Large buttons lean toward the pointer and spring back (after DesignBookmark "Magnetic button").
    let held: HTMLElement | null = null
    const drop = () => {
      held?.style.removeProperty("--lean-x")
      held?.style.removeProperty("--lean-y")
      held = null
    }
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return
        const btn = e.target instanceof Element ? e.target.closest<HTMLElement>(".site-btn-lg") : null
        if (btn !== held) drop()
        if (!btn) return
        held = btn
        const r = btn.getBoundingClientRect()
        btn.style.setProperty("--lean-x", `${((e.clientX - r.left - r.width / 2) * 0.14).toFixed(1)}px`)
        btn.style.setProperty("--lean-y", `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`)
      },
      { passive: true }
    )
  }
}

/** Letters roll up one after another on hover while a second set follows (after Fancy Components "Letter Swap"). */
export function BtnLabel({ children }: { children: React.ReactNode }) {
  if (typeof children !== "string" && !Array.isArray(children)) return <span className="site-btn-label">{children}</span>
  const text = Array.isArray(children) ? children.join("") : children
  return (
    <span className="site-btn-label">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {[...text].map((ch, i) => (
          <span key={i} className="site-btn-ch" data-ch={ch} style={{ "--i": i } as React.CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </span>
  )
}

/** The coloured disc at the end of a button. On hover its colour floods the whole button. */
export function BtnArrow({ icon = "arrow" }: { icon?: MotionIconName }) {
  return (
    <span className="site-btn-chip" aria-hidden>
      <MotionIcon name={icon} />
    </span>
  )
}

type SiteButtonProps = {
  href: string
  children: React.ReactNode
  variant?: SiteButtonVariant
  size?: SiteButtonSize
  /** Adds the trailing arrow chip. */
  arrow?: boolean
  /** Kept for compatibility; no effect. */
  magnetic?: boolean
  className?: string
}

/** The one marketing link-button. */
export function SiteButton({ href, children, variant = "primary", size = "md", arrow = false, className }: SiteButtonProps) {
  return (
    <Link href={href} className={siteBtnClass({ variant, size, arrow, className })}>
      <BtnLabel>{children}</BtnLabel>
      {arrow ? <BtnArrow /> : null}
    </Link>
  )
}

/** The same look on a real <button>. Pass `type`, `onClick`, `disabled` as usual. */
export function SiteButtonBase({
  children,
  variant = "primary",
  size = "md",
  arrow = false,
  className,
  type = "button",
  ...rest
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: SiteButtonVariant
  size?: SiteButtonSize
  arrow?: boolean
  className?: string
}) {
  return (
    <button type={type} className={siteBtnClass({ variant, size, arrow, className })} {...rest}>
      <BtnLabel>{children}</BtnLabel>
      {arrow ? <BtnArrow /> : null}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

/** The lane mark (see `DOSSIER_LANES`). */
export function DossierMark({ className }: { className?: string }) {
  return (
    <svg className={cn("dm-mark", className)} viewBox="0 0 32 32" aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round">
        {DOSSIER_LANES.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  )
}

/** The Dossier logo: the lane mark and "dossier" in the display face, set tight. Hover replays the lanes. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("wordmark", className)}>
      <DossierMark />
      <span className="wm-word" aria-hidden="true">
        dossier
      </span>
      <span className="sr-only">Dossier</span>
    </span>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("wm-host inline-flex items-center", className)}>
      <Wordmark />
    </span>
  )
}
