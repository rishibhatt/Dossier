import type { Metadata, Viewport } from "next"
import dynamic from "next/dynamic"
import { Funnel_Display, Funnel_Sans, Geist_Mono, Inter, Inter_Tight, Mr_Dafoe } from "next/font/google"

import { Analytics, AuthEventTracker } from "@/components/analytics/Analytics"
import { AppProviders } from "@/components/providers/app-providers"
import { buildPageMetadata } from "@/config/seo"
import { messages } from "@/config/messages"

import "./globals.css"

/** Click-to-comment toolbar for Claude. Imported this way because a plain import ships 445 KB to production. */
const Agentation = process.env.NODE_ENV === "development" ? dynamic(() => import("agentation").then((m) => m.Agentation)) : null

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

/** Display face for marketing and app headings. Named `--font-site-display` so it never collides with the portfolio engine's `--font-display`. */
const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-site-display",
  display: "swap",
})

/** Reading face for the site and the app. */
const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  variable: "--font-site-sans",
  display: "swap",
})

/** The signature script of the Dossier wordmark. */
const wmScript = Mr_Dafoe({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-wm-script",
  display: "swap",
})

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: messages.seo.defaultTitle,
    description: messages.seo.defaultDescription,
    path: "/",
  }),
  // No site-wide canonical: a page that sets none (the 404 page, app screens) must not point search engines
  // at the home page. Every indexable page sets its own through buildPageMetadata.
  alternates: undefined,
  // Google Search Console: paste the token from "HTML tag" verification into NEXT_PUBLIC_GSC_VERIFICATION.
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111827" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interTight.variable} ${geistMono.variable} ${funnelDisplay.variable} ${funnelSans.variable} ${wmScript.variable} h-full`}>
      <body className="min-h-full" suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
        <Analytics />
        <AuthEventTracker />
        {Agentation ? <Agentation endpoint="http://localhost:4747" /> : null}
      </body>
    </html>
  )
}
