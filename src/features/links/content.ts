import { blankPage, type LinkPage, type ThemeId } from "@/features/tools/linkPage"

/**
 * Copy and sample data for the Dossier Links marketing site (/links). Samples are fictional and labelled as
 * samples wherever they show. No photos: samples use initials, so there is never a placeholder image.
 */

export const LINKS_HOME = "/links"
/** og:site_name on every Links page, so shares read as Links, not Dossier. */
export const LINKS_SITE = "Links by Dossier"

export const LINKS_EDITOR = "/links/studio"
/** The Links folder on the dashboard: the page, its visits and clicks. */
export const LINKS_FOLDER = "/dashboard#links"
/** Logging in from Links lands in the Links folder; someone already signed in is sent straight there. */
export const LINKS_LOGIN = `/login?next=${encodeURIComponent(LINKS_FOLDER)}`
/** When the comparison facts below were checked on the rivals' public pages. */
export const RIVALS_CHECKED = "2026-12-18"

export const editorHref = (look?: ThemeId) => (look ? `${LINKS_EDITOR}?look=${look}` : LINKS_EDITOR)

/** The looks in the order the site shows them. */
export const LOOK_ORDER: ThemeId[] = ["field", "cover", "bento", "aurora", "badge", "paper", "jaipur", "ink", "carpet", "blush"]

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
    title: "Link in bio for developers: projects and GitHub on one page",
    description: "A free link-in-bio page for developers: your projects, GitHub, writing and how to reach you, on one short link that works in any bio.",
    intro: "Most developer bios point at GitHub and hope. Put the one project you want opened at the top, and let GitHub sit with the other profiles.",
    put: ["The project you are proudest of, live, as the featured link", "Your writing or talks", "Your resume or portfolio site", "GitHub, Stack Overflow and LinkedIn as icons"],
    look: "aurora",
    sample: {
      ...blankPage(),
      name: "Kofi Mensah",
      bio: "Backend engineer. Payments, queues, Postgres.",
      theme: "ink",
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
    title: "Link in bio for job seekers: resume and portfolio, one link",
    description: "A free link page for job seekers: your resume, portfolio and LinkedIn behind one short link for your email signature, CV header and LinkedIn profile.",
    intro: "Recruiters open links from a CV or an email signature on a phone. One short page with your resume on top beats three long URLs.",
    put: ["Your resume as a PDF or a web page, featured", "Your portfolio site, if you have one", "One proof of work: a project, an article, a talk", "LinkedIn and email as icons"],
    look: "paper",
    sample: {
      ...blankPage(),
      name: "Leah Park",
      bio: "Data analyst looking for a product analytics role. Seoul or remote.",
      theme: "paper",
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
    title: "Dossier Links vs Linktree: a free Linktree alternative",
    description: "Dossier Links and Linktree side by side: free plan limits, when the logo comes off, looks and motion, and how to move your links over in a few minutes.",
    intro: "Linktree is the default for a reason: it does a lot. If you want a page that looks made rather than filled in, and you would rather pay once than monthly to lose the logo, compare the two.",
    rows: [
      ["Links on the free plan", "Unlimited", "Unlimited"],
      ["Removing the logo", "Pro, $17 a month ($14 billed yearly)", US_PAID],
      ["Animated links", "From Starter ($9 a month)", "Motion in every look, free. The four animated looks: Pro"],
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
  ["Is it free?", "Yes. Unlimited links, six looks, visit and click counts for 28 days, and your own link at dossier-cv.com/@yourname. A small Dossier badge sits in the corner."],
  ["What do paid plans add?", "Any Dossier plan, including the $9 one-time Starter, removes the badge and adds clicks for each link, where visitors came from, a full year of history and a CSV download. Pro adds the seven Pro looks and up to five link pages."],
  ["Can I have more than one link page?", "Yes, on Pro: up to five, each with its own address (such as /@yourname/shop), look and counts. If Pro ends, the pages you made stay live and editable; you just cannot add another."],
  ["How are clicks counted?", "By visitor, not by tap. A visit counts once in 24 hours per browser and a click once an hour per link. Known bots, scripts and your own visits are left out."],
  ["Is it the same account as my Dossier portfolio?", "Yes. One account, one username: your link page is /@yourname and your portfolio is /u/yourname."],
  ["Can I sell things or collect emails on it?", "Not on the page itself. Link to your shop, booking page or newsletter sign-up."],
  ["Do the animations slow the page down?", "Your name and links rise into place once when the page opens, in about a second. If your phone is set to reduce motion, nothing moves."],
  ["What can a link be?", "Any web address or an email address. Pasting a profile link (Instagram, GitHub, LinkedIn and others) fills in the title and logo."],
]

/** One page per look at /links/templates/<slug>. `fits` and `moves` are what the page says beyond the demo. */
export type Template = { id: ThemeId; slug: string; description: string; lead: string; fits: string[]; moves: string }

export const TEMPLATES: Template[] = [
  {
    id: "paper",
    slug: "paper",
    description: "Paper: a free link in bio template with a white page, a big serif name and hairline rows. Live demo, then make it yours in a minute.",
    lead: "A white page, your name set large in a serif with a red full stop, and links on thin rules. It reads like a title page.",
    fits: ["Writers, editors and academics", "Consultants and lawyers", "Anyone whose words are the work"],
    moves: "Hover a row and ink sweeps in from the left while the text turns white. On a phone, a tap does the same.",
  },
  {
    id: "ink",
    slug: "ink",
    description: "Ink: a free black link in bio template with a light, wide name and outlined buttons. Try the live demo, then publish yours free.",
    lead: "A black page with your name light and wide, centred like a film title. The photo sits in a double ring, the buttons are outlines.",
    fits: ["Photographers and filmmakers", "Musicians and DJs", "Night-time brands"],
    moves: "The white fill grows from the exact point where the pointer enters a button, and drains out the way it leaves.",
  },
  {
    id: "field",
    slug: "field",
    description: "Field: a free link in bio template in one bold colour, with a poster-size name. Six colours: red, cobalt, forest, pink, sun and ink.",
    lead: "One colour fills the whole screen, your name sits on it like a poster, and the buttons are white pills. Pick one of six colours.",
    fits: ["Creators who want to be spotted in a feed", "Events, launches and drops", "Small shops with one brand colour"],
    moves: "Buttons squash a little when pressed and spring back. The icon takes the page colour and tilts on hover.",
  },
  {
    id: "blush",
    slug: "blush",
    description: "Blush: the free Links house template, soft pink with red buttons. See it live, then make your own link in bio page in a minute.",
    lead: "The Links house look: a soft pink ground, a red featured button and white rows. Friendly without being loud.",
    fits: ["Coaches and teachers", "Beauty and wellness", "First link pages"],
    moves: "Every look opens the same way: the photo settles and the letters of your name rise in, once.",
  },
  {
    id: "bento",
    slug: "bento",
    description: "Bento: a free grid link in bio template. Links become tiles in two columns, the featured one runs wide. A home for Bento.me users.",
    lead: "Your links become tiles in a two-column grid. The featured link and an odd last tile run full width, so the grid never has a hole.",
    fits: ["People moving from Bento.me", "Developers and designers with many projects", "Anyone with more than six links"],
    moves: "Tiles lift on hover and the icon tilts with a spring. A press pushes the tile in slightly.",
  },
  {
    id: "badge",
    slug: "id-badge",
    description: "ID Badge: a free link in bio template shaped like a conference badge on a lanyard. Live demo, then publish yours free.",
    lead: "Your page as an ID card on a lanyard: a black strap, a slot, your photo and name, and a barcode at the foot.",
    fits: ["Job seekers and recruiters", "Speakers and conference people", "Students"],
    moves: "The card swings once on its lanyard when the page opens, then settles.",
  },
  {
    id: "cover",
    slug: "cover",
    description: "Cover: a Pro link in bio template that turns your photo into a magazine cover, with your name as the masthead. Preview it free.",
    lead: "Your photo fills a tall cover with your name across it as the masthead. The links below read as cover lines.",
    fits: ["Models, actors and stylists", "Personal brands with a strong photo", "Magazines and zines"],
    moves: "The photo eases into focus once on open. Hover a cover line and a red bar grows beside it.",
  },
  {
    id: "jaipur",
    slug: "jaipur",
    description: "Jaipur: a Pro link in bio template in indigo block print with an arched photo and gold-framed buttons. Preview it free.",
    lead: "Indigo block print, an arched photo and buttons in thin gold frames, after the hand-printed cloth of Jaipur.",
    fits: ["Craft, textile and jewellery makers", "Weddings and events", "Indian and South Asian brands"],
    moves: "The gold frame around a button breathes out on hover and pulls in tight when pressed.",
  },
  {
    id: "carpet",
    slug: "carpet",
    description: "Carpet: a Pro link in bio template in deep red with a woven border and gold buttons. Preview it free in the Links Studio.",
    lead: "A deep red ground inside a woven border, with gold buttons. Warm and a little formal.",
    fits: ["Restaurants and food brands", "Interior and home stores", "Festive campaigns"],
    moves: "Every look opens the same way: the photo settles and the letters of your name rise in, once.",
  },
  {
    id: "aurora",
    slug: "aurora",
    description: "Aurora: an animated Pro link in bio template. A slow red and blue aurora behind glass buttons that glow under your pointer.",
    lead: "A night page with a slow red and blue aurora behind it. The buttons are frosted glass and your name glows faintly.",
    fits: ["Musicians and producers", "AI and tech projects", "Gamers and streamers"],
    moves: "A soft pink light inside each button follows the pointer as it moves. The aurora drifts on its own.",
  },
  {
    id: "flap",
    slug: "split-flap",
    description: "Split-flap: an animated Pro link in bio template like a station departures board. Your name and links flip into place.",
    lead: "A departures board: dark tiles split across the middle, link titles in signal yellow.",
    fits: ["Travel creators and city guides", "Events with a date", "Anyone who likes a little theatre"],
    moves: "On open, your name flips through letters into place, then each link title does. Hover a link and its title flips again.",
  },
  {
    id: "stickers",
    slug: "stickers",
    description: "Stickers: an animated Pro link in bio template. Links are coloured stickers that drop in and can be dragged around the page.",
    lead: "Your links as stickers in five colours, each with a white edge and its own tilt, on a dotted board.",
    fits: ["Illustrators and artists", "Kids' brands and toy makers", "Playful personal pages"],
    moves: "Stickers drop in with a spin. They straighten under the pointer, and with a mouse visitors can drag them anywhere.",
  },
  {
    id: "marquee",
    slug: "marquee",
    description: "Marquee: an animated Pro link in bio template. Your bio runs as a ticker and links hang like tilted posters. Preview it free.",
    lead: "A pink page with a poster-size name. Your bio runs across it as a red ticker, and the links hang as tilted posters.",
    fits: ["Bands and gig promoters", "Fashion and streetwear drops", "Shops with a weekly offer"],
    moves: "The ticker never stops. Posters swing from a steep tilt to rest as they scroll into view, and straighten on hover.",
  },
]

export const getTemplate = (slug: string) => TEMPLATES.find((t) => t.slug === slug)
export const templateHref = (id: ThemeId) => `${LINKS_HOME}/templates/${TEMPLATES.find((t) => t.id === id)?.slug ?? id}`
