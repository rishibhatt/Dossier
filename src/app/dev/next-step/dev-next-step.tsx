"use client"

import { useMemo, useState } from "react"

import { MakerNote } from "@/features/feedback/MakerNote"
import { NextStepDialog } from "@/features/next-step/NextStep"
import type { Kit, Moment } from "@/features/next-step/steps"

export function DevNextStep({ moment, made, plan }: { moment: string; made: string[]; plan: string }) {
  const [open, setOpen] = useState(true)
  const kit = useMemo<Kit>(
    () => ({ plan: plan as Kit["plan"], resume: made.includes("resume") ? "sample" : null, letter: made.includes("letter"), site: made.includes("site") ? "/u/sample" : null, links: made.includes("links") ? "/@sample" : null }),
    [made, plan]
  )
  return (
    <main className="site min-h-dvh p-8">
      <button type="button" className="site-btn site-btn-primary" onClick={() => setOpen(true)}>
        Open
      </button>
      <NextStepDialog open={open} onClose={() => setOpen(false)} title="Your resume is downloading" detail="Sam-Okafor-Resume.pdf" moment={moment as Moment} kit={kit} />
    </main>
  )
}

export function DevNote() {
  const [open, setOpen] = useState(true)
  return <main className="site min-h-dvh">{open ? <MakerNote name="SAM OKAFOR" onClose={() => setOpen(false)} /> : <p>Closed</p>}</main>
}
