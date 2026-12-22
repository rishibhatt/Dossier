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

/** An original two-beat opening hit: a low drum struck twice, then a short chord that opens up. Made on the spot, no file. */
function hit(audio: AudioContext) {
  const out = audio.createDynamicsCompressor()
  out.connect(audio.destination)
  const t0 = audio.currentTime + 0.02
  const drum = (at: number, from: number, to: number, level: number, tail: number) => {
    const o = audio.createOscillator()
    const g = audio.createGain()
    o.frequency.setValueAtTime(from, at)
    o.frequency.exponentialRampToValueAtTime(to, at + 0.14)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(level, at + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, at + tail)
    o.connect(g).connect(out)
    o.start(at)
    o.stop(at + tail)
  }
  drum(t0, 150, 52, 0.8, 0.4)
  drum(t0 + 0.24, 120, 38, 1, 1.3)
  const filter = audio.createBiquadFilter()
  const chord = audio.createGain()
  const at = t0 + 0.24
  filter.type = "lowpass"
  filter.frequency.setValueAtTime(180, at)
  filter.frequency.exponentialRampToValueAtTime(2600, at + 0.35)
  filter.frequency.exponentialRampToValueAtTime(160, at + 2)
  chord.gain.setValueAtTime(0.0001, at)
  chord.gain.exponentialRampToValueAtTime(0.16, at + 0.1)
  chord.gain.exponentialRampToValueAtTime(0.0001, at + 2.2)
  filter.connect(chord).connect(out)
  // F, C, G and A, each doubled slightly out of tune
  for (const f of [87.31, 130.81, 196, 220])
    for (const detune of [-7, 7]) {
      const o = audio.createOscillator()
      o.type = "sawtooth"
      o.frequency.value = f
      o.detune.value = detune
      o.connect(filter)
      o.start(at)
      o.stop(at + 2.3)
    }
}

const remember = (area: "localStorage" | "sessionStorage", key: string, value?: string) => {
  try {
    if (value === undefined) return window[area].getItem(key)
    window[area].setItem(key, value)
  } catch {
    // storage can be blocked: the choice then lasts until the page is closed
  }
  return null
}

/** Box Set: sound for the opening, the page held still behind it, and the visitor remembered for the session. */
function opening(root: HTMLElement, inStudio: boolean) {
  const cover = root.querySelector<HTMLElement>("[data-bx-intro]")
  const go = cover?.querySelector<HTMLInputElement>(".bx-go")
  const main = root.querySelector<HTMLElement>(".pf-main")
  const again = root.querySelector<HTMLButtonElement>("[data-bx-switch]")
  if (!cover || !go || !main || !again) return () => {}
  const guests = all<HTMLInputElement>(cover, "[name=bx-who]")
  const sounds = all<HTMLButtonElement>(root, "[data-bx-sound]")
  const key = `pf-guest:${window.location.pathname}`
  let audio: AudioContext | undefined
  let on = remember("localStorage", "pf-sound") !== "off"

  const sync = () => {
    const open = !guests.some((g) => g.checked) && (root.hasAttribute("data-bx-ask") || !(root.matches(":target") || root.querySelector(":target")))
    main.inert = open
    again.hidden = open
    sounds.forEach((b) => {
      b.hidden = false
      b.setAttribute("aria-pressed", String(on))
    })
  }
  const play = () => {
    if (!on) return
    audio ??= new AudioContext()
    void audio.resume()
    hit(audio)
  }
  const change = (e: Event) => {
    if (e.target === go && go.checked) play()
    const guest = guests.find((g) => g === e.target)
    if (!guest) return
    root.removeAttribute("data-bx-ask")
    if (!inStudio) remember("sessionStorage", key, guest.value)
    sync()
    again.focus({ preventScroll: true })
  }
  const toggle = () => {
    on = !on
    remember("localStorage", "pf-sound", on ? "on" : "off")
    if (!on) void audio?.suspend()
    sync()
  }
  const ask = () => {
    root.setAttribute("data-bx-ask", "")
    guests.forEach((g) => (g.checked = false))
    go.checked = true
    sync()
    guests[0]?.focus({ preventScroll: true })
  }
  const skip = () => {
    const last = guests[guests.length - 1]!
    last.checked = true
    last.dispatchEvent(new Event("change", { bubbles: true }))
  }
  // arrow keys move between visitors without choosing one; Space or Enter chooses
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") return skip()
    const i = guests.indexOf(e.target as HTMLInputElement)
    if (e.key === "Enter") (e.target as HTMLElement).click()
    if (i < 0 || !e.key.startsWith("Arrow")) return
    e.preventDefault()
    guests[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : guests.length - 1)) % guests.length]!.focus()
  }
  const still = (e: Event) => e.preventDefault()

  const last = inStudio ? null : remember("sessionStorage", key)
  const back = guests.find((g) => g.value === last)
  if (back && !guests.some((g) => g.checked)) back.checked = true
  sync()
  cover.addEventListener("change", change)
  cover.addEventListener("keydown", keys)
  cover.addEventListener("wheel", still, { passive: false })
  window.addEventListener("hashchange", sync)
  sounds.forEach((b) => b.addEventListener("click", toggle))
  again.addEventListener("click", ask)
  return () => {
    void audio?.close()
    main.inert = false
    cover.removeEventListener("change", change)
    cover.removeEventListener("keydown", keys)
    cover.removeEventListener("wheel", still)
    window.removeEventListener("hashchange", sync)
    sounds.forEach((b) => b.removeEventListener("click", toggle))
    again.removeEventListener("click", ask)
  }
}

/** The reader's own time. Only a place name is known for the owner, so the page never guesses their time zone. */
function clock(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>("[data-pf-clock]")
  const time = el?.querySelector("time")
  if (!el || !time) return () => {}
  const tick = () => {
    const d = new Date()
    time.textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    el.style.setProperty("--h", `${(d.getHours() % 12) * 30 + d.getMinutes() / 2}deg`)
    el.style.setProperty("--m", `${d.getMinutes() * 6}deg`)
  }
  tick()
  el.hidden = false
  const timer = window.setInterval(tick, 5000)
  return () => window.clearInterval(timer)
}

/** The studio shows the page in a box: full-height parts measure that box, not the window. */
function boxHeight(root: HTMLElement, box: HTMLElement) {
  const ro = new ResizeObserver(() => root.style.setProperty("--pf-vh", `${box.clientHeight}px`))
  ro.observe(box)
  return () => ro.disconnect()
}

/** Behaviour that is not motion, so it also runs with reduced motion. Returns its cleanup. */
export function enhance(root: HTMLElement) {
  const box = root.closest<HTMLElement>("[data-canvas-scroll]")
  const stops = [spy(root), rails(root), opening(root, Boolean(box)), clock(root)]
  if (box) stops.push(boxHeight(root, box))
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
