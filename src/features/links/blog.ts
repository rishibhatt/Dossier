import type { Block } from "@/content/blog/posts"

/**
 * Links by Dossier's own guides at /links/blog, separate from Dossier's resume blog. Same block format and Prose
 * renderer. Platform rules (Instagram, TikTok) were read in December 2026; re-check them when `updated` is bumped.
 */
export type LinksPost = {
  slug: string
  title: string
  /** Meta title, 50 characters at most: the page adds " | Links by Dossier". */
  seoTitle?: string
  description: string
  query: string
  published: string
  updated?: string
  /** Three short button labels for the share card, as they would sit on a link page. */
  buttons: [string, string, string]
  body: Block[]
  faq?: { q: string; a: string }[]
  sources?: { label: string; url: string }[]
}

export const LINKS_POSTS: readonly LinksPost[] = [
  {
    slug: "linktree-alternatives",
    title: "The best free Linktree alternatives, compared",
    seoTitle: "Best free Linktree alternatives (compared)",
    description: "Linktree, Beacons, Carrd, Instagram's own links and Dossier Links side by side: what each does free, what it costs to remove the logo, and who each one suits.",
    query: "linktree alternatives free",
    published: "2026-12-21",
    buttons: ["Compare free plans", "Pay once", "Move in 2 minutes"],
    body: [
      { t: "p", text: "The best free Linktree alternative depends on what you put on the page. If it is links to your work, Dossier Links gives you unlimited links and designed looks for free, and removes the logo for a one-time payment. If you sell from the page, Beacons. If you want to lay out a one-page site yourself, Carrd. If you only need up to five links, Instagram now has them built in." },
      { t: "p", text: "Facts were checked on each product's public pages in December 2026. Prices are in US dollars and change; check before you pay." },
      { t: "h2", text: "Why people leave Linktree" },
      { t: "ul", items: [
        "Removing the Linktree logo needs the Pro plan, $17 a month or $14 billed yearly.",
        "Free pages look alike, so the page says little about you.",
        "Most of the features (store, email capture, scheduling) are things many people never use.",
      ] },
      { t: "h2", text: "1. Dossier Links: designed looks, pay once" },
      { t: "p", text: "Unlimited links, six free looks with motion, visit and click counts, and an address at dossier-cv.com/@yourname. Any paid Dossier plan, from a one-time $9, removes the badge; nothing renews. It shares an account with a full portfolio website built from your resume. It does not sell products or collect emails. [Compare it with Linktree](/links/vs/linktree), or [import your Linktree](/links/import/linktree) in one paste." },
      { t: "h2", text: "2. Beacons: a creator store" },
      { t: "p", text: "Store, email, media kit and an AI assistant. Free with a 9% fee on sales; removing the logo is on Creator Plus at $30 a month. Pick it if you sell digital products. [Beacons vs Dossier Links](/links/vs/beacons)." },
      { t: "h2", text: "3. Carrd: build your own one-pager" },
      { t: "p", text: "A one-page site builder. Free for three sites with Carrd branding; Pro Lite at $9 a year removes it, and your own domain is on Pro Standard at $19 a year. Pick it if you want full layout control. [Carrd vs Dossier Links](/links/vs/carrd)." },
      { t: "h2", text: "4. Instagram's own links" },
      { t: "p", text: "Instagram lets you add up to five links to your profile, free. Only the first shows; the rest sit behind a tap. Fine for a few links on one platform, but it does not work in TikTok, YouTube or email bios. [How to set it up](/links/blog/add-multiple-links-to-instagram-bio)." },
      { t: "h2", text: "Which one to pick" },
      { t: "ul", items: [
        "You link to your work, shows or portfolio: Dossier Links.",
        "You sell downloads or run a newsletter from the page: Beacons or Linktree.",
        "You want to design every pixel and maybe use your own domain: Carrd.",
        "You have three links and only use Instagram: Instagram's built-in links.",
      ] },
      { t: "h2", text: "How to switch without losing visitors" },
      { t: "ol", items: [
        "Paste your Linktree address into the [Linktree import](/links/import/linktree): titles and links come across.",
        "Pick a look and claim your name.",
        "Replace the link in every bio on the same day: Instagram, TikTok, YouTube, X, email signature.",
        "Keep the old page live for a few weeks with one link pointing to the new one.",
      ] },
    ],
    faq: [
      { q: "What is the best free alternative to Linktree?", a: "For a page of links to your work, Dossier Links: unlimited links and designed looks free, and a one-time payment to remove the logo. For selling from the page, Beacons. For a one-page site you design yourself, Carrd." },
      { q: "Is there a Linktree alternative with no monthly fee?", a: "Yes. Dossier Links removes its badge with any one-time Dossier plan, from $9, and nothing renews. Carrd charges yearly, from $9 a year." },
      { q: "Can I move my links from Linktree?", a: "Yes. Paste your Linktree address into Dossier's free Linktree import and your links come across with their titles." },
      { q: "Does Instagram replace Linktree?", a: "Partly. Instagram allows up to five links on your profile, but only the first is visible and the list only works on Instagram. A link page works in every bio." },
    ],
    sources: [
      { label: "TechCrunch: Instagram supports up to 5 links in bio", url: "https://techcrunch.com/2023/04/18/instagram-takes-on-linktree-and-others-with-support-for-up-to-5-links-in-bio/" },
    ],
  },
  {
    slug: "add-multiple-links-to-instagram-bio",
    title: "How to add multiple links to your Instagram bio",
    seoTitle: "How to add multiple links to your Instagram bio",
    description: "Instagram lets you add up to five links to your profile. Here are the steps, why only one shows, and when a link-in-bio page works better.",
    query: "how to add multiple links to instagram bio",
    published: "2026-12-21",
    buttons: ["Latest post", "Shop", "Book a session"],
    body: [
      { t: "p", text: "Open the Instagram app, go to your profile, tap Edit profile, then Links, then Add external link. Enter the address and a title, and tap Done. Repeat for up to five links. That is the whole setup." },
      { t: "p", text: "The catch: your profile shows only the first link, with \"and 4 more\" beside it. Visitors have to tap to see the others. If you want every link visible, in order, with your own design, use one link-in-bio page as the first link." },
      { t: "h2", text: "Step by step" },
      { t: "ol", items: [
        "Open Instagram and tap your profile picture at the bottom right.",
        "Tap Edit profile.",
        "Tap Links, then Add external link.",
        "Paste the URL and give it a short title, such as \"New video\" or \"Book a call\".",
        "Tap Done. Drag links to reorder them: the top one is the one people see.",
      ] },
      { t: "tip", text: "Your linked Facebook profile counts toward the five. Remove it under Links if you need the slot." },
      { t: "h2", text: "Why only one link shows" },
      { t: "p", text: "Instagram shows one link to keep profiles short. The rest are a tap away, and many visitors never tap. Put the link you most want clicked first, and change it when your focus changes." },
      { t: "h2", text: "Five links or a link-in-bio page?" },
      { t: "ul", items: [
        "Five native links: free, no extra tool, fine for two or three links.",
        "A link-in-bio page: every link visible at once, your own design, one address you also use on TikTok, YouTube, X and in email.",
        "A page also shows which links get clicks, so you know what to keep on top.",
      ] },
      { t: "p", text: "The best of both: make your link page the first Instagram link, and add your top one or two destinations as the next links." },
      { t: "h2", text: "Make a free link page in two minutes" },
      { t: "ol", items: [
        "Open the [Links studio](/links/studio) and paste your links: titles and icons fill in.",
        "Pick one of the free [looks](/links/templates).",
        "Claim your name, such as dossier-cv.com/@yourname.",
        "Paste that address as your first Instagram link.",
      ] },
      { t: "p", text: "Moving from another tool? [Import your Linktree](/links/import/linktree), and see the [free Linktree alternatives](/links/blog/linktree-alternatives) compared." },
    ],
    faq: [
      { q: "How many links can I have in my Instagram bio?", a: "Up to five on a regular account. Meta One subscribers can add up to 20. Only the first link is shown on the profile; the rest open with a tap." },
      { q: "Why can't I click the link in my Instagram bio?", a: "Links typed into the bio text are not clickable. Add them under Edit profile, then Links, then Add external link." },
      { q: "Can I add links to my Instagram bio from a computer?", a: "Link setup is most reliable in the mobile app. If the Links option is missing on the web, use the app." },
      { q: "Do I still need a link-in-bio tool?", a: "Not for two or three links used only on Instagram. You do if you want every link visible at once, your own design, click counts, or one address for all your profiles." },
    ],
    sources: [
      { label: "Meta Help: add a link page to your Instagram bio", url: "https://www.meta.com/help/subscriptions/29142271265407659/" },
      { label: "TechCrunch: Instagram supports up to 5 links in bio", url: "https://techcrunch.com/2023/04/18/instagram-takes-on-linktree-and-others-with-support-for-up-to-5-links-in-bio/" },
    ],
  },
  {
    slug: "add-link-to-tiktok-bio",
    title: "How to add a link to your TikTok bio (and what to do if you can't)",
    seoTitle: "How to add a link to your TikTok bio",
    description: "The Website field in TikTok needs 1,000 followers or a business account. Here is how to add a clickable link, what to do before you qualify, and what to link to.",
    query: "how to add link to tiktok bio",
    published: "2026-12-21",
    buttons: ["Full video", "Merch", "YouTube"],
    body: [
      { t: "p", text: "In the TikTok app, go to your profile, tap Edit profile, then Website, paste your link and save. If you do not see a Website field, your account does not qualify yet: personal accounts need about 1,000 followers, and business accounts can usually add one sooner. Rules vary by region." },
      { t: "h2", text: "Step by step" },
      { t: "ol", items: [
        "Open TikTok and tap Profile.",
        "Tap Edit profile.",
        "Tap Website. If it is missing, see the next section.",
        "Paste the full address, including https://, and tap Save.",
        "Check your profile: the link should show under your bio and open when tapped.",
      ] },
      { t: "h2", text: "If you don't see the Website field" },
      { t: "ul", items: [
        "Personal account under about 1,000 followers: the field appears once you pass it.",
        "Business account: switch under Settings and privacy, then Account. In some regions a business account still needs the follower count or a registered business.",
        "Under 18: the field is not available.",
        "Until then, write your address as plain text in the bio. It is not clickable, but a short, memorable address still gets visits.",
      ] },
      { t: "tip", text: "A short address matters most when it cannot be clicked. dossier-cv.com/@yourname is easy to read off a screen and type." },
      { t: "h2", text: "What to link to" },
      { t: "p", text: "TikTok gives you one link, so it should lead to a page with all your destinations: your YouTube, shop, newsletter, latest project. Put the thing your newest video talks about at the top, and say \"link in bio\" in the video." },
      { t: "h2", text: "Make the page in two minutes" },
      { t: "ol", items: [
        "Open the [Links studio](/links/studio) and paste your links.",
        "Pick a [look](/links/templates) and feature the link from your latest video.",
        "Claim your name and paste the address into TikTok's Website field.",
        "Use the same address on Instagram, YouTube and X. For Instagram's own options, see [multiple links in your Instagram bio](/links/blog/add-multiple-links-to-instagram-bio).",
      ] },
      { t: "p", text: "Printing it on merch or a poster? Make a [QR code for your page](/links/qr-code), free." },
    ],
    faq: [
      { q: "Why can't I add a link to my TikTok bio?", a: "The Website field appears for personal accounts at around 1,000 followers, and for many business accounts sooner. Users under 18 cannot add one. Requirements differ by region." },
      { q: "How many followers do you need for a link in your TikTok bio?", a: "About 1,000 on a personal account. A business account can often add a link earlier, though some regions also require the follower count or a registered business." },
      { q: "Can I add more than one link to TikTok?", a: "TikTok's bio has one website link. Link to a link-in-bio page to offer several destinations." },
      { q: "Can I add a TikTok bio link from a computer?", a: "Set it up in the TikTok mobile app; the Website field is managed there." },
    ],
    sources: [
      { label: "Buffer: how to add a link to your TikTok bio", url: "https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio" },
      { label: "Shopify: how to add a link to your TikTok bio", url: "https://www.shopify.com/blog/how-to-add-link-to-tiktok-bio" },
    ],
  },
]

export const getLinksPost = (slug: string) => LINKS_POSTS.find((p) => p.slug === slug)
