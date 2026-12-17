"use client"

import gsap from "gsap"
import { Draggable } from "gsap/Draggable"

gsap.registerPlugin(Draggable)

/** What a theme adds to the shared motion (usePortfolioMotion). Runs inside its matchMedia context, so tweens revert there. */
type ThemeMotion = (root: HTMLElement, scroller: Element | Window, onceVisible: (els: Element[], run: (el: Element) => void) => () => void) => () => void

const all = <E extends Element>(root: HTMLElement, s: string) => Array.from(root.querySelectorAll<E>(s))

/** Movement any theme can ask for by attribute: drifting covers and travelled lines. */
export function sharedMotion(root: HTMLElement, scroller: Element | Window) {
  all(root, "[data-th-drift]").forEach((img) =>
    gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.parentElement, scroller, start: "top bottom", end: "bottom top", scrub: true } })
  )
  all(root, "[data-th-beam]").forEach((line) =>
    gsap.fromTo(line, { "--th-beam": 0 }, { "--th-beam": 1, ease: "none", scrollTrigger: { trigger: line, scroller, start: "top 62%", end: "bottom 62%", scrub: 0.4 } })
  )
}

/** The opening statement inks in line by line at reading height. Cleanup removes the class, which GSAP does not revert. */
function read(root: HTMLElement, scroller: Element | Window) {
  const text = root.querySelector<HTMLElement>(".pf-about .pf-prose")
  if (!text) return () => {}
  text.classList.add("th-reading")
  gsap.fromTo(text, { "--th-read": "0%" }, { "--th-read": "100%", ease: "none", scrollTrigger: { trigger: text, scroller, start: "top 82%", end: "bottom 55%", scrub: 0.3 } })
  return () => text.classList.remove("th-reading")
}

/** Tilts the scenes toward the pointer, in degrees either side of their resting angle. */
function tilt(root: HTMLElement) {
  if (!window.matchMedia("(pointer: fine)").matches) return () => {}
  const stops = all<HTMLElement>(root, "[data-zg-scene]").map((scene) => {
    const space = scene.querySelector(".zg-space")
    const area = scene.closest<HTMLElement>(".pf-sec")
    if (!space || !area) return () => {}
    const set = (x: number, y: number) => gsap.to(space, { "--ry": `${x}deg`, "--rx": `${y}deg`, duration: 1, ease: "power3.out", overwrite: "auto" })
    const move = (e: PointerEvent) => {
      const r = area.getBoundingClientRect()
      set(-16 + ((e.clientX - r.left) / r.width - 0.5) * 34, 7 - ((e.clientY - r.top) / r.height - 0.5) * 22)
    }
    const rest = () => set(-16, 7)
    area.addEventListener("pointermove", move)
    area.addEventListener("pointerleave", rest)
    return () => {
      area.removeEventListener("pointermove", move)
      area.removeEventListener("pointerleave", rest)
    }
  })
  return () => stops.forEach((s) => s())
}

/** Turns the row of project cards into a pile: throw the top one aside, or use the arrows. */
function deck(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>("[data-sr-deck]")
  const cards = box ? all<HTMLElement>(box, ".sr-card") : []
  if (!box || cards.length < 2) return () => {}
  box.classList.add("is-deck")
  const steps = box.querySelector<HTMLElement>(".th-steps")
  let order = cards.slice()
  const lay = () =>
    order.forEach((c, k) => {
      c.inert = k > 0
      const d = Math.min(k, 3)
      gsap.to(c, { x: 0, y: d * 12, rotate: [0, 4, -5, 3][d], scale: 1 - d * 0.04, autoAlpha: k < 4 ? 1 : 0, zIndex: order.length - k, duration: 0.6, ease: "back.out(1.5)", overwrite: true })
    })
  const next = (way: number) => {
    const top = order[0]!
    order = [...order.slice(1), top]
    gsap.to(top, { x: way * 460, rotate: way * 22, autoAlpha: 0, duration: 0.32, ease: "power2.in", overwrite: true, onComplete: lay })
  }
  const back = () => {
    const last = order[order.length - 1]!
    order = [last, ...order.slice(0, -1)]
    gsap.set(last, { x: -460, rotate: -22, autoAlpha: 0, zIndex: order.length + 1 })
    lay()
  }
  const drags = cards.map(
    (c) =>
      Draggable.create(c, {
        type: "x",
        zIndexBoost: false,
        minimumMovement: 6,
        onDrag() {
          gsap.set(c, { rotate: this.x / 22 })
        },
        onDragEnd() {
          if (Math.abs(this.x) > 90) next(this.x > 0 ? 1 : -1)
          else lay()
        },
      })[0]!
  )
  const click = (e: Event) => {
    const step = (e.target as Element).closest<HTMLElement>("[data-th-step]")?.dataset.thStep
    if (step === "1") next(1)
    if (step === "-1") back()
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    e.preventDefault()
    if (e.key === "ArrowRight") next(1)
    else back()
  }
  if (steps) steps.hidden = false
  box.addEventListener("click", click)
  box.addEventListener("keydown", key)
  lay()
  return () => {
    drags.forEach((d) => d.kill())
    box.removeEventListener("click", click)
    box.removeEventListener("keydown", key)
    box.classList.remove("is-deck")
    if (steps) steps.hidden = true
    cards.forEach((c) => (c.inert = false))
  }
}

export const THEME_MOTION: Record<string, ThemeMotion | undefined> = {
  /** The sea shifts in depth with the pointer; the sun goes down as the page leaves. */
  driftglass(root, scroller) {
    const view = root.querySelector<HTMLElement>(".dg-view, .dg-print")
    const sun = root.querySelector("[data-dg-sun] circle")
    if (view && sun) gsap.to(sun, { attr: { cy: 300 }, ease: "none", scrollTrigger: { trigger: view, scroller, start: "top top", end: "bottom top", scrub: 0.6 } })
    if (!view || !window.matchMedia("(pointer: fine)").matches) return () => {}
    const layers = all<SVGGElement>(view, "[data-dg-depth]").map((el) => ({ to: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }), depth: Number(el.dataset.dgDepth) }))
    const move = (e: PointerEvent) => {
      const r = view.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      layers.forEach((l) => l.to(-x * l.depth))
    }
    const rest = () => layers.forEach((l) => l.to(0))
    view.addEventListener("pointermove", move)
    view.addEventListener("pointerleave", rest)
    return () => {
      view.removeEventListener("pointermove", move)
      view.removeEventListener("pointerleave", rest)
    }
  },

  /** The receipt feeds out line by line, counters roll to their figure, the postmark lands. */
  "paper-trail"(root, _scroller, onceVisible) {
    const receipt = root.querySelector(".pt-receipt")
    if (receipt) gsap.from(receipt, { yPercent: -101, duration: 2.2, ease: "steps(22)", delay: 0.25 })
    const stops = [
      onceVisible(all(root, "[data-pt-reel]"), (el) => gsap.from(el, { y: 0, duration: 1.3, ease: "back.out(1.2)", delay: Math.random() * 0.25 })),
      onceVisible(all(root, "[data-pt-stamp]"), (el) => gsap.from(el, { scale: 2.1, rotate: 18, autoAlpha: 0, duration: 0.38, ease: "power4.in", delay: 0.35, transformOrigin: "50% 50%" })),
    ]
    return () => stops.forEach((s) => s())
  },

  /** Name lines charge in from both sides, then slide apart on scroll while the rays turn. */
  "big-noise"(root, scroller) {
    const hero = root.querySelector(".bn-hero")
    if (!hero) return () => {}
    all(root, "[data-bn-word]").forEach((line, i) => {
      const side = i % 2 ? 1 : -1
      gsap.from(line.firstElementChild, { xPercent: side * 110, skewX: side * -14, duration: 0.95, ease: "expo.out", delay: 0.05 + i * 0.09 })
      gsap.to(line, { xPercent: side * 14, ease: "none", scrollTrigger: { trigger: hero, scroller, start: "top top", end: "bottom top", scrub: 0.5 } })
    })
    gsap.to(root.querySelector("[data-bn-rays]"), { rotate: 60, ease: "none", scrollTrigger: { trigger: hero, scroller, start: "top top", end: "bottom top", scrub: 0.8 } })
    return () => {}
  },

  /** The masthead is set letter by letter; the last page slides into place. */
  "slow-sunday"(root, scroller) {
    gsap.from(all(root, ".su-head [data-th-char]"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.028 })
    const photo = root.querySelector(".su-photo img")
    if (photo) gsap.fromTo(photo, { scale: 1.12 }, { scale: 1, yPercent: -5, ease: "none", scrollTrigger: { trigger: photo.parentElement, scroller, start: "top bottom", end: "bottom top", scrub: true } })
    const back = root.querySelector("[data-su-back]")
    if (back) gsap.from(back, { xPercent: 18, ease: "none", scrollTrigger: { trigger: back, scroller, start: "top bottom", end: "bottom bottom", scrub: 0.5 } })
    return () => {}
  },

  /** Five exposures come up one after the other; the film advances with the scroll. */
  "silver-hour"(root, scroller) {
    const stop = read(root, scroller)
    gsap.from(all(root, "[data-sh-band]"), { opacity: 1, duration: 1.5, ease: "power2.out", stagger: { each: 0.16, from: "end" }, delay: 0.15 })
    const print = root.querySelector(".sh-print img")
    if (print) gsap.from(print, { filter: "grayscale(1) contrast(.3) brightness(2.2)", duration: 3.2, ease: "power1.inOut" })
    const film = root.querySelector("[data-sh-film]")
    if (film) gsap.fromTo(film, { xPercent: 0 }, { xPercent: -9, ease: "none", scrollTrigger: { trigger: film, scroller, start: "top 30%", end: "bottom top", scrub: 0.5 } })
    return stop
  },

  /** The compass draws itself, then its needle follows the page. */
  "true-north"(root, scroller) {
    const dim = root.querySelector("[data-tn-dim]")
    if (dim) gsap.from(dim, { scaleX: 0, duration: 1.2, ease: "expo.inOut", delay: 0.3 })
    gsap.fromTo(all(root, "[data-tn-draw]"), { strokeDasharray: "0 1" }, { strokeDasharray: "1 0", duration: 1.6, ease: "power2.inOut", stagger: 0.18 })
    const needle = root.querySelector("[data-tn-needle]")
    if (needle) gsap.to(needle, { "--turn": "140deg", ease: "none", scrollTrigger: { trigger: needle, scroller, start: "top center", end: "+=900", scrub: 1.2 } })
    return () => {}
  },

  /** The pulse travels once; bars and rings fill to their own value. */
  "soft-signal"(root, _scroller, onceVisible) {
    const line = root.querySelector("[data-ss-pulse]")
    if (line) gsap.fromTo(line, { strokeDasharray: "0 1" }, { strokeDasharray: "1 0", duration: 2.6, ease: "power1.inOut", delay: 0.2 })
    const stops = [
      onceVisible(all(root, "[data-ss-bar]"), (el) => gsap.from(el, { scaleX: 0, duration: 1.1, ease: "expo.out", delay: 0.1 })),
      onceVisible(all(root, "[data-ss-ring]"), (el) => gsap.from(el, { strokeDasharray: "0 100", duration: 1.5, ease: "power3.out" })),
    ]
    return () => stops.forEach((s) => s())
  },

  /** Letters stand up, cards hang in depth, each project settles back as the next covers it. */
  "zero-g"(root, scroller) {
    gsap.from(all(root, ".zg-words [data-th-char]"), { rotateX: -100, autoAlpha: 0, duration: 1, ease: "back.out(1.6)", stagger: 0.035 })
    const table = root.querySelector("[data-zg-table]")
    if (table) gsap.fromTo(table, { "--zg-lean": "32deg", "--zg-size": 0.92 }, { "--zg-lean": "0deg", "--zg-size": 1, ease: "none", scrollTrigger: { trigger: table, scroller, start: "top 85%", end: "center 55%", scrub: 0.5 } })
    const slabs = all<HTMLElement>(root, "[data-zg-stack] > li")
    if (root.clientWidth >= 768)
      slabs.slice(0, -1).forEach((li, i) => gsap.to(li.firstElementChild, { scale: 0.94, ease: "none", scrollTrigger: { trigger: slabs[i + 1], scroller, start: "top 90%", end: "top 15%", scrub: true } }))
    return tilt(root)
  },

  /** Light follows the pointer along the edge of whichever tile it is over. */
  "night-shift"(root, scroller) {
    const stop = read(root, scroller)
    gsap.from(all(root, ".ns-bento > :not(.ns-row), .ns-row > *"), { autoAlpha: 0, y: 24, duration: 0.8, ease: "expo.out", stagger: 0.07 })
    const move = (e: PointerEvent) => {
      const tile = (e.target as Element).closest<HTMLElement>(".ns-tile, .pf-card")
      if (!tile) return
      const r = tile.getBoundingClientRect()
      tile.style.setProperty("--mx", `${e.clientX - r.left}px`)
      tile.style.setProperty("--my", `${e.clientY - r.top}px`)
    }
    root.addEventListener("pointermove", move, { passive: true })
    return () => {
      stop()
      root.removeEventListener("pointermove", move)
    }
  },

  /** Letters bounce in, stickers land and can be dragged about, projects become a deck. */
  "sugar-rush"(root) {
    gsap.from(all(root, ".sr-words [data-th-char]"), { yPercent: 130, scale: 0.4, duration: 0.9, ease: "back.out(2)", stagger: 0.035 })
    const stickers = all<HTMLElement>(root, ".sr-sticker")
    const hero = root.querySelector<HTMLElement>("[data-sr-hero]")
    let drags: Draggable[] = []
    // a finger has to be able to scroll the page past them, so only a mouse or pen drags
    const loose = () => {
      if (hero && window.matchMedia("(pointer: fine)").matches) drags = Draggable.create(stickers, { type: "x,y", bounds: hero, edgeResistance: 0.8 })
    }
    if (stickers.length) gsap.from(stickers, { scale: 2.4, autoAlpha: 0, duration: 0.4, ease: "power3.in", stagger: 0.09, delay: 0.7, onComplete: loose })
    const stop = deck(root)
    return () => {
      drags.forEach((d) => d.kill())
      stop()
    }
  },
}
