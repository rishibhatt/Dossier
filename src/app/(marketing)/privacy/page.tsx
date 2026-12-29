import type { Metadata } from "next"

import { Prose } from "@/components/blog/Prose"
import { PageHead } from "@/components/marketing/PageHead"
import { buildPageMetadata } from "@/config/seo"
import { siteConfig } from "@/config/site"
import type { Block } from "@/content/blog/posts"

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy policy | Dossier",
  description: "What Dossier collects when you build a portfolio, why we collect it, who processes it, and how to ask us to export or delete your data.",
  path: "/privacy",
})

const UPDATED = "29 December 2026"

const BODY: Block[] = [
  { t: "p", text: `This page explains what Dossier collects and why. Last updated ${UPDATED}. Questions: ${siteConfig.supportEmail}.` },
  { t: "h2", text: "What we collect" },
  { t: "ul", items: [
    "Account details: your email address, and your name and photo if you sign in with Google.",
    "Your resume and portfolio: the PDF you upload is read to build your site. The text and the site you create are stored so you can edit and publish them.",
    "Usage: which actions you run (for example a resume read or a publish) and a salted, one-way hash of your IP address. We use these for daily limits and to stop abuse. We do not store your raw IP address.",
    "Messages you send us through the contact form.",
    "Feedback: how you rate Dossier and what you write about it. We show your words and name on our home page only if you tick the box that allows it, and take them down when you ask.",
    "Analytics: page views and clicks through Google Analytics, Microsoft Clarity and PostHog, to learn which pages help. Nothing loads until you interact with the page. Clarity and PostHog can replay a visit. When you have an account, they get its id (a random code, not your email or name) so we can see where people get stuck.",
    "How you found us: the site or campaign that sent you, the first page you opened and whether you were on a phone, saved with your account when you sign up. PostHog gets this too, with your account id.",
    "Visits to published sites: a count per site per day, shown to the site owner. We do not record who visited. For link pages the owner also sees counts by link, by the kind of place visitors came from (such as Instagram or search), by country and by phone or computer. The country comes from our host; the address it is worked out from is not stored with the count.",
    "Payments: Razorpay handles card and UPI details. We only store what you bought, the amount and Razorpay's payment id.",
  ] },
  { t: "h2", text: "The free tools" },
  { t: "p", text: "The ATS scanner and the other free tools run in your browser. The text you paste is not sent to our servers." },
  { t: "h2", text: "Published sites" },
  { t: "p", text: "A site you publish is public to anyone with its link. It can include the contact details from your resume. Search engines are asked not to index published sites unless you opt in. Unpublish or delete the site and it stops being served." },
  { t: "h2", text: "Who processes your data" },
  { t: "ul", items: [
    "Supabase: stores accounts and data.",
    "Netlify: hosts the site.",
    "Groq and OpenRouter: language models that read the text of your resume to structure it. They receive the resume text, not your account details.",
    "Brevo: sends our emails (welcome, sign-in notices, credits, receipts, tips about your site, replies to your messages).",
    "Razorpay: takes payments.",
    "Google, Microsoft and PostHog: analytics.",
  ] },
  { t: "h2", text: "Cookies" },
  { t: "p", text: "We use a cookie to keep you signed in and a short-lived cookie to remember an invite link, and a 90-day cookie to remember how you first found us. Analytics tools set their own cookies." },
  { t: "h2", text: "Your choices" },
  { t: "p", text: `You can ask us to export or delete your account and data at any time by writing to ${siteConfig.supportEmail}. We act within 30 days. Tips and offer emails can be turned off in Settings or with the link at the bottom of each one; offers are off until you turn them on. Receipts and security emails come while you have an account.` },
  { t: "h2", text: "Changes" },
  { t: "p", text: "If we change this policy in a way that matters, we will update the date above and tell account holders by email." },
]

export default function PrivacyPage() {
  return (
    <>
      <PageHead title="Privacy policy" lead={<p>Plain terms about your data.</p>} />
      <section className="site-wrap pb-20">
        <Prose blocks={BODY} />
      </section>
    </>
  )
}
