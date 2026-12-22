"use client"

import gsap from "gsap"
import { Draggable } from "gsap/Draggable"
import { InertiaPlugin } from "gsap/InertiaPlugin"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(Draggable, InertiaPlugin, SplitText)

/** What a theme adds to the shared motion (usePortfolioMotion). Runs inside its matchMedia context, so tweens revert there. */
type ThemeMotion = (root: HTMLElement, scroller: Element | Window, onceVisible: (els: Element[], run: (el: Element) => void) => () => void) => () => void

const all = <E extends Element>(root: HTMLElement, s: string) => Array.from(root.querySelectorAll<E>(s))

/** Movement any theme can ask for by attribute: drifting covers and travelled lines. */
export function sharedMotion(root: HTMLElement, scroller: Element | Window) {
  // marked words are inked in as they are read
  all(root, "[data-th-mark]").forEach((m) => gsap.fromTo(m, { "--th-ink": "0%" }, { "--th-ink": "100%", duration: 0.7, ease: "power2.inOut", scrollTrigger: { trigger: m, scroller, start: "top 78%" } }))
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

/** Pointing at a link runs its letters through once, one after another. */
function talkingLinks(root: HTMLElement) {
  const busy = new WeakSet<Element>()
  const over = (e: Event) => {
    const host = (e.target as Element).closest<HTMLElement>("a, summary, [data-st-word]")
    const el = host?.querySelector<HTMLElement>(".pf-link__text, .pf-item__title, .pf-roll > span") ?? (host?.matches("[data-st-word]") ? host : null)
    if (!host || !el || host.contains((e as PointerEvent).relatedTarget as Node | null) || busy.has(el)) return
    busy.add(el)
    const s = SplitText.create(el, { type: "words,chars" })
    gsap.fromTo(
      s.chars,
      { yPercent: 0, autoAlpha: 1 },
      { keyframes: [{ yPercent: -28, autoAlpha: 0.25, duration: 0.12, ease: "power2.out" }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "back.out(2.6)" }], stagger: { amount: Math.min(0.32, s.chars.length * 0.022) }, onComplete: done, onInterrupt: done }
    )
    function done() {
      s.revert()
      busy.delete(el!)
    }
  }
  root.addEventListener("pointerover", over)
  return () => root.removeEventListener("pointerover", over)
}

/** A dot that trails the pointer, widens over links, thins over text and opens into a project's own picture. The real pointer stays. */
function dot(root: HTMLElement) {
  const layer = root.querySelector<HTMLElement>("[data-st-layer]")
  if (!layer || !window.matchMedia("(pointer: fine)").matches) return () => {}
  const el = document.createElement("div")
  el.className = "st-dot"
  layer.append(el)
  const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" })
  const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" })
  const move = (e: PointerEvent) => {
    const r = layer.getBoundingClientRect()
    // the studio draws the page scaled down
    const k = r.width / layer.offsetWidth || 1
    const at = [(e.clientX - r.left) / k, (e.clientY - r.top) / k] as const
    if (!el.classList.contains("is-on")) gsap.set(el, { x: at[0], y: at[1] })
    x(at[0])
    y(at[1])
    const t = e.target as Element
    const row = t.closest<HTMLElement>("[data-st-pic]")
    const pic = row && !row.querySelector("details[open]") ? row.dataset.stPic : undefined
    const link = t.closest("a, button, summary")
    if (pic && el.dataset.pic !== pic) {
      const img = new Image()
      img.alt = ""
      img.referrerPolicy = "no-referrer"
      img.src = pic
      el.replaceChildren(img)
      el.dataset.pic = pic
    }
    el.className = `st-dot is-on${pic ? " is-pic" : link ? " is-link" : t.closest("p, li, h1, h2") ? " is-text" : ""}`
  }
  const leave = () => el.classList.remove("is-on")
  const press = () => el.classList.add("is-down")
  const free = () => el.classList.remove("is-down")
  root.addEventListener("pointermove", move)
  root.addEventListener("pointerleave", leave)
  root.addEventListener("pointerdown", press)
  window.addEventListener("pointerup", free)
  return () => {
    root.removeEventListener("pointermove", move)
    root.removeEventListener("pointerleave", leave)
    root.removeEventListener("pointerdown", press)
    window.removeEventListener("pointerup", free)
    el.remove()
  }
}

/** Seconds until an opening drawn in CSS has cleared the page. */
const untilClear = (el: Element | null) => Math.max(0, ...(el?.getAnimations() ?? []).map((a) => (Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0)) / 1000))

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

/**
 * A field of dots or squares that rolls like water and swells under the pointer. Drawn in the element's own colour.
 * Runs only while on screen, at 30 frames a second.
 */
function field(canvas: HTMLCanvasElement | null, square: boolean) {
  const g = canvas?.getContext("2d")
  if (!canvas || !g) return () => {}
  const step = square ? 11 : 13
  let w = 0
  let h = 0
  let seen = false
  let last = 0
  let mx = -999
  let my = -999
  const size = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * ratio
    canvas.height = h * ratio
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  const tick = (time: number) => {
    if (!seen || time - last < 0.033) return
    last = time
    g.clearRect(0, 0, w, h)
    g.fillStyle = getComputedStyle(canvas).color
    for (let y = step / 2, row = 0; y < h + step; y += step, row++)
      for (let x = step / 2 + (square || row % 2 ? 0 : step / 2), col = 0; x < w + step; x += step, col++) {
        const near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / 130)
        const wave = Math.sin(x * 0.011 + time * 0.9) + Math.sin(y * 0.016 - time * 0.7 + x * 0.004) + Math.sin((x + y) * 0.007 + time * 0.5)
        if (square) {
          // pixels rain from the top edge and thin out on the way down
          const grain = Math.abs(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) % 1
          const on = 1 - y / h + wave * 0.13 + near * 0.8 - grain * 0.75
          if (on < 0.3) continue
          g.globalAlpha = Math.min(1, on)
          g.fillRect(x - step / 2, y - step / 2, step - 1.5, step - 1.5)
        } else {
          const r = Math.max(0, (wave + 1.2) * 1.5 + near * 4)
          g.beginPath()
          g.arc(x, y, Math.min(r, step * 0.62), 0, 7)
          g.fill()
        }
      }
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  const io = new IntersectionObserver((e) => (seen = e.some((x) => x.isIntersecting)))
  io.observe(canvas)
  const move = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    mx = e.clientX - r.left
    my = e.clientY - r.top
  }
  window.addEventListener("pointermove", move, { passive: true })
  canvas.parentElement?.classList.add("is-live")
  gsap.ticker.add(tick)
  return () => {
    gsap.ticker.remove(tick)
    ro.disconnect()
    io.disconnect()
    window.removeEventListener("pointermove", move)
    canvas.parentElement?.classList.remove("is-live")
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

  /** Tiles drop in and settle; neighbouring columns of the wall fall at different speeds. */
  freefall(root, scroller, onceVisible) {
    gsap.from(all(root, ".ff-pane [data-th-char]"), { y: -120, autoAlpha: 0, duration: 0.9, ease: "bounce.out", stagger: { each: 0.03, from: "random" } })
    if (root.clientWidth >= 768)
      all<HTMLElement>(root, "[data-ff-col]").forEach((col, i) =>
        gsap.fromTo(col, { y: i % 2 ? 90 : -30 }, { y: i % 2 ? -90 : 30, ease: "none", scrollTrigger: { trigger: col.parentElement, scroller, start: "top bottom", end: "bottom top", scrub: 0.6 } })
      )
    return onceVisible(all(root, "[data-ff-drop]"), (el) => gsap.from(el, { y: -70, rotate: gsap.utils.random(-7, 7), autoAlpha: 0, duration: 1, ease: "bounce.out" }))
  },

  /** The thread runs from the first name to the last, then down the page; pictures swing on it with the scroll. */
  "red-thread"(root, scroller) {
    const draw = (el: Element, trigger?: Element) =>
      gsap.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: trigger ? "none" : "power2.inOut", duration: 2.2, ...(trigger ? { scrollTrigger: { trigger, scroller, start: "top 70%", end: "bottom 60%", scrub: 0.4 } } : {}) })
    const intro = root.querySelector("[data-rt-loop]")
    if (intro) draw(intro)
    all(root, "[data-rt-line]").forEach((l) => draw(l, l.closest("ol, ul") ?? l))
    gsap.from(all(root, ".rt-tag"), { scale: 0, rotate: 30, duration: 0.6, ease: "back.out(2)", stagger: 0.12, delay: 0.9 })
    const cards = all(root, ".rt-hang")
    const swing = cards.map((c) => gsap.quickTo(c, "rotation", { duration: 0.9, ease: "elastic.out(1,.35)" }))
    const line = root.querySelector<HTMLElement>(".rt-string .th-rail__track")
    let x = 0
    const sway = () => {
      if (!line) return
      const v = gsap.utils.clamp(-9, 9, (line.scrollLeft - x) * 0.5)
      x = line.scrollLeft
      swing.forEach((s) => s(v))
    }
    const rest = () => swing.forEach((s) => s(0))
    line?.addEventListener("scroll", sway, { passive: true })
    line?.addEventListener("scrollend", rest)
    const stop = field(root.querySelector("[data-rt-dots]"), false)
    return () => {
      line?.removeEventListener("scroll", sway)
      line?.removeEventListener("scrollend", rest)
      stop()
    }
  },

  /** Pixels rain over the top of the page, the photo sharpens out of blocks, filled years light up. */
  "pixel-dust"(root, _scroller, onceVisible) {
    const stops = [
      field(root.querySelector("[data-px-rain]"), true),
      onceVisible(all(root, "[data-px-years]"), (el) => void gsap.from(el.querySelectorAll("i.is-on"), { autoAlpha: 0, scale: 0.2, duration: 0.3, stagger: 0.03, ease: "steps(3)" })),
      onceVisible(all(root, ".px-spine"), (el) => gsap.from(el, { y: 60, rotate: 8, autoAlpha: 0, duration: 0.7, ease: "back.out(1.6)", delay: Math.random() * 0.3 })),
    ]
    const photo = root.querySelector<HTMLImageElement>(".px-photo img")
    const canvas = document.createElement("canvas")
    const g = canvas.getContext("2d")
    const start = () => {
      if (!photo || !g) return
      canvas.className = "px-blocks"
      photo.after(canvas)
      const w = photo.clientWidth
      const h = photo.clientHeight
      const k = Math.max(w / photo.naturalWidth, h / photo.naturalHeight)
      const state = { n: 7 }
      gsap.to(state, {
        n: 90,
        duration: 1.5,
        ease: "steps(9)",
        onUpdate() {
          canvas.width = Math.round(state.n)
          canvas.height = Math.round((state.n * h) / w)
          const s = canvas.width / w
          g.drawImage(photo, (canvas.width - photo.naturalWidth * k * s) / 2, (canvas.height - photo.naturalHeight * k * s) * 0.22, photo.naturalWidth * k * s, photo.naturalHeight * k * s)
        },
        onComplete: () => canvas.remove(),
      })
    }
    if (photo?.complete && photo.naturalWidth) start()
    else photo?.addEventListener("load", start, { once: true })
    return () => {
      photo?.removeEventListener("load", start)
      canvas.remove()
      stops.forEach((s) => s())
    }
  },

  /** Wax rises, merges and sinks behind the name while it is on screen. */
  "lava-lounge"(root, scroller) {
    const lamp = root.querySelector<HTMLElement>("[data-ll-lamp]")
    if (lamp)
      all(lamp, "[data-ll-wax]").forEach((c, i) =>
        gsap.to(c, {
          y: i % 2 ? 210 : -230,
          x: i % 3 ? 34 : -40,
          scaleY: 1.25,
          transformOrigin: "50% 50%",
          duration: 8 + i * 1.7,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          scrollTrigger: { trigger: lamp, scroller, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
        })
      )
    gsap.from(all(root, ".ll-words [data-th-char]"), { yPercent: 90, scaleY: 2, autoAlpha: 0, transformOrigin: "50% 100%", duration: 1.4, ease: "elastic.out(1,.65)", stagger: 0.05 })
    return () => {}
  },

  /** The record keeps turning; scrolling scratches it. */
  "side-b"(root, scroller) {
    const disc = root.querySelector("[data-sb-disc]")
    if (!disc) return () => {}
    gsap.from(root.querySelector("[data-sb-out]"), { xPercent: -38, duration: 1.5, ease: "expo.out", delay: 0.2 })
    const spin = gsap.to(disc, { rotation: 360, duration: 9, ease: "none", repeat: -1, transformOrigin: "50% 50%" })
    gsap.to(
      {},
      {
        scrollTrigger: {
          trigger: disc,
          scroller,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => void (self.isActive ? spin.play() : spin.pause()),
          onUpdate(self) {
            gsap.killTweensOf(spin, "timeScale")
            gsap.timeline().to(spin, { timeScale: gsap.utils.clamp(-5, 7, self.getVelocity() / 260), duration: 0.15 }).to(spin, { timeScale: 1, duration: 1.1 })
          },
        },
      }
    )
    return () => {}
  },

  /** Every flap runs through the alphabet until it reaches its letter. */
  "last-call"(root, _scroller, onceVisible) {
    const ABC = " ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    const flip = (flap: Element, i: number) => {
      const text = flap.firstElementChild
      const end = text?.textContent ?? ""
      if (!text || !end.trim()) return
      const turns = 5 + (i % 7)
      const state = { n: 0 }
      gsap.to(state, {
        n: turns,
        duration: turns * 0.085,
        delay: 0.1 + i * 0.03,
        ease: `steps(${turns})`,
        onUpdate() {
          text.textContent = state.n >= turns ? end : ABC[1 + ((i * 7 + Math.round(state.n) * 5) % 26)]!
          gsap.fromTo(flap, { "--lc-fold": "-80deg" }, { "--lc-fold": "0deg", duration: 0.08, overwrite: true })
        },
        onComplete: () => void (text.textContent = end),
        onInterrupt: () => void (text.textContent = end),
      })
    }
    all(root, "[data-lc-flap]").forEach(flip)
    return onceVisible(all(root, "[data-lc-stamp]"), (el) => gsap.from(el, { scale: 2, autoAlpha: 0, duration: 0.35, ease: "power4.in", delay: Math.random() * 0.4 }))
  },
  /** The visitors' eyes follow the pointer; choosing one brings the name in; the backdrop leans away from the pointer. */
  "box-set"(root) {
    const eyes = all<HTMLElement>(root, ".bx-guest")
    const scene = root.querySelector("[data-bx-scene]")
    const look = (e: PointerEvent) => {
      for (const g of eyes) {
        const r = g.getBoundingClientRect()
        if (!r.width) continue
        const dx = e.clientX - r.left - r.width / 2
        const dy = e.clientY - r.top - r.height / 2
        const d = Math.max(60, Math.hypot(dx, dy))
        g.style.setProperty("--ex", String(dx / d))
        g.style.setProperty("--ey", String(dy / d))
      }
      if (scene) gsap.to(scene, { x: (0.5 - e.clientX / window.innerWidth) * 36, duration: 1.2, ease: "power3.out", overwrite: "auto" })
    }
    const enter = (e: Event) => {
      if (!(e.target as Element).matches("[name=bx-who]")) return
      gsap.from(all(root, "[data-pf-line] > span"), { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.2 })
      gsap.from(all(root, ".bx-words > :not(h1), .bx-now"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.07, delay: 0.45 })
      const still = root.querySelector(".bx-still img, .bx-poster")
      if (still) gsap.from(still, { scale: 1.14, duration: 2, ease: "expo.out", delay: 0.1 })
    }
    root.addEventListener("pointermove", look)
    root.addEventListener("change", enter)
    return () => {
      root.removeEventListener("pointermove", look)
      root.removeEventListener("change", enter)
    }
  },

  /** The hello is spoken letter by letter; the flower turns with the page and spins when pressed. */
  "small-talk"(root, scroller) {
    const stops = [talkingLinks(root), dot(root)]
    const said = all<HTMLElement>(root, ".pf-hero__role, .pf-hero__tagline").map((el) => SplitText.create(el, { type: "words,chars" }))
    const chars = said.flatMap((s) => s.chars)
    const back = () => said.forEach((s) => s.revert())
    gsap.from(chars, { autoAlpha: 0, filter: "blur(6px)", y: 5, duration: 0.5, ease: "power2.out", delay: 0.35, stagger: { amount: Math.min(1.1, chars.length * 0.012) }, onComplete: back, onInterrupt: back })
    const bloom = root.querySelector<HTMLElement>("[data-st-bloom]")
    if (bloom) {
      const state = { scroll: 0, spin: 0 }
      const draw = () => bloom.style.setProperty("--st-turn", String(state.scroll + state.spin))
      gsap.to(state, { scroll: 46, ease: "none", onUpdate: draw, scrollTrigger: { trigger: root, scroller, start: "top top", end: "bottom bottom", scrub: 0.8 } })
      const spin = () => gsap.to(state, { spin: "+=40", duration: 1.8, ease: "elastic.out(1,.55)", overwrite: true, onUpdate: draw })
      bloom.addEventListener("click", spin)
      stops.push(() => bloom.removeEventListener("click", spin))
    }
    return () => stops.forEach((s) => s())
  },

  /** Everything lands on the desk once the counter has gone. Loose cards can be thrown, by finger too; the postcard leans to the pointer. */
  "loose-ends"(root) {
    const wait = untilClear(root.querySelector("[data-le-load]"))
    // GSAP takes over the CSS `rotate`, so every tween has to end on the card's own angle
    const angle = (el: HTMLElement) => parseFloat(el.style.getPropertyValue("--le-turn")) || 0
    // the landing point is spelled out: a card made draggable mid-fall would otherwise keep its offset
    const land = gsap.timeline({ delay: Math.max(0, wait - 0.35) })
    all<HTMLElement>(root, "[data-le-drop]").forEach((el, i) => {
      const way = i % 2 ? 1 : -1
      land.fromTo(el, { y: -140, x: way * 40, scale: 1.35, rotation: way * 16 }, { y: 0, x: 0, scale: 1, rotation: angle(el), duration: 0.6, ease: "power2.in" }, i * 0.08)
      land.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "none" }, i * 0.08)
    })
    // a throttled tab must not leave the desk empty
    const landed = window.setTimeout(() => land.progress(1), (wait + 2) * 1000)
    const mark = root.querySelector(".le-mark")
    if (mark) gsap.from(mark, { scale: 1.7, autoAlpha: 0, duration: 0.3, ease: "power4.in", delay: wait + 0.75 })

    const mouse = window.matchMedia("(pointer: fine)").matches
    let top = 5
    const drags = all<HTMLElement>(root, "[data-le-loose]")
      .filter((el) => mouse || el.dataset.leLoose !== "mouse")
      .map((el) => {
        el.classList.add("le-can-drag")
        let lean: gsap.core.Tween | undefined
        const settle = () => gsap.to(el, { rotation: angle(el), scale: 1, duration: 0.6, ease: "back.out(2)", overwrite: "auto" })
        return Draggable.create(el, {
          type: "x,y",
          bounds: el.closest(".pf-sec"),
          edgeResistance: 0.7,
          inertia: true,
          zIndexBoost: false,
          minimumMovement: 4,
          onPress() {
            el.style.position = "relative"
            el.style.zIndex = String(++top)
            el.classList.add("is-held")
            gsap.to(el, { scale: 1.06, duration: 0.25, ease: "back.out(3)", overwrite: "auto" })
          },
          onDrag() {
            lean?.kill()
            lean = gsap.to(el, { rotation: angle(el) + gsap.utils.clamp(-14, 14, this.deltaX * 1.6), duration: 0.3 })
          },
          onRelease() {
            el.classList.remove("is-held")
            settle()
          },
        })[0]!
      })
    const card = root.querySelector<HTMLElement>("[data-le-tilt]")
    const area = card?.closest<HTMLElement>(".pf-sec")
    const lean = (e: PointerEvent) => {
      const r = area!.getBoundingClientRect()
      gsap.to(card, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 9, rotationX: (0.5 - (e.clientY - r.top) / r.height) * 7, duration: 0.9, ease: "power3.out", overwrite: "auto" })
    }
    const rest = () => gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.9, ease: "power3.out", overwrite: "auto" })
    const timer = window.setTimeout(() => {
      if (!mouse || !area) return
      area.addEventListener("pointermove", lean)
      area.addEventListener("pointerleave", rest)
    }, (wait + 1) * 1000)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(landed)
      drags.forEach((d) => d.kill())
      all(root, ".le-can-drag").forEach((el) => el.classList.remove("le-can-drag", "is-held"))
      area?.removeEventListener("pointermove", lean)
      area?.removeEventListener("pointerleave", rest)
    }
  },
}
