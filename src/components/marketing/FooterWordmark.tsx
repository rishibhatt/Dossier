"use client"

import { useEffect, useRef } from "react"

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/components/marketing/motion/gsap"
import { DossierMark } from "@/components/marketing/primitives"

const CHARS = ["d", "o", "s", "s", "i", "e", "r"] as const

/**
 * Oversized wordmark (lane mark, then the letters) that ripples: the letters near the pointer (or finger) lift, lean and turn pink,
 * like a wave riding under it. A tap sends one ripple across; scrolling it into view plays one ripple left to right.
 * Decorative; the real name is in the header and the page title. Reduced motion shows it still.
 */
export function FooterWordmark() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = root.current
    const probe = wrap?.querySelector<HTMLElement>(".wm-foot-row")
    if (!wrap || !probe) return
    const fit = () => {
      const w = wrap.clientWidth
      if (!w) return
      wrap.style.setProperty("--fs", "100px")
      const rowW = Array.from(probe.children).reduce((sum, el) => sum + (el as HTMLElement).offsetWidth, 0)
      if (rowW) wrap.style.setProperty("--fs", `${((w / rowW) * 100 * 0.985).toFixed(2)}px`)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap)
    void document.fonts?.ready.then(() => {
      fit()
      ScrollTrigger.refresh()
    })
    return () => ro.disconnect()
  }, [])

  useGSAP(
    () => {
      const wrap = root.current
      if (!wrap) return
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        const letters = gsap.utils.toArray<HTMLElement>("[data-l]", wrap)
        const y = letters.map((el) => gsap.quickTo(el, "yPercent", { duration: 0.9, ease: "elastic.out(1, 0.45)" }))
        const r = letters.map((el) => gsap.quickTo(el, "rotation", { duration: 0.9, ease: "elastic.out(1, 0.45)" }))
        const h = letters.map((el) => gsap.quickTo(el, "--h", { duration: 0.35, ease: "power2.out" }))
        const centre = () => letters.map((el) => {
          const b = el.getBoundingClientRect()
          return b.left + b.width / 2
        })

        // Each letter answers to its distance from x: a bell curve, so the wave is as wide as two letters.
        const lift = (x: number) => {
          const cs = centre()
          const width = (cs[cs.length - 1]! - cs[0]!) / 3.2
          cs.forEach((c, i) => {
            const d = (c - x) / width
            const k = Math.exp(-d * d)
            y[i]!(-14 * k)
            r[i]!(d * k * -7)
            h[i]!(k)
          })
        }
        const settle = () => letters.forEach((_, i) => (y[i]!(0), r[i]!(0), h[i]!(0)))

        // One ripple from x outwards: letters further away start later.
        const ripple = (x: number) => {
          const cs = centre()
          const span = cs[cs.length - 1]! - cs[0]! || 1
          gsap.killTweensOf(letters)
          letters.forEach((el, i) => {
            const delay = (Math.abs(cs[i]! - x) / span) * 0.45
            gsap.timeline({ delay })
              .to(el, { yPercent: -16, rotation: cs[i]! < x ? 5 : -5, "--h": 1, duration: 0.22, ease: "power2.out" })
              .to(el, { yPercent: 0, rotation: 0, "--h": 0, duration: 1.1, ease: "elastic.out(1, 0.4)" })
          })
        }

        ScrollTrigger.create({ trigger: wrap, start: "top 92%", once: true, onEnter: () => ripple(letters[0]!.getBoundingClientRect().left - 40) })

        const move = (e: PointerEvent) => (e.pointerType === "mouse" || e.buttons ? lift(e.clientX) : undefined)
        const down = (e: PointerEvent) => ripple(e.clientX)
        wrap.addEventListener("pointermove", move)
        wrap.addEventListener("pointerleave", settle)
        wrap.addEventListener("pointerup", settle)
        wrap.addEventListener("pointerdown", down)
        return () => {
          wrap.removeEventListener("pointermove", move)
          wrap.removeEventListener("pointerleave", settle)
          wrap.removeEventListener("pointerup", settle)
          wrap.removeEventListener("pointerdown", down)
        }
      })
    },
    { scope: root }
  )

  return (
    <div ref={root} className="wm-foot" aria-hidden>
      <div className="wm-foot-row wordmark">
        <span data-l className="wm-l wm-l-mark">
          <DossierMark />
        </span>
        {CHARS.map((c, i) => (
          <span key={i} data-l className="wm-l">
            {c}
          </span>
        ))}
      </div>
    </div>
  )
}
