"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion"
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react"

import { LOOKS, type Look } from "@/components/marketing/looks"
import { SiteButton } from "@/components/marketing/primitives"
import { ROUTES } from "@/lib/constants/routes"

const DECK = [...LOOKS.slice(1, 7), LOOKS[0]]
const N = DECK.length
const STEP_MS = 4200
const EASE = { duration: 0.75, ease: [0.16, 1, 0.3, 1] } as const

/** Where a card sits for its place in the deck: 0 is in front, the last place is the one just flicked away. */
function pose(p: number, dir: number) {
  if (p === 0) return { x: "0%", y: "0%", rotate: 0, scale: 1, opacity: 1 }
  if (p === N - 1) return { x: dir > 0 ? "-60%" : "0%", y: dir > 0 ? "4%" : "0%", rotate: dir > 0 ? -10 : 0, scale: dir > 0 ? 0.92 : 1, opacity: 0 }
  const k = Math.min(p, 3)
  return { x: `${k * 5.5}%`, y: `${k * -5}%`, rotate: k * 3.5, scale: 1 - k * 0.07, opacity: p > 3 ? 0 : 1 }
}

/**
 * The looks as a deck of sites you flick through (after Fancy Components "Stacking Cards", built on framer-motion).
 * The front card sets the section colour. Drag or swipe the front card, use the arrows or the arrow keys.
 * It plays on its own while in view; hovering, focusing or touching it holds it, and Pause stops it. Reduced motion:
 * no autoplay and no flying cards.
 */
export function LooksDeck({ onLook }: { onLook: (l: Look) => void }) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [seen, setSeen] = useState(false)
  const running = !reduce && seen && !paused && !held
  const look = DECK[at]!

  const go = (d: number) => {
    setDir(d)
    setAt((a) => (a + d + N) % N)
  }

  useEffect(() => onLook(look), [look, onLook])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!running) return
    const t = window.setTimeout(() => go(1), STEP_MS)
    return () => window.clearTimeout(t)
  }, [running, at])

  const flick = (_: unknown, info: PanInfo) => {
    const push = info.offset.x + info.velocity.x * 0.2
    if (push < -90) go(1)
    else if (push > 90) go(-1)
  }

  return (
    <div className="hm-flick-grid">
      <div
        ref={box}
        className="hm-flick"
        role="group"
        aria-roledescription="carousel"
        aria-label="Looks"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "ArrowRight" ? go(1) : e.key === "ArrowLeft" ? go(-1) : undefined)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerDown={() => setHeld(true)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {DECK.map((l, i) => {
          const p = (i - at + N) % N
          const front = p === 0
          return (
            <motion.div
              key={l.id}
              className="hm-flick-card"
              style={{ zIndex: p === N - 1 && dir > 0 ? N + 1 : N - p, background: l.stage }}
              initial={false}
              animate={pose(p, dir)}
              transition={reduce ? { duration: 0 } : EASE}
              drag={front && !reduce ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.6}
              dragMomentum={false}
              onDragEnd={flick}
              whileDrag={{ rotate: -3, scale: 1.02 }}
              aria-hidden={!front}
            >
              <Image src={`/looks/${l.id}-desk.webp`} alt={`${l.name}: sample site for a ${l.role.toLowerCase()}`} width={1600} height={1000} sizes="(min-width: 1024px) 50vw, 90vw" draggable={false} priority={i < 2} />
            </motion.div>
          )
        })}
      </div>

      <div className="hm-flick-copy">
        <div className="hm-flick-name" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.h3
              key={look.id}
              custom={dir}
              initial={reduce ? false : { y: dir > 0 ? "100%" : "-100%" }}
              animate={{ y: "0%" }}
              exit={reduce ? undefined : { y: dir > 0 ? "-100%" : "100%" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              {look.name}
            </motion.h3>
          </AnimatePresence>
        </div>
        <p className="hm-flick-who">
          Worn by {look.person}, {look.role.toLowerCase()}. <span className="opacity-70">Sample.</span>
        </p>
        <SiteButton href={`${ROUTES.build}?look=${look.id}`} arrow className="mt-8">
          {`Use ${look.name}`}
        </SiteButton>

        <div className="hm-flick-ctl">
          <button type="button" className="hm-round" aria-label="Previous look" onClick={() => go(-1)}>
            <ArrowLeft aria-hidden />
          </button>
          <button type="button" className="hm-round" aria-label="Next look" onClick={() => go(1)}>
            <ArrowRight aria-hidden />
          </button>
          {reduce ? null : (
            <button type="button" className="hm-round hm-flick-play" aria-label={paused ? "Play the looks" : "Pause the looks"} aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
              <svg viewBox="0 0 100 100" aria-hidden focusable="false">
                <circle key={`${at}-${running}`} cx="50" cy="50" r="48" pathLength={1} data-run={running || undefined} style={{ animationDuration: `${STEP_MS}ms` }} />
              </svg>
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </button>
          )}
          <SiteButton href={ROUTES.looks} variant="paper" size="sm" className="ml-auto">
            See every look
          </SiteButton>
        </div>
      </div>
    </div>
  )
}
