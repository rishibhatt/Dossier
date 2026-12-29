import type { PlanId } from "@/lib/billing/plans"

/** From GET /api/kit, plus resumes and letters kept only in this browser. Paths are the public addresses. */
export type Kit = { plan: PlanId; resume: string | null; letter: boolean; site: string | null; links: string | null }

/** What the person just finished. */
export type Moment = "resume" | "letter" | "site" | "links"
/** Make something new, or put what exists where it helps: the link page on the resume, the site on the link page. */
export type StepId = Moment | "links-on-resume" | "site-on-links"

const ORDER: Record<Moment, StepId[]> = {
  resume: ["site", "letter", "links"],
  letter: ["resume", "site", "links"],
  site: ["site-on-links", "links", "resume", "letter"],
  links: ["links-on-resume", "resume", "site", "letter"],
}

const open: Record<StepId, (k: Kit) => boolean> = {
  resume: (k) => k.resume === null,
  letter: (k) => !k.letter,
  site: (k) => k.site === null,
  links: (k) => k.links === null,
  "links-on-resume": (k) => Boolean(k.resume),
  "site-on-links": (k) => Boolean(k.links),
}

/** What is still worth doing after `moment`, best first. Empty when everything is made. */
export const stepsAfter = (moment: Moment, kit: Kit): StepId[] => ORDER[moment].filter((s) => open[s](kit))

/** The kit with what was just finished marked as made ("" when its id or address is not known yet). */
export const withDone = (moment: Moment, kit: Kit): Kit => ({
  ...kit,
  resume: kit.resume ?? (moment === "resume" ? "" : null),
  letter: kit.letter || moment === "letter",
  site: kit.site ?? (moment === "site" ? "" : null),
  links: kit.links ?? (moment === "links" ? "" : null),
})
