import type { PortfolioStylePreset } from "@/lib/design/stylePrompts"

/** Upload-flow style preset -> template ids it softly favours (see DesignBrief.prefer). */
export const STYLE_PRESET_TEMPLATE_BIAS: Record<PortfolioStylePreset, string[]> = {
  minimal_dev: ["driftglass", "night-shift", "soft-signal"],
  creative_dev: ["night-shift", "zero-g", "sugar-rush"],
  designer: ["zero-g", "driftglass", "silver-hour"],
  editorial: ["slow-sunday", "paper-trail", "silver-hour"],
  experimental: ["big-noise", "sugar-rush", "zero-g"],
}
