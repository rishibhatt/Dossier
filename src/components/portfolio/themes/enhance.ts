"use client"

const all = <E extends Element>(root: ParentNode, s: string) => Array.from(root.querySelectorAll<E>(s))

/** Marks the nav link of the section on screen, and keeps it in view when the nav itself scrolls sideways. */
function spy(root: HTMLElement) {
  const links = all<HTMLAnchorElement>(root, "[data-th-spy]")
  if (!links.length) return () => {}
  const bar = links[0]!.closest("nav")
  const centre = () => {
    const a = bar?.querySelector<HTMLElement>("[aria-current]")
    if (a && bar!.scrollWidth > bar!.clientWidth) bar!.scrollTo({ left: a.offsetLeft - bar!.clientWidth / 2 + a.clientWidth / 2 })
  }
  // a link can widen after it becomes current, so centre again once it is open
  bar?.addEventListener("transitionend", centre)
  const set = (id: string) => {
    links.forEach((a) => (a.hash.slice(1) === id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")))
    centre()
  }
  set("pf-top")
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) set(e.target.classList.contains("pf-sec--hero") ? "pf-top" : e.target.id)
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  )
  all(root, ".pf-sec").forEach((s) => io.observe(s))
  return () => {
    bar?.removeEventListener("transitionend", centre)
    io.disconnect()
  }
}

/** Arrows for a carousel that is wider than its frame. */
function rails(root: HTMLElement) {
  const stops = all<HTMLElement>(root, "[data-th-rail]").map((rail) => {
    const track = rail.querySelector<HTMLElement>(".th-rail__track")
    const steps = rail.querySelector<HTMLElement>(".th-steps")
    if (!track || !steps) return () => {}
    const buttons = all<HTMLButtonElement>(steps, "button")
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth
      steps.hidden = max < 8
      buttons[0]!.disabled = track.scrollLeft < 4
      buttons[1]!.disabled = track.scrollLeft > max - 4
    }
    const step = (e: Event) => {
      const dir = Number((e.currentTarget as HTMLElement).dataset.thStep)
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      track.scrollBy({ left: dir * ((track.firstElementChild?.clientWidth ?? 300) + 20), behavior: smooth ? "smooth" : "auto" })
    }
    const ro = new ResizeObserver(sync)
    ro.observe(track)
    track.addEventListener("scroll", sync, { passive: true })
    buttons.forEach((b) => b.addEventListener("click", step))
    return () => {
      ro.disconnect()
      track.removeEventListener("scroll", sync)
      buttons.forEach((b) => b.removeEventListener("click", step))
    }
  })
  return () => stops.forEach((s) => s())
}

/** Gallery pictures open large over the page: arrows, arrow keys, swipe. Without a script the link opens the picture. */
function openViewer(root: HTMLElement, from: HTMLAnchorElement) {
  const set = from.closest("[data-pf-set]")
  // a project pages through its own pictures, a gallery through every picture that belongs to no project
  const list = all<HTMLAnchorElement>(set ?? root, "[data-pf-view]").filter((a) => a.closest("[data-pf-set]") === set)
  let i = list.indexOf(from)
  const d = document.createElement("dialog")
  d.className = "pf-viewer"
  d.setAttribute("aria-label", "Picture viewer")
  d.innerHTML = `<figure><img alt="" referrerpolicy="no-referrer"><figcaption></figcaption></figure><button type="button" data-go="0">Close</button><button type="button" data-go="-1" aria-label="Previous picture">&#8592;</button><button type="button" data-go="1" aria-label="Next picture">&#8594;</button>`
  const img = d.querySelector("img")!
  const show = (n: number) => {
    i = (n + list.length) % list.length
    const a = list[i]!
    img.src = a.href
    img.alt = a.querySelector("img")?.alt ?? ""
    d.querySelector("figcaption")!.textContent = `${img.alt ? `${img.alt}, ` : ""}${i + 1} of ${list.length}`
  }
  if (list.length < 2) all<HTMLElement>(d, "[data-go]:not([data-go='0'])").forEach((b) => (b.hidden = true))
  let x = 0
  d.addEventListener("pointerdown", (e) => (x = e.clientX))
  d.addEventListener("click", (e) => {
    const moved = e.clientX - x
    const go = (e.target as Element).closest<HTMLElement>("[data-go]")?.dataset.go
    if (go && go !== "0") show(i + Number(go))
    else if (!go && Math.abs(moved) > 40) show(i + (moved < 0 ? 1 : -1))
    else d.close()
  })
  d.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(i + 1)
    if (e.key === "ArrowLeft") show(i - 1)
  })
  d.addEventListener("close", () => d.remove())
  show(i)
  root.append(d)
  d.showModal()
}

/** Behaviour that is not motion, so it also runs with reduced motion. Returns its cleanup. */
export function enhance(root: HTMLElement) {
  const stops = [spy(root), rails(root)]
  const drawers = all<HTMLDetailsElement>(root, "[data-th-drawer]")
  const click = (e: MouseEvent) => {
    const t = e.target as Element
    if (t.closest("[data-th-drawer] nav a")) drawers.forEach((d) => (d.open = false))
    const view = t.closest<HTMLAnchorElement>("[data-pf-view]")
    if (!view || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    openViewer(root, view)
  }
  // pointing at one of a project's pictures puts it in the cover
  const swap = (e: Event) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("[data-pf-swap]")
    const cover = a?.closest(".pf-item, .pf-feature")?.querySelector<HTMLImageElement>(".pf-media img")
    if (a && cover && cover.src !== a.href) cover.src = a.href
  }
  const key = (e: KeyboardEvent) => {
    const open = e.key === "Escape" ? drawers.find((d) => d.open) : undefined
    if (!open) return
    open.open = false
    open.querySelector("summary")?.focus()
  }
  // a cover can stop loading when the other site moves it: drop the frame, not a broken picture
  const drop = (img: HTMLImageElement) => img.closest<HTMLElement>(".pf-media")?.setAttribute("hidden", "")
  const broken = (e: Event) => e.target instanceof HTMLImageElement && drop(e.target)
  all<HTMLImageElement>(root, ".pf-media img").forEach((img) => img.complete && !img.naturalWidth && img.currentSrc && drop(img))
  root.addEventListener("click", click)
  root.addEventListener("pointerover", swap)
  root.addEventListener("focusin", swap)
  root.addEventListener("keydown", key)
  root.addEventListener("error", broken, true)
  return () => {
    stops.forEach((s) => s())
    root.removeEventListener("click", click)
    root.removeEventListener("pointerover", swap)
    root.removeEventListener("focusin", swap)
    root.removeEventListener("keydown", key)
    root.removeEventListener("error", broken, true)
  }
}
