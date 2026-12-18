import type { ComponentType } from "react"

import type { NavItem } from "@/components/layouts/PortfolioShell"
import type { VariantProps } from "@/components/portfolio/sections/types"
import type { PortfolioSectionType } from "@/types/dossier"

/**
 * A theme gives one template its own components on top of the shared sections. Keys of `sections` are the
 * variant ids the studio already cycles, so saved plans keep working. `hero` replaces the shared heroes;
 * every other type adds to or overrides the shared variants. Server-safe: no hooks, no client imports.
 */
export type PortfolioTheme = {
  css: string
  sections: { [K in PortfolioSectionType]?: Record<string, ComponentType<VariantProps<K>>> }
  Nav?: ComponentType<{ items: NavItem[]; name: string }>
}
