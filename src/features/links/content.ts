import { blankPage, type LinkPage, type ThemeId } from "@/features/tools/linkPage"

/**
 * Copy and sample data for the Dossier Links marketing site (/links). Samples are fictional and labelled as
 * samples wherever they show. No photos: samples use initials, so there is never a placeholder image.
 */

export const LINKS_HOME = "/links"
/** og:site_name on every Links page, so shares read as Links, not Dossier. */
export const LINKS_SITE = "Links by Dossier"

export const LINKS_EDITOR = "/links/studio"
/** When the comparison facts below were checked on the rivals' public pages. */
export const RIVALS_CHECKED = "2026-12-18"

export const editorHref = (look?: ThemeId) => (look ? `${LINKS_EDITOR}?look=${look}` : LINKS_EDITOR)

/** The looks in the order the site shows them. */
export const LOOK_ORDER: ThemeId[] = ["badge", "nova", "jaipur", "carpet", "atelier", "signal", "noir", "blush", "jade", "cobalt"]

const link = (id: string, title: string, url: string, extra: Partial<LinkPage["links"][number]> = {}) => ({ id, title, url, on: true, icon: false, ...extra })
const icon = (id: string, title: string, url: string) => ({ id, title, url, on: true, icon: true })

/** The page the home hero and the template pages show in every look. */
export const SAMPLE: LinkPage = {
  ...blankPage(),
  name: "Mira Sol",
  bio: "Illustrator. Picture books, posters, the odd album cover.",
  links: [
    link("a", "New book: The Night Garden", "https://example.com/night-garden", { featured: true }),
    link("b", "Print shop", "https://example.com/shop"),
    link("c", "Monthly sketch letter", "https://example.com/letter"),
    link("d", "Commissions open", "https://example.com/commissions"),
    link("e", "Process videos", "https://youtube.com/@sample"),
    icon("f", "Instagram", "https://instagram.com/sample"),
    icon("g", "Behance", "https://behance.net/sample"),
    icon("h", "Email", "mailto:mira@example.com"),
  ],
}

export const sampleIn = (theme: ThemeId): LinkPage => ({ ...SAMPLE, theme })

export type Profession = {
  slug: string
  /** "designers": reads after "Link in bio for". */
  who: string
  title: string
  description: string
  intro: string
  /** What to put on the page, most important first. */
  put: string[]
  look: ThemeId
  sample: LinkPage
}

export const PROFESSIONS: Profession[] = [
  {
    slug: "designers",
    who: "designers",
    title: "Link in bio for designers: a free page that looks designed",
    description: "A free link-in-bio page for designers: put your best case study first, your portfolio and Dribbble or Behance under it, in a look that does not embarrass you.",
    intro: "People who hire designers judge the link page too. Lead with one piece of work, not a list of profiles.",
    put: ["One case study as the featured link, with the outcome in the title", "Your portfolio site", "A way to book a call or send a brief", "Dribbble, Behance and LinkedIn as small icons"],
    look: "badge",
    sample: {
      ...blankPage(),
      name: "Ana Petrov",
      bio: "Product designer. Checkout and onboarding for fintech.",
      theme: "blush",
      links: [
        link("a", "Case study: checkout for 2M riders", "https://example.com/checkout", { featured: true }),
        link("b", "Portfolio", "https://example.com/portfolio"),
        link("c", "Book a 20-minute call", "https://cal.com/sample"),
        icon("d", "Dribbble", "https://dribbble.com/sample"),
        icon("e", "Behance", "https://behance.net/sample"),
        icon("f", "LinkedIn", "https://linkedin.com/in/sample"),
      ],
    },
  },
  {
    slug: "developers",
    who: "developers",
    title: "Link in bio for developers: GitHub, projects and posts on one page",
    description: "A free link-in-bio page for developers: your projects, GitHub, writing and how to reach you, on one short link that works in any bio.",
    intro: "Most developer bios point at GitHub and hope. Put the one project you want opened at the top, and let GitHub sit with the other profiles.",
    put: ["The project you are proudest of, live, as the featured link", "Your writing or talks", "Your resume or portfolio site", "GitHub, Stack Overflow and LinkedIn as icons"],
    look: "nova",
    sample: {
      ...blankPage(),
      name: "Kofi Mensah",
      bio: "Backend engineer. Payments, queues, Postgres.",
      theme: "noir",
      links: [
        link("a", "tinyqueue: a job queue in 400 lines", "https://example.com/tinyqueue", { featured: true }),
        link("b", "Blog: what broke at 10k jobs a second", "https://example.com/blog"),
        link("c", "Resume", "https://example.com/resume"),
        icon("d", "GitHub", "https://github.com/sample"),
        icon("e", "Stack Overflow", "https://stackoverflow.com/users/1/sample"),
        icon("f", "LinkedIn", "https://linkedin.com/in/sample"),
      ],
    },
  },
  {
    slug: "job-seekers",
    who: "job seekers",
    title: "Link in bio for job seekers: one link for your resume, portfolio and LinkedIn",
    description: "A free link page for job seekers: your resume, portfolio and LinkedIn behind one short link for your email signature, CV header and LinkedIn profile.",
    intro: "Recruiters open links from a CV or an email signature on a phone. One short page with your resume on top beats three long URLs.",
    put: ["Your resume as a PDF or a web page, featured", "Your portfolio site, if you have one", "One proof of work: a project, an article, a talk", "LinkedIn and email as icons"],
    look: "atelier",
    sample: {
      ...blankPage(),
      name: "Leah Park",
      bio: "Data analyst looking for a product analytics role. Seoul or remote.",
      theme: "atelier",
      links: [
        link("a", "Resume (PDF)", "https://example.com/resume.pdf", { featured: true }),
        link("b", "Portfolio site", "https://example.com/site"),
        link("c", "Project: churn model for a 40k-user app", "https://example.com/churn"),
        icon("d", "LinkedIn", "https://linkedin.com/in/sample"),
        icon("e", "Email", "mailto:leah@example.com"),
      ],
    },
  },
]

export const getProfession = (slug: string) => PROFESSIONS.find((p) => p.slug === slug)

export type Rival = {
  slug: string
  name: string
  title: string
  description: string
  intro: string
  /** [what, them, us] */
  rows: [string, string, string][]
  /** Where the rival is the better pick. Honest, so the page is useful. */
  theyWin: string
  switchSteps: string[]
}

const US_PAID = "Starter: $9 once (₹399 in India)"

export const RIVALS: Rival[] = [
  {
    slug: "linktree",
    name: "Linktree",
    title: "Dossier Links vs Linktree: a free Linktree alternative with better looks",
    description: "Dossier Links and Linktree side by side: free plan limits, when the logo comes off, looks and motion, and how to move your links over in a few minutes.",
    intro: "Linktree is the default for a reason: it does a lot. If you want a page that looks made rather than filled in, and you would rather pay once than monthly to lose the logo, compare the two.",
    rows: [
      ["Links on the free plan", "Unlimited", "Up to 100"],
      ["Removing the logo", "Pro, $17 a month ($14 billed yearly)", US_PAID],
      ["Animated links", "From Starter ($9 a month)", "Every look, free"],
      ["Visits and clicks", "Free: 28 days. Per link: Starter and up", "Free: 28 days. Per link and 365 days: any paid plan"],
      ["Selling and email capture", "Yes (selling in about 40 countries, not India)", "No: link to your shop or newsletter"],
      ["A full portfolio website", "No", "Yes, from your resume, same account"],
    ],
    theyWin: "Pick Linktree if you sell products from the page, collect emails there, or need scheduling and Instagram auto-replies. Dossier Links does none of that yet.",
    switchSteps: ["Open your Linktree and copy each link", "Paste them into the Dossier Links editor: titles and icons fill themselves in", "Pick a look and claim the same name if it is free", "Swap the link in your bios"],
  },
  {
    slug: "beacons",
    name: "Beacons",
    title: "Dossier Links vs Beacons: a simpler free link in bio page",
    description: "Dossier Links and Beacons compared: free plan, logo removal, fees and design. Beacons is a creator store; Dossier Links is a page that looks good and gets out of the way.",
    intro: "Beacons is a creator business in a box: store, email, media kit, AI assistant. If you only need a page of links that looks good, most of that is weight you carry.",
    rows: [
      ["Free plan", "Yes, 9% fee on sales", "Yes, no selling"],
      ["Removing the logo", "Creator Plus, $30 a month", US_PAID],
      ["Store and email sending", "Yes", "No"],
      ["AI assistant", "Yes, every plan", "No"],
      ["A full portfolio website", "Media kit", "Yes, from your resume"],
    ],
    theyWin: "Pick Beacons if you sell digital products, send newsletters or pitch brands with a media kit.",
    switchSteps: ["Copy your links from Beacons", "Paste them into the Dossier Links editor", "Pick a look and publish", "Swap the link in your bios"],
  },
  {
    slug: "carrd",
    name: "Carrd",
    title: "Dossier Links vs Carrd: link in bio without building a site",
    description: "Dossier Links and Carrd compared: Carrd builds any one-page site from scratch; Dossier Links gives you a finished link page in minutes. Prices, badges and when each fits.",
    intro: "Carrd is a one-page site builder and a good one. You design the page. Dossier Links gives you a finished page: paste links, pick a look, done.",
    rows: [
      ["Free plan", "3 sites, Carrd branding", "1 link page, small badge"],
      ["Removing the badge", "Pro Lite, $9 a year", US_PAID],
      ["Time to a finished page", "You lay it out", "Paste links, pick a look"],
      ["Animated looks", "Build your own", "Ready-made"],
      ["Own domain", "Pro Standard, $19 a year", "Not yet"],
      ["A full portfolio website", "Build it yourself", "Yes, from your resume"],
    ],
    theyWin: "Pick Carrd if you want full control of layout, several one-page sites, forms, or your own domain today.",
    switchSteps: ["Copy the links from your Carrd page", "Paste them into the Dossier Links editor", "Pick a look and publish", "Point your bios at the new link"],
  },
]

export const getRival = (slug: string) => RIVALS.find((r) => r.slug === slug)

export const LINKS_FAQ: [string, string][] = [
  ["Is it free?", "Yes. Up to 100 links, every look, visit and click counts for 28 days, and your own link at dossier-cv.com/l/yourname. A small Dossier badge sits in the corner."],
  ["What do paid plans add?", "No badge, and clicks for each link over 365 days. Any Dossier plan counts, including the $9 one-time Starter."],
  ["Is it the same account as my Dossier portfolio?", "Yes. One account, one username: your link page is /l/yourname and your portfolio is /u/yourname."],
  ["Can I sell things or collect emails on it?", "Not on the page itself. Link to your shop, booking page or newsletter sign-up."],
  ["Do the animations slow the page down?", "Your name and links rise into place once when the page opens, in about a second. If your phone is set to reduce motion, nothing moves."],
  ["What can a link be?", "Any web address or an email address. Pasting a profile link (Instagram, GitHub, LinkedIn and others) fills in the title and logo."],
]
