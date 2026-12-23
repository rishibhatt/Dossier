import type { PlanId } from "@/types/database"

export type { PlanId }

/** `polish` is the AI rewrite on the free resume tools; anonymous visitors get a small daily allowance. */
export type UsageKind = "parse" | "regenerate" | "refine" | "export" | "publish" | "polish"

export type PlanLimits = {
  /** Max published portfolios. */
  portfolios: number
  /** Max link-in-bio pages. Pages over the limit after a plan ends stay live and editable; only new ones stop. */
  linkPages: number
  /** Rolling 24h caps per usage kind. */
  daily: Record<UsageKind, number>
  zipExport: boolean
}

/** Limits for callers with no session. The builder needs an account, so every build action is closed (401). */
export const ANONYMOUS_LIMITS: PlanLimits = {
  portfolios: 0,
  linkPages: 0,
  daily: { parse: 0, regenerate: 0, refine: 0, export: 0, publish: 0, polish: 5 },
  zipExport: false,
}

export const PLAN_LIMITS: Record<PlanId, PlanLimits> = {
  free: {
    portfolios: 1,
    linkPages: 1,
    daily: { parse: 5, regenerate: 3, refine: 10, export: 0, publish: 10, polish: 20 },
    zipExport: false,
  },
  starter: {
    portfolios: 1,
    linkPages: 1,
    daily: { parse: 20, regenerate: 200, refine: 100, export: 20, publish: 30, polish: 100 },
    zipExport: true,
  },
  pro: {
    portfolios: 5,
    linkPages: 5,
    daily: { parse: 50, regenerate: 500, refine: 300, export: 50, publish: 60, polish: 200 },
    zipExport: true,
  },
}

/** Local development only, and only when asked for: no caps, so you can test the builder freely. Never active in production builds. */
export const DEV_UNLIMITED_LIMITS: PlanLimits = {
  portfolios: 9999,
  linkPages: 9999,
  daily: { parse: 99999, regenerate: 99999, refine: 99999, export: 99999, publish: 99999, polish: 99999 },
  zipExport: true,
}

// Plan limits and credits are enforced everywhere by default, including `next dev`. Set DEV_UNLIMITED=1 in .env.local to lift them while testing.
export const IS_DEV_UNLIMITED = process.env.NODE_ENV !== "production" && process.env.DEV_UNLIMITED === "1"

/** A plan with an expiry date (a Pro pass) falls back once it passes: to Starter if they own it, else Free. */
export function resolveEffectivePlan(plan: PlanId, planExpiresAt: string | null, ownsStarter = false): PlanId {
  if (plan === "free") return ownsStarter ? "starter" : "free"
  if (planExpiresAt && new Date(planExpiresAt).getTime() < Date.now()) return ownsStarter ? "starter" : "free"
  return plan
}
