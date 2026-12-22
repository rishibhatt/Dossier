import { firstOfType } from "@/components/portfolio/sections/anchors"
import { has } from "@/components/portfolio/sections/primitives"
import { matchProfession, portfolioGroup } from "@/lib/portfolio/professions"
import type { PortfolioDocument, PortfolioSectionType } from "@/types/dossier"

import { isNow } from "./parts"

/** What a look draws behind and beside someone's work. Follows the profession read from the resume. */
export type Scene = "sound" | "spot" | "code" | "pulse" | "frames" | "lines"

const SCENES: Record<string, Scene | undefined> = {
  musician: "sound",
  actor: "spot",
  choreographer: "spot",
  "software-engineer": "code",
  doctor: "pulse",
  therapist: "pulse",
}

/** The field saved on the page, else the one their title names. */
const professionOf = (doc: PortfolioDocument) => doc.portfolioMeta?.profession ?? matchProfession(firstOfType(doc, "hero")?.data.title)?.id ?? ""

export function sceneOf(doc: PortfolioDocument): Scene {
  const profession = professionOf(doc)
  const own = SCENES[profession]
  if (own) return own
  const group = portfolioGroup({ ...doc.portfolioMeta, profession })
  return group === "visual" ? "frames" : group === "performer" ? "spot" : "lines"
}

type Headings = Partial<Record<PortfolioSectionType, string>>

const DEFAULTS: Headings = { projects: "Featured work", experience: "The story so far", skills: "Known for" }

const HEADINGS: Record<string, Headings | undefined> = {
  musician: { projects: "Music and projects", experience: "On stage and in the studio", skills: "Instruments and tools" },
  actor: { projects: "Productions", experience: "Roles so far", skills: "Range" },
  choreographer: { projects: "Pieces", experience: "Companies and stages", skills: "Styles" },
  photographer: { projects: "Series", skills: "Behind the camera" },
  architect: { projects: "Buildings and places" },
  chef: { projects: "Menus and projects", experience: "Kitchens", skills: "In the kitchen" },
  "software-engineer": { projects: "Shipped", experience: "Where I have built", skills: "The stack" },
  doctor: { projects: "Research and projects", experience: "Hospitals and clinics", skills: "Areas of care", certifications: "Licences and training" },
  therapist: { projects: "Research and projects", experience: "Where I have practised", skills: "Areas of care", certifications: "Licences and training" },
  lawyer: { projects: "Matters and projects", experience: "Chambers and firms", skills: "Practice areas" },
  "chartered-accountant": { projects: "Engagements", experience: "Firms and clients", skills: "Practice areas" },
  researcher: { projects: "Research", experience: "Labs and posts", skills: "Methods" },
  teacher: { projects: "Courses and projects", experience: "Classrooms", skills: "What I teach with" },
}

/** Section headings in the words of the person's own field. */
export const headingFor = (doc: PortfolioDocument, type: PortfolioSectionType) => HEADINGS[professionOf(doc)]?.[type] ?? DEFAULTS[type]

/** Facts from the resume, never invented: the job they hold now, and where they are. */
export function factsOf(doc: PortfolioDocument) {
  const job = firstOfType(doc, "experience")?.data.items.find((e) => isNow(e.duration))
  const place = firstOfType(doc, "contact")?.data.location?.trim()
  return { now: job ? [job.role, job.company].filter(has).join(", ") : "", place: place ?? "" }
}
