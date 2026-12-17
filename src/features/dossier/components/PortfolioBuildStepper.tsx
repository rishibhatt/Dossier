"use client"

import { motion, useReducedMotion } from "framer-motion"

import { MotionIcon, type MotionIconName } from "@/components/marketing/MotionIcon"
import { messages } from "@/config/messages"
import { cn } from "@/lib/utils"

export type BuildVisualStep = 0 | 1 | 2

const ICONS: MotionIconName[] = ["upload", "palette", "globe"]

type PortfolioBuildStepperProps = {
  /** 0 = need file, 1 = pick a look, 2 = building */
  visualStep: BuildVisualStep
  /** 0..1 progress through the current step. Used while building. */
  progress?: number
  className?: string
}

/**
 * The three steps as one pill track (after Aceternity "Animated Tabs"): an ink pill slides to the current step and
 * fills from inside while the site builds; finished steps draw a tick. On phones only the current step shows its name.
 */
export function PortfolioBuildStepper({ visualStep, progress, className }: PortfolioBuildStepperProps) {
  const names = messages.build.stepNames
  const reduce = useReducedMotion()
  return (
    <nav aria-label="Build progress" className={cn("bf-steps", className)}>
      <ol>
        {names.map((name, i) => {
          const on = i === visualStep
          const done = i < visualStep
          return (
            <li key={name} data-on={on || undefined} data-done={done || undefined} aria-current={on ? "step" : undefined}>
              {on ? (
                <motion.span layoutId="bf-step-pill" className="bf-steps-pill" transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} aria-hidden>
                  {progress !== undefined ? <span className="bf-steps-fill" style={{ scale: `${Math.max(0.06, progress)} 1` }} /> : null}
                </motion.span>
              ) : null}
              <span className="bf-steps-mark" data-play={done || on || undefined} aria-hidden>
                <MotionIcon name={done ? "check" : ICONS[i]!} />
              </span>
              <span className="bf-steps-name">{name}</span>
              <span className="sr-only">{done ? ", done" : on ? ", current step" : ""}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
