"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { LINKS_EDITOR, LINKS_FOLDER, LINKS_LOGIN } from "@/features/links/content"
import { Swap } from "@/features/links/Swap"
import { useSessionUser } from "@/features/resume/lib/useSessionUser"
import { type ThemeId } from "@/features/tools/linkPage"

const MOTION_OK = "(prefers-reduced-motion: no-preference)"

/** "Log in", or "My links" once signed in. Hidden (space kept) while the session check runs, so neither one flashes. */
export function AccountLink() {
  const user = useSessionUser()
  return (
    <Link href={user ? LINKS_FOLDER : LINKS_LOGIN} className="lk-head-login" style={user === undefined ? { visibility: "hidden" } : undefined}>
      <Swap text={user ? "My links" : "Log in"} />
    </Link>
  )
}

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
        dossier-cv.com/@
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
 * Slide to unlock, from the iPhone lock screen: drag the knob to the end to go. It is a plain link underneath, so a
 * click, a tap or Enter also works; a drag that falls short springs back. The label shimmers like the original.
 */
export function SlideButton({ href, label, doneLabel }: { href: string; label: string; doneLabel?: string }) {
  const router = useRouter()
  const track = useRef<HTMLAnchorElement>(null)
  const knob = useRef<HTMLSpanElement>(null)
  const drag = useRef<{ from: number; max: number; at: number; moved: boolean } | null>(null)
  const [{ x, p }, setPos] = useState({ x: 0, p: 0 })
  const setX = (nx: number, m: number) => setPos({ x: nx, p: m ? nx / m : 0 })
  const [held, setHeld] = useState(false)
  const max = () => (track.current && knob.current ? track.current.clientWidth - knob.current.offsetWidth - 12 : 0)
  return (
    <Link
      ref={track}
      href={href}
      className="lk-slide"
      // A link is natively draggable; a browser drag would swallow the pointerup.
      draggable={false}
      data-held={held || undefined}
      style={{ "--x": `${x}px`, "--p": p } as React.CSSProperties}
      onClick={(e) => drag.current?.moved && e.preventDefault()}
    >
      <span
        ref={knob}
        className="lk-slide-knob"
        aria-hidden
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { from: e.clientX - x, max: max(), at: x, moved: false }
          setHeld(true)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const nx = Math.min(d.max, Math.max(0, e.clientX - d.from))
          if (Math.abs(nx) > 4) d.moved = true
          d.at = nx
          setX(nx, d.max)
        }}
        onPointerCancel={() => {
          setHeld(false)
          setX(0, 0)
          drag.current = null
        }}
        onPointerUp={() => {
          const d = drag.current
          setHeld(false)
          if (!d) return
          if (d.at >= d.max * 0.85) {
            setX(d.max, d.max)
            setTimeout(() => router.push(href), 220)
          } else setX(0, d.max)
          // Let the click that follows this pointerup see `moved`, then forget the drag.
          setTimeout(() => (drag.current = null), 0)
        }}
      >
        <ArrowRight />
      </span>
      <span className="lk-slide-label">{label}</span>
      {doneLabel ? (
        <span className="lk-slide-done" aria-hidden>
          {doneLabel}
        </span>
      ) : null}
    </Link>
  )
}

/** The closing claim: type a name, slide, and the knob uncovers the real address before the Studio opens with it. */
export function SlideClaim() {
  const [name, setName] = useState("")
  const clean = name.trim().toLowerCase().replace(/[^a-z0-9-]/g, "")
  const shown = clean || "yourname"
  return (
    <div className="lk-slide-claim">
      <label className="lk-slide-name">
        <span aria-hidden>@</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 30))}
          placeholder="yourname"
          aria-label="Your username"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      <SlideButton href={`${LINKS_EDITOR}${clean ? `?name=${clean}` : ""}`} label={`Slide to claim @${shown}`} doneLabel={`dossier-cv.com/@${shown}`} />
    </div>
  )
}
