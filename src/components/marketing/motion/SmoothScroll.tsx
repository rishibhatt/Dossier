"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

import { gsap, REDUCED_MOTION, ScrollTrigger } from "@/components/marketing/motion/gsap"

/**
 * Site-wide motion setup, mounted once. Skipped under prefers-reduced-motion; touch devices keep native scrolling.
 *  - Lenis smooth scroll driven by the GSAP ticker, so ScrollTrigger and Lenis share one clock.
 *  - `[data-drift="12"]` moves by that percentage of its own height while it crosses the screen.
 *  - `[data-play-in]` gets data-play="true" the first time it is in view (animated icons, bars).
 */
export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -88 } })
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia(REDUCED_MOTION).matches) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -Number(el.dataset.drift) }, { yPercent: Number(el.dataset.drift), ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true } })
      })
    })
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          ;(e.target as HTMLElement).dataset.play = "true"
          io.unobserve(e.target)
        }),
      { threshold: 0.45 }
    )
    document.querySelectorAll("[data-play-in]").forEach((el) => io.observe(el))
    return () => {
      ctx.revert()
      io.disconnect()
    }
  }, [pathname])

  return null
}
