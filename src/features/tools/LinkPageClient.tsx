"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { Draggable } from "gsap/Draggable"
import { useGSAP } from "@gsap/react"
import { Check, Share } from "lucide-react"

import type { ThemeId } from "@/features/tools/linkPage"

gsap.registerPlugin(useGSAP, SplitText, Draggable)

const MOTION_OK = "(prefers-reduced-motion: no-preference)"

/** Set by the Studio to the owner's username, so their own signed-out visits in this browser are not counted. */
export const OWN_PAGE_KEY = "dossier_own_page"
const stored = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const FINE_POINTER = "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)"
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

/**
 * Split-flap: the element's text flips through random letters, settling left to right. The letters are drawn by
 * CSS from data-scramble (an overlay), so React's own text node is never touched.
 */
function flap(el: HTMLElement, text: string, duration = 0.9) {
  const state = { p: 0 }
  return gsap.to(state, {
    p: 1,
    duration,
    ease: "none",
    onUpdate() {
      const settled = Math.floor(state.p * text.length)
      // Random letters keep the case of the letter they stand in for, so the line keeps roughly its own width.
      const out = [...text]
        .map((c, k) => {
          if (k < settled || !/[a-z0-9]/i.test(c)) return c
          const r = FLAP_CHARS[(Math.random() * FLAP_CHARS.length) | 0]
          return c === c.toLowerCase() ? r.toLowerCase() : r
        })
        .join("")
      el.setAttribute("data-scramble", out)
    },
    onComplete: () => el.removeAttribute("data-scramble"),
  })
}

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
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } })
        tl.fromTo(root.querySelectorAll('.lp:not([data-style="cover"]) .lp-photo'), { scale: 0.86, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9 }, 0)

        if (theme === "flap") {
          // The board: the name flips into place, then each title, one after another.
          const name = el.closest<HTMLElement>(".lp-name")
          if (name) tl.add(flap(name, el.textContent ?? "", 1), 0.05)
          root.querySelectorAll<HTMLElement>(".lp-t").forEach((t, k) => tl.add(flap(t, t.dataset.label ?? "", 0.7), 0.35 + k * 0.08))
          tl.fromTo(root.querySelectorAll(".lp-links > li"), { rotateX: -90, transformOrigin: "50% 0%" }, { rotateX: 0, duration: 0.6, stagger: 0.08, ease: "back.out(1.6)" }, 0.3)
          tl.fromTo(root.querySelectorAll(".lp-bio, .lp-icons, .lp-empty"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.5)
          // Cut short (a new look or name), the overlay must not stay and hide the real text.
          return () => root.querySelectorAll("[data-scramble]").forEach((n) => n.removeAttribute("data-scramble"))
        }

        // Words too, so a long name wraps between words, never inside one.
        const split = SplitText.create(el, { type: "words,chars", mask: "chars" })
        tl.fromTo(split.chars, { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.022 }, 0.08)
        if (theme === "stickers") {
          // Stickers slap on: dropped from above, spinning a little, settling at their own angle (set in CSS).
          tl.fromTo(root.querySelectorAll(".lp-links > li"), { y: -60, autoAlpha: 0, rotation: (k) => (k % 2 ? 14 : -14) }, { y: 0, autoAlpha: 1, rotation: 0, duration: 0.9, stagger: 0.07, ease: "back.out(2.2)" }, 0.25)
          tl.fromTo(root.querySelectorAll(".lp-bio, .lp-icons, .lp-empty"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05 }, 0.3)
        } else {
          tl.fromTo(root.querySelectorAll(".lp-bio, .lp-links > li, .lp-icons, .lp-empty"), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05 }, 0.3)
        }
        return () => split.revert()
      })
      // Stickers can be peeled off and moved around (visitor only, nothing saved). Mouse only: on a phone, a drag
      // must stay a scroll. A drag never counts as opening the link.
      mm.add(FINE_POINTER, () => {
        if (theme !== "stickers" || !ref.current) return
        const dragged = new WeakSet<Element>()
        const stop = (e: MouseEvent) => {
          const a = (e.target as Element).closest(".lp-links > li")
          if (a && dragged.has(a)) {
            e.preventDefault()
            e.stopPropagation()
            dragged.delete(a)
          }
        }
        ref.current.addEventListener("click", stop, true)
        // The item moves, not the button: GSAP writes rotate:none inline, which would wipe the button's CSS tilt.
        const drags = Draggable.create(ref.current.querySelectorAll(".lp-links > li"), {
          type: "x,y",
          dragClickables: true,
          zIndexBoost: true,
          minimumMovement: 6,
          onPress() {
            gsap.to(this.target, { scale: 1.06, rotation: "+=4", duration: 0.25, ease: "back.out(3)" })
          },
          onRelease() {
            gsap.to(this.target, { scale: 1, rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" })
          },
          onDragStart() {
            dragged.add(this.target)
          },
        })
        const root = ref.current
        return () => {
          drags.forEach((d) => d.kill())
          root.removeEventListener("click", stop, true)
        }
      })
    },
    { scope: ref, dependencies: [theme, name], revertOnUpdate: true }
  )
  // Where the pointer crossed a button's edge, as --mx/--my, so fills can grow in from there and leave the same way.
  const aim = (e: React.PointerEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>(".lp-btn")
    if (!btn || btn.contains(e.relatedTarget as Node | null)) return
    const r = btn.getBoundingClientRect()
    btn.style.setProperty("--mx", `${e.clientX - r.left}px`)
    btn.style.setProperty("--my", `${e.clientY - r.top}px`)
    // Split-flap: hovering a row flips its title through letters again, quickly.
    const t = btn.querySelector<HTMLElement>(".lp-t")
    if (e.type === "pointerover" && theme === "flap" && t && window.matchMedia(MOTION_OK).matches) flap(t, t.dataset.label ?? "", 0.35)
  }
  // Aurora's glow follows the pointer across the button.
  const track = (e: React.PointerEvent) => {
    const btn = (e.target as Element).closest<HTMLElement>('.lp[data-theme="aurora"] .lp-btn')
    if (!btn) return
    const r = btn.getBoundingClientRect()
    btn.style.setProperty("--mx", `${e.clientX - r.left}px`)
    btn.style.setProperty("--my", `${e.clientY - r.top}px`)
  }
  return (
    <div ref={ref} className="contents" onPointerOver={aim} onPointerOut={aim} onPointerMove={track}>
      {children}
    </div>
  )
}

/**
 * Counts the visit (once a day per browser) and every link opened, for the owner's stats. sendBeacon, so a click
 * that leaves the page is still counted and nothing waits on it. The server rate-limits and drops owner visits.
 */
export function LinkStats({ handle, page }: { handle: string; page: string }) {
  useEffect(() => {
    // The owner, signed out: their Studio marked this browser. Signed in, the server knows them.
    // Not `looksAutomated()`: its zero window width check can match the in-app browsers most bio links open in.
    if (navigator.webdriver || stored(OWN_PAGE_KEY) === handle) return
    const send = (link?: string) => navigator.sendBeacon?.("/api/link-page/hit", JSON.stringify({ handle, page, link, ref: document.referrer.slice(0, 500) }))
    const key = `dossier_lp_seen_${handle}${page ? `/${page}` : ""}`
    const today = new Date().toISOString().slice(0, 10)
    // A page loaded ahead of time or in a background tab is a visit only once it is on screen.
    const visit = () => {
      if (document.visibilityState !== "visible") return
      document.removeEventListener("visibilitychange", visit)
      if (stored(key) === today || !send()) return
      try {
        localStorage.setItem(key, today)
      } catch {
        /* storage blocked: the server still counts one visit a day */
      }
    }
    document.addEventListener("visibilitychange", visit)
    visit()
    const click = (e: MouseEvent) => {
      // Middle click opens a link, right click does not. A prevented click is a dragged sticker.
      if (e.defaultPrevented || e.button > 1) return
      const id = (e.target as Element | null)?.closest<HTMLElement>("[data-link]")?.dataset.link
      if (id) send(id)
    }
    document.addEventListener("click", click)
    document.addEventListener("auxclick", click)
    return () => {
      document.removeEventListener("click", click)
      document.removeEventListener("auxclick", click)
      document.removeEventListener("visibilitychange", visit)
    }
  }, [handle, page])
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
export function RemoteImage({ src, size, className, fallback, eager }: { src: string; size: number; className: string; fallback: ReactNode; eager?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null)
  if (failed === src) return <>{fallback}</>
  return (
    // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the owner's chosen host; nothing is stored or proxied
    <img className={className} src={src} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(src)} />
  )
}
