"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

import { MotionIcon, RollIcon } from "@/components/marketing/MotionIcon"
import { SocialIcon } from "@/components/portfolio/sections/SocialIcon"
import { MAKER } from "@/config/maker"
import { track } from "@/lib/analytics/track"
import { firstName } from "@/lib/firstName"

import { claimMakerNote } from "./turn"

/** 8 × 8 squares over the portrait. 37 shares no factor with 64, so they clear in a scattered order that never changes. */
const PIXELS = Array.from({ length: 64 }, (_, i) => (i * 37) % 64)

/** Who made Dossier, and how to reach them. A small card in the corner that blocks nothing and is shown once. */
export function MakerNote({ name, onClose }: { name: string; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const first = firstName(name)
  const leave = () => {
    setLeaving(true)
    window.setTimeout(onClose, 200)
  }
  const click = (to: string) => () => (track("maker_note_clicked", { to }), leave())
  return (
    <aside className="mk-note" data-leaving={leaving || undefined} aria-label={`A note from ${MAKER.short}, who makes Dossier`}>
      <div className="mk-face" aria-hidden>
        <Image src={MAKER.avatar} alt="" width={256} height={256} sizes="128px" />
        {PIXELS.map((order, i) => (
          <i key={i} style={{ animationDelay: `${250 + order * 11}ms` }} />
        ))}
      </div>
      <div className="mk-copy">
        <p className="mk-hi">
          Hi{first ? ` ${first}` : ""}, I&rsquo;m <span className="sr-only">{MAKER.short}.</span>
          <b aria-hidden>
            {[...MAKER.short].map((c, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {c}
              </span>
            ))}
          </b>
        </p>
        <p>I design and build Dossier. If you want a portfolio made just for you, or have a project in mind, write to me.</p>
        <p className="mk-links">
          <a href={MAKER.linkedin} target="_blank" rel="noopener noreferrer" onClick={click("linkedin")}>
            <RollIcon>
              <SocialIcon platform="linkedin" className="size-4" />
            </RollIcon>
            LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={MAKER.x} target="_blank" rel="noopener noreferrer" onClick={click("x")} aria-label="X (opens in a new tab)">
            <RollIcon>
              <SocialIcon platform="x" className="size-4" />
            </RollIcon>
          </a>
        </p>
      </div>
      <button type="button" aria-label="Close" onClick={() => (track("maker_note_closed"), leave())}>
        <MotionIcon name="close" />
      </button>
    </aside>
  )
}

/** For people who published before the note existed, or left the studio straight from the publish window. */
export function MakerNoteOnce({ name }: { name: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!claimMakerNote()) return
      track("maker_note_shown", { source: "dashboard" })
      setOpen(true)
    }, 4000)
    return () => window.clearTimeout(t)
  }, [])
  return open ? <MakerNote name={name} onClose={() => setOpen(false)} /> : null
}
