"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"
import { Check, Share } from "lucide-react"

import type { ThemeId } from "@/features/tools/linkPage"

gsap.registerPlugin(useGSAP, SplitText)

const MOTION_OK = "(prefers-reduced-motion: no-preference)"

/**
 * The one entrance every look shares, played once on open: the photo settles, the name's letters rise out of
 * their line, then the links and logos follow in reading order. Reduced motion or a background tab: the page is
 * simply there.
 */
export function LinkPageMotion({ theme, name, children }: { theme: ThemeId; name: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // A background tab draws no frames: the entrance would hold the page hidden until it is opened. Skip it there.
        if (document.visibilityState !== "visible") return
        const root = ref.current
        const el = root?.querySelector<HTMLElement>("[data-lp-name]")
        if (!root || !el) return
        // Words too, so a long name wraps between words, never inside one.
        const split = SplitText.create(el, { type: "words,chars", mask: "chars" })
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo(root.querySelectorAll(".lp-photo"), { scale: 0.86, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9 }, 0)
          .fromTo(split.chars, { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.022 }, 0.08)
          .fromTo(root.querySelectorAll(".lp-bio, .lp-links > li, .lp-icons, .lp-empty"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05 }, 0.3)
        return () => split.revert()
      })
    },
    { scope: ref, dependencies: [theme, name], revertOnUpdate: true }
  )
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  )
}

/**
 * Counts the visit (once a day per browser) and every link opened, for the owner's stats. sendBeacon, so a click
 * that leaves the page is still counted and nothing waits on it. The server rate-limits and drops owner visits.
 */
export function LinkStats({ handle }: { handle: string }) {
  useEffect(() => {
    const send = (link?: string) => navigator.sendBeacon?.("/api/link-page/hit", JSON.stringify({ handle, link }))
    const key = `dossier_lp_seen_${handle}`
    const today = new Date().toISOString().slice(0, 10)
    try {
      if (localStorage.getItem(key) !== today) {
        localStorage.setItem(key, today)
        send()
      }
    } catch {
      send()
    }
    const click = (e: MouseEvent) => {
      const id = (e.target as Element | null)?.closest<HTMLElement>("[data-link]")?.dataset.link
      if (id) send(id)
    }
    document.addEventListener("click", click)
    document.addEventListener("auxclick", click)
    return () => {
      document.removeEventListener("click", click)
      document.removeEventListener("auxclick", click)
    }
  }, [handle])
  return null
}

/** Native share sheet on phones; copies the link elsewhere. */
export function LinkShare({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ url, title })
        return
      } catch (e) {
        if ((e as Error).name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt("Copy this link", url)
    }
  }
  return (
    <button type="button" className="lp-share" onClick={share}>
      {copied ? <Check aria-hidden /> : <Share aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Share"}</span>
    </button>
  )
}

/** A remote image (photo or favicon) that quietly becomes the fallback when its host does not serve it. */
export function RemoteImage({ src, size, className, fallback }: { src: string; size: number; className: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState<string | null>(null)
  if (failed === src) return <>{fallback}</>
  return (
    // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the owner's chosen host; nothing is stored or proxied
    <img className={className} src={src} alt="" width={size} height={size} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(src)} />
  )
}
