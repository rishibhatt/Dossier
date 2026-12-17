import { Bricolage_Grotesque, Fraunces } from "next/font/google"

/**
 * Dossier Links' own type, apart from Dossier's Funnel: Bricolage Grotesque for the brand and the sans looks,
 * Fraunces (roman only) for the serif looks. Loaded here, not in the root layout, so only Links pages pay for them.
 */
const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-lk", axes: ["opsz", "wdth"], display: "swap" })
const serif = Fraunces({ subsets: ["latin"], variable: "--font-lk-serif", style: ["normal"], axes: ["opsz", "SOFT"], display: "swap" })

export const linksFonts = `${sans.variable} ${serif.variable}`
