"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { clock, statusFor } from "@/features/dossier/components/live-build/buildCopy"
import { LiveBuild } from "@/features/dossier/components/live-build/LiveBuild"
import { messages } from "@/config/messages"
import { cn } from "@/lib/utils"
import { BUILD_STEPS, buildStepsDone, useParseProgressStore } from "@/store/useParseProgressStore"

/** The AI read can be silent for half a minute; past this, say so calmly. */
const SLOW_AFTER_MS = 20_000

/** What each step is doing, in the order of BUILD_STEPS. */
const STEP_INFO: Record<(typeof BUILD_STEPS)[number]["id"], { icon: MotionIconName; note: string }> = {
  read: { icon: "file", note: "Taking the text out of your PDF" },
  ai: { icon: "scan", note: "Sorting roles, projects and skills" },
  look: { icon: "palette", note: "Choosing a look that suits your work" },
  open: { icon: "globe", note: "Opening the editor" },
}

function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!on) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [on])
  return now
}

/**
 * The build screen: the site assembling itself inside a phone (a scan line runs while the PDF is read), and
 * beside it the four steps with what each is doing, an honest clock and Cancel. Once a look is chosen, its
 * colour glows behind the phone.
 */
export function ParsingLoader({ className, onCancel, frozen }: { className?: string; onCancel?: () => void; frozen?: boolean }) {
  const stage = useParseProgressStore((s) => s.stageIndex)
  const startedAt = useParseProgressStore((s) => s.startedAt)
  const fallback = useParseProgressStore((s) => s.preview.source === "fallback")
  const look = useParseProgressStore((s) => (s.stageIndex >= 4 ? s.preview.template?.bg : undefined))
  const now = useNow(!frozen)
  const [stageAt, setStageAt] = useState({ stage, at: now })
  if (stageAt.stage !== stage) setStageAt({ stage, at: now })

  const elapsed = startedAt ? now - startedAt : 0
  const done = buildStepsDone(stage)
  const slow = !frozen && stage >= 1 && stage < 2 && now - stageAt.at > SLOW_AFTER_MS

  return (
    <div className={cn("pl-root", className)} style={look ? ({ "--look": look } as React.CSSProperties) : undefined}>
      <div className="pl-copy">
        <h1 className="pl-h1">{messages.build.parsingHeading}</h1>

        <ol className="pl-steps" aria-label="Build steps">
          {BUILD_STEPS.map((s, i) => {
            const state = i < done ? "done" : i === done ? "on" : "wait"
            const info = STEP_INFO[s.id]
            return (
              <li key={s.id} data-state={state} aria-current={state === "on" ? "step" : undefined}>
                <span className="pl-dot" data-play={state === "on" || undefined} aria-hidden>
                  {state === "done" ? <Check strokeWidth={3} /> : <MotionIcon name={info.icon} />}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{s.label}</span>
                  <span className="pl-note">{info.note}</span>
                </span>
                <span className="sr-only">{state === "done" ? "done" : state === "on" ? "in progress" : "waiting"}</span>
              </li>
            )
          })}
        </ol>

        <div className="pl-foot">
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="truncate font-semibold" role="status">
              {statusFor(stage)}
              <span className="ml-2 font-normal tabular-nums text-[var(--site-ink-2)]">{Math.floor(elapsed / 1000)}s</span>
            </p>
            <p className="text-[0.9375rem] leading-snug text-[var(--site-ink-2)]">
              {fallback ? "Read without AI: check the fields in the editor." : slow ? "Reading takes longer on long resumes. It is still going." : "Keep this tab open."}
            </p>
          </div>
          {onCancel ? (
            <button type="button" onClick={onCancel} className="site-btn site-btn-ghost site-btn-sm shrink-0">
              <span className="site-btn-label">Cancel</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="pl-phone" data-scan={(stage < 2 && !frozen) || undefined}>
        <LiveBuild elapsed={clock(elapsed)} />
      </div>
    </div>
  )
}
