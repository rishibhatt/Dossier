import type { IconDefinition } from "@fortawesome/free-brands-svg-icons"
import {
  faBehance,
  faDribbble,
  faGithub,
  faGoogleScholar,
  faHouzz,
  faImdb,
  faInstagram,
  faLinkedinIn,
  faMedium,
  faPinterestP,
  faResearchgate,
  faSoundcloud,
  faSpotify,
  faTiktok,
  faVimeoV,
  faXTwitter,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons"
import type { ReactNode } from "react"

import type { SocialPlatform } from "@/lib/portfolio/links"

/** The companies' own marks (Font Awesome Brands, CC BY 4.0), in currentColor so every theme tints them. */
const BRANDS: Partial<Record<SocialPlatform, IconDefinition>> = {
  linkedin: faLinkedinIn,
  github: faGithub,
  x: faXTwitter,
  instagram: faInstagram,
  behance: faBehance,
  dribbble: faDribbble,
  youtube: faYoutube,
  medium: faMedium,
  pinterest: faPinterestP,
  vimeo: faVimeoV,
  houzz: faHouzz,
  imdb: faImdb,
  spotify: faSpotify,
  soundcloud: faSoundcloud,
  tiktok: faTiktok,
  researchgate: faResearchgate,
  scholar: faGoogleScholar,
}

/** Line glyphs for the platforms that set does not carry. 24px grid. */
const GLYPHS: Partial<Record<SocialPlatform, ReactNode>> = {
  archdaily: <path d="M4 21V10l8-6 8 6v11M9 21v-6a3 3 0 0 1 6 0v6" />,
  mandy: <path d="M4 18V6l8 8 8-8v12" />,
  backstage: <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5l-5.4 3 1.2-6-4.5-4.2 6.1-.7z" />,
  practo: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 7.5v9M7.5 12h9" />
    </>
  ),
  doctolib: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M12 7.5v9M7.5 12h9" />
    </>
  ),
  website: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 2.5a14 14 0 0 0 0 19 14 14 0 0 0 0-19M2.5 12h19" />
    </>
  ),
}

/** Inline SVG only: these render on the server, in the studio and in the ZIP export. */
export function SocialIcon({ platform, className }: { platform: SocialPlatform; className?: string }) {
  const brand = BRANDS[platform]?.icon
  if (brand)
    return (
      <svg className={className} viewBox={`0 0 ${brand[0]} ${brand[1]}`} width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false">
        <path d={brand[4] as string} />
      </svg>
    )
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {GLYPHS[platform]}
    </svg>
  )
}
