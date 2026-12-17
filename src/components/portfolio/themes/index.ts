import type { PortfolioSectionType } from "@/types/dossier"

import { bigNoise } from "./bigNoise"
import { driftglass } from "./driftglass"
import { nightShift } from "./nightShift"
import { paperTrail } from "./paperTrail"
import { silverHour } from "./silverHour"
import { slowSunday } from "./slowSunday"
import { softSignal } from "./softSignal"
import { sugarRush } from "./sugarRush"
import { trueNorth } from "./trueNorth"
import type { PortfolioTheme } from "./types"
import { zeroG } from "./zeroG"

/** Template id -> theme. Templates without an entry render with the shared sections only. */
const THEMES: Record<string, PortfolioTheme | undefined> = {
  driftglass,
  "paper-trail": paperTrail,
  "big-noise": bigNoise,
  "slow-sunday": slowSunday,
  "silver-hour": silverHour,
  "true-north": trueNorth,
  "soft-signal": softSignal,
  "zero-g": zeroG,
  "night-shift": nightShift,
  "sugar-rush": sugarRush,
}

export const themeFor = (templateId: string | undefined): PortfolioTheme | undefined => (templateId ? THEMES[templateId] : undefined)

/** Layouts a section can cycle through under this template. A theme's heroes replace the shared ones. */
export function themedVariantIds(type: PortfolioSectionType, shared: readonly string[], templateId: string | undefined): readonly string[] {
  const own = themeFor(templateId)?.sections[type]
  return type === "hero" && own ? Object.keys(own) : shared
}
