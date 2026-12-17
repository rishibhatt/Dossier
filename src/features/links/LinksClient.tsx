"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { flushSync } from "react-dom"
import { useRouter } from "next/navigation"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

import { LINKS_EDITOR, LOOK_ORDER, sampleIn } from "@/features/links/content"
import { LinkPageMotion } from "@/features/tools/LinkPageClient"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { THEMES, type ThemeId } from "@/features/tools/linkPage"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const MOTION_OK = "(prefers-reduced-motion: no-preference)"

/** The claim field: the name carries over to the editor's username step (and a look, when one is picked). */
export function ClaimForm({ look, id = "lk-claim" }: { look?: ThemeId; id?: string }) {
  const [name, setName] = useState("")
  const router = useRouter()
  function claim(e: FormEvent) {
    e.preventDefault()
    const q = new URLSearchParams(look ? { look } : {})
    const clean = name.trim().toLowerCase().replace(/[^a-z0-9-]/g, "")
    if (clean) q.set("name", clean)
    router.push(`${LINKS_EDITOR}${q.size ? `?${q}` : ""}`)
  }
  return (
    <form onSubmit={claim} className="lk-claim">
      <label htmlFor={id} className="lk-claim-host">
        dossier-cv.com/l/
      </label>
      <input
        id={id}
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 30))}
        placeholder="yourname"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
      />
      <button type="submit" className="lk-btn">
        Claim your link
      </button>
    </form>
  )
}

/**
 * Fancy Components' "text rotate", rebuilt on CSS: one word swaps for the next, rolling up out of its own line.
 * Screen readers get the sentence once with the first word; reduced motion keeps the first word still.
 */
export function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return
    const t = setInterval(() => document.visibilityState === "visible" && setI((n) => (n + 1) % words.length), 2400)
    return () => clearInterval(t)
  }, [words.length])
  return (
    <span className="lk-rotate">
      <span className="sr-only">{words[0]}</span>
      <span className="lk-rotate-track" aria-hidden>
        <span key={words[i]} className="lk-rotate-word">
          {words[i]}
        </span>
      </span>
    </span>
  )
}

/**
 * The hero phone with a row of swatches under it. Switching looks runs through the View Transitions API
 * (transitions.dev's cross-fade), so the old page dissolves into the new one; browsers without it just swap.
 */
export function HeroPhone() {
  const [look, setLook] = useState<ThemeId>("noir")
  function pick(id: ThemeId) {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition && window.matchMedia(MOTION_OK).matches) doc.startViewTransition(() => flushSync(() => setLook(id)))
    else setLook(id)
  }
  const page = sampleIn(look)
  return (
    <div className="lk-hero-device">
      <div className="lk-phone lk-phone-hero">
        <LinkPageMotion theme={look} name={page.name}>
          <LinkPageView preview page={page} credit={false} />
        </LinkPageMotion>
      </div>
      <div className="lk-swatches" role="radiogroup" aria-label="Try a look on the sample page">
        {LOOK_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={look === id}
            aria-label={THEMES[id].label}
            title={THEMES[id].label}
            className="lk-swatch"
            style={{ "--sw": THEMES[id].bg, "--sw-ink": THEMES[id].btn === "transparent" ? THEMES[id].ink : THEMES[id].btn } as React.CSSProperties}
            onClick={() => pick(id)}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * Every look on one rail. On wide screens the section pins and vertical scroll walks the rail sideways
 * (ScrollTrigger, ease "none" so scroll and position stay one to one). On phones and under reduced motion it is
 * a native swipe row with snap points.
 */
export function LooksRail() {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
        const track = ref.current?.querySelector<HTMLElement>(".lk-rail-track")
        if (!track) return
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
        gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        })
      })
    },
    { scope: ref }
  )
  return (
    <div ref={ref} className="lk-rail">
      <div className="lk-rail-head lk-wrap">
        <h2 className="lk-h2">Six looks. All free.</h2>
        <p className="lk-lead">Each one sets your name in its own type and plays one short entrance when the page opens.</p>
      </div>
      <div className="lk-rail-track">
        {LOOK_ORDER.map((id) => (
          <figure key={id} className="lk-rail-item">
            <div className="lk-phone">
              <LinkPageView preview page={sampleIn(id)} credit={false} />
            </div>
            <figcaption>
              <span>{THEMES[id].label}</span>
              <a href={`${LINKS_EDITOR}?look=${id}`} className="lk-link">
                Use {THEMES[id].label}
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
