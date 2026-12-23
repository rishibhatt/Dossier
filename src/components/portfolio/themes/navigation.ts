/**
 * Section navigation for every look: smooth scrolling, the current-section mark and the phone menu. Works on the
 * window and inside the studio's scaled scroll box. Returns its cleanup.
 *
 * The ZIP export ships this function as text, so it must stay self-contained: no imports and nothing from this module.
 */
export function navigation(root: HTMLElement) {
  const box = root.closest<HTMLElement>("[data-canvas-scroll]")
  const view = box ?? document.documentElement
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
  const links = () => Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-th-spy]"))
  const find = (hash: string) => {
    const id = hash.slice(1)
    return id === root.id ? root : id ? root.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null
  }
  /** Where a page position sits in the scroller. The studio draws the page scaled down, so its sizes are divided back. */
  const offset = (y: number) => {
    if (!box) return y
    const r = box.getBoundingClientRect()
    return (y - r.top) / (r.width / box.offsetWidth || 1)
  }

  /* ---------- current section ---------- */
  let going: HTMLElement | null = null
  // after a link, that section stays marked until the reader moves the page: a short one may never reach the reading line
  let kept = false
  let tick = 0

  const centre = () => {
    for (const nav of new Set(links().map((a) => a.closest("nav")))) {
      const a = nav?.querySelector<HTMLElement>("[aria-current]")
      if (!a || (nav!.scrollWidth <= nav!.clientWidth && nav!.scrollHeight <= nav!.clientHeight)) continue
      nav!.scrollTo({ left: a.offsetLeft - nav!.clientWidth / 2 + a.clientWidth / 2, top: a.offsetTop - nav!.clientHeight / 2 + a.clientHeight / 2 })
    }
  }
  const mark = (id: string) => {
    let changed = false
    for (const a of links()) {
      const on = a.hash.slice(1) === id
      if (on === a.hasAttribute("aria-current")) continue
      changed = true
      if (on) a.setAttribute("aria-current", "true")
      else a.removeAttribute("aria-current")
    }
    if (changed) centre()
  }
  const markOf = (el: Element) => (el === root || el.classList.contains("pf-sec--hero") ? root.id : el.id)
  const spy = () => {
    tick = 0
    if (going || kept) return
    const secs = Array.from(root.querySelectorAll(".pf-sec")).map((el) => ({ el, r: el.getBoundingClientRect() }))
    // a short last section never reaches the reading line, so the end of the page counts as it
    const end = view.scrollTop > 0 && view.scrollTop + view.clientHeight >= view.scrollHeight - 2
    const line = view.clientHeight * 0.45
    const on = end ? secs.reduce<(typeof secs)[number] | undefined>((a, b) => (a && a.r.bottom > b.r.bottom ? a : b), undefined) : secs.findLast(({ r }) => offset(r.top) <= line && offset(r.bottom) > line)
    if (on) mark(markOf(on.el))
  }
  const onScroll = () => {
    tick ||= requestAnimationFrame(spy)
  }

  /* ---------- scrolling ---------- */
  let frame = 0
  const stop = () => {
    if (!going && !kept) return
    cancelAnimationFrame(frame)
    going = null
    kept = false
    onScroll()
  }
  const jump = (top: number) => view.scrollTo({ top, behavior: "instant" })
  /** The target is measured again on every frame, and held a moment after landing, so late pictures and fonts cannot shift it. */
  const go = (el: HTMLElement, smooth: boolean) => {
    stop()
    going = el
    kept = true
    mark(markOf(el))
    const target = () => Math.max(0, Math.min(view.scrollHeight - view.clientHeight, offset(el.getBoundingClientRect().top) + view.scrollTop - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)))
    const from = view.scrollTop
    const ms = smooth && !calm.matches ? Math.min(1000, 450 + Math.abs(target() - from) * 0.15) : 0
    const start = performance.now()
    let settled = start + ms
    const step = (now: number) => {
      const t = ms ? Math.min(1, Math.max(0, now - start) / ms) : 1
      const y = target()
      const top = from + (y - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)
      if (Math.abs(view.scrollTop - top) >= 1) jump(top)
      if (document.readyState !== "complete") settled = Math.max(settled, now)
      if (now - settled < 1200) frame = requestAnimationFrame(step)
      else going = null
    }
    step(start)
  }

  /* ---------- phone menu: a <details>, so it also opens before (or without) this script ---------- */
  let release: (() => void) | null = null
  const drawers = () => Array.from(root.querySelectorAll<HTMLDetailsElement>("[data-th-drawer]"))
  const close = (back = false) => {
    release?.()
    for (const d of drawers()) {
      if (!d.open) continue
      d.open = false
      if (back) d.querySelector("summary")?.focus({ preventScroll: true })
    }
  }
  const hold = (drawer: HTMLDetailsElement) => {
    if (release) return
    const { overflowY, scrollbarGutter } = view.style
    view.style.overflowY = "hidden"
    // keeps the width where the scrollbar takes room
    if (!box && window.innerWidth > view.clientWidth) view.style.scrollbarGutter = "stable"
    const still: HTMLElement[] = []
    for (let n: Element = drawer; n !== root && n.parentElement; n = n.parentElement)
      for (const s of n.parentElement.children)
        if (s !== n && s instanceof HTMLElement && !s.inert) {
          s.inert = true
          still.push(s)
        }
    release = () => {
      release = null
      view.style.overflowY = overflowY
      view.style.scrollbarGutter = scrollbarGutter
      still.forEach((s) => (s.inert = false))
    }
    const list = drawer.querySelector("nav")
    const first = list?.querySelector<HTMLElement>("[aria-current]") ?? list?.querySelector("a")
    if (!first) return
    // still sliding in: a plain focus() would scroll the page sideways to reach it
    first.focus({ preventScroll: true })
    list!.scrollTop = first.offsetTop - list!.clientHeight / 2
  }
  const onToggle = (e: Event) => {
    const d = e.target
    if (!(d instanceof HTMLDetailsElement) || !d.matches("[data-th-drawer]")) return
    if (d.open) hold(d)
    else release?.()
  }

  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[href^='#']")
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    close()
    const hash = a.getAttribute("href")!
    const el = find(hash)
    if (!el) return
    e.preventDefault()
    // Back to the plain address must not play an opening (Loose Ends) again
    root.setAttribute("data-pf-moved", "")
    // a real hash change keeps Back, sharing and :target working; its own jump is undone before it is painted
    if (!box && window.location.hash !== hash) {
      const y = view.scrollTop
      window.location.hash = hash
      jump(y)
    }
    go(el, true)
    if (!el.hasAttribute("tabindex")) {
      el.tabIndex = -1
      el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true })
    }
    el.focus({ preventScroll: true })
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && release) {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else stop()
  }
  // Back and Forward restore their own position; our own hash change lands here too and must not stop the scroll
  const onPop = () => {
    if (going && window.location.hash === `#${going.id}`) return
    stop()
  }
  // turned or widened past the phone layout while open: the button is gone, so the menu must not keep the page locked
  const ro = new ResizeObserver(() => {
    if (release && !drawers().some((d) => d.open && d.querySelector("summary")?.getClientRects().length)) close()
    onScroll()
  })

  const scroller: EventTarget = box ?? window
  const passive = { passive: true, capture: true } as const
  const halt = ["wheel", "touchstart", "pointerdown"] as const
  scroller.addEventListener("scroll", onScroll, { passive: true })
  halt.forEach((n) => window.addEventListener(n, stop, passive))
  window.addEventListener("popstate", onPop)
  document.addEventListener("keydown", onKey, true)
  root.addEventListener("click", onClick)
  root.addEventListener("toggle", onToggle, true)
  // a link can widen after it becomes current, so centre again once it is open
  root.addEventListener("transitionend", centre)
  ro.observe(root)

  mark(root.id)
  const start = box ? null : find(window.location.hash)
  const opened = drawers().find((d) => d.open)
  if (opened && start) close()
  else if (opened) hold(opened)
  // a shared link lands on its section again once the script runs; a reload or Back keeps the reader's own place
  if (start && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "navigate") go(start, false)

  return () => {
    stop()
    cancelAnimationFrame(tick)
    release?.()
    ro.disconnect()
    scroller.removeEventListener("scroll", onScroll)
    halt.forEach((n) => window.removeEventListener(n, stop, passive))
    window.removeEventListener("popstate", onPop)
    document.removeEventListener("keydown", onKey, true)
    root.removeEventListener("click", onClick)
    root.removeEventListener("toggle", onToggle, true)
    root.removeEventListener("transitionend", centre)
  }
}
