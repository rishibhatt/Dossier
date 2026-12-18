"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useSyncExternalStore } from "react"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { messages } from "@/config/messages"
import { cn } from "@/lib/utils"

export type BuildVisualStep = 0 | 1 | 2

const ICONS: MotionIconName[] = ["upload", "palette", "globe"]
const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const

type PortfolioBuildStepperProps = {
  /** 0 = need file, 1 = pick a look, 2 = building */
  visualStep: BuildVisualStep
  /** 0..1 progress through the current step. Used while building. */
  progress?: number
  className?: string
}

/**
 * Three steps as page dots: the current one grows into an ink pill with its name and fills while the site builds,
 * finished steps are small ink dots with a tick, the rest are grey dots. The track between them fills as you go.
 */
const noop = () => () => {}

export function PortfolioBuildStepper({ visualStep, progress, className }: PortfolioBuildStepperProps) {
  const names = messages.build.stepNames
  const reduce = useReducedMotion()
  // The first paint shows the label outright (server HTML must not be invisible); only later step changes fade it in.
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  return (
    <nav aria-label="Build progress" className={cn("bf-steps", className)}>
      <ol>
        {names.map((name, i) => {
          const on = i === visualStep
          const done = i < visualStep
          return (
            <motion.li
              key={name}
              layout={!reduce}
              transition={SPRING}
              data-on={on || undefined}
              data-done={done || undefined}
              aria-current={on ? "step" : undefined}
            >
              {on && progress !== undefined ? <span className="bf-steps-fill" style={{ scale: `${Math.max(0.06, progress)} 1` }} aria-hidden /> : null}
              <motion.span layout={!reduce ? "position" : false} className="bf-steps-mark" data-play={on || undefined} aria-hidden>
                <MotionIcon name={done ? "check" : ICONS[i]!} />
              </motion.span>
              {on ? (
                <motion.span className="bf-steps-name" initial={reduce || !hydrated ? false : { opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.25, delay: 0.08 }}>
                  {name}
                </motion.span>
              ) : (
                <span className="sr-only">{name}</span>
              )}
              <span className="sr-only">{done ? ", done" : on ? ", current step" : ""}</span>
            </motion.li>
          )
        })}
      </ol>
    </nav>
  )
}
