import { notFound } from "next/navigation"

import { DashboardHome, type DashboardSite } from "@/app/(dashboard)/dashboard/DashboardHome"
import { SAMPLE } from "@/features/links/content"
import { dayBack, PERIODS, summarize, type StatRow } from "@/features/links/stats"
import { DashboardShellTemplate } from "@/components/templates/DashboardShellTemplate"

const site = (slug: string, title: string, job: string, look: DashboardSite["look"], days: number[] | null, preview: string): DashboardSite => ({
  slug, path: `/p/${slug}`, preview: `/dev/looks/${preview}`, title, job, look, days, stats: siteStats(days !== null), updatedAt: "2026-12-10T09:00:00Z", indexable: true, week: 34, month: 112, seo: {}, hasPhoto: false,
  facts: { name: title, role: job, tagline: "", company: "", projects: 3, skills: [] },
})
const doc = (id: string, title: string) => ({ id, title, updatedAt: "2026-12-12T09:00:00Z" })

/** Made-up stat rows for the sample link page. */
const linkRows = (): StatRow[] =>
  Array.from({ length: 200 }, (_, back) => {
    const visits = 4 + ((back * 7) % 11)
    const ig = Math.ceil(visits * 0.6)
    const row = (link_id: string, hits: number) => ({ day: dayBack(back), link_id, hits })
    return [row("", visits), row("src:instagram", ig), row("act:instagram", Math.floor(ig / 2)), row("src:linkedin", 1), row("act:linkedin", 1), row("src:direct", visits - ig - 1), row("dev:phone", ig), row("dev:desktop", visits - ig), row("geo:IN", ig), row("geo:US", 2), row("geo:DE", 1), row("hr:13", Math.ceil(visits / 2)), row("hr:14", 2), row("hr:4", 1), row("gone", back % 2), row("a", 1), row("b", back % 3), row("d", 2), row("f", back % 2)]
  }).flat()

/** The same visits on a sample site, with what a portfolio's visitors open. */
const siteStats = (pro: boolean) =>
  PERIODS.filter((p) => pro || p.days < 364).map((p) =>
    summarize([...linkRows().filter((r) => r.link_id === "" || r.link_id.includes(":")), ...Array.from({ length: 60 }, (_, b) => [{ day: dayBack(b), link_id: "linkedin", hits: 2 }, { day: dayBack(b), link_id: "email", hits: 1 }, { day: dayBack(b), link_id: "casestudy.example", hits: b % 2 }]).flat()], p.days, pro)
  )

/** Dev-only: the signed-in home with sample data. `?state=new` shows the first run, `?state=pro` a full account, `?state=offline` a link page taken down. */
export default async function DevDashboard({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound()
  const { state } = await searchParams
  const pro = state === "pro"
  const sites = state === "new" ? [] : [
    site("sample-one", "Sam Okafor", "Solutions Architect at Northwind", { bg: "#1B45C9", text: "#FFFFFF", font: "Archivo" }, pro ? [2, 0, 4, 6, 3, 8, 5, 1, 0, 7, 9, 12, 4, 6] : null, "true-north"),
    ...(pro ? [site("sample-two", "Lily Chen", "Brand Illustrator", { bg: "#FFC2E5", text: "#8A0F52", font: "Chango" }, [0, 0, 1, 0, 2, 0, 0, 3, 0, 1, 0, 0, 2, 1], "sugar-rush"),
      site("sample-three", "Arjun Mehta", "Motion Designer", { bg: "#FFD84A", text: "#1A1303", font: "" }, [1, 2, 0, 0, 4, 1, 0, 0, 2, 3, 1, 0, 0, 5], "big-noise"),
      site("sample-four", "Meera Iyer", "Senior Accountant", { bg: "#14432F", text: "#FFFFFF", font: "" }, [0, 1, 0, 0, 0, 2, 0, 1, 0, 0, 3, 0, 0, 1], "paper-trail"),
      site("sample-five", "Kai Tanaka", "Creative Developer", { bg: "#C3CDE0", text: "#10141C", font: "" }, [3, 1, 2, 0, 4, 2, 1, 3, 2, 0, 1, 4, 2, 2], "zero-g")] : []),
  ]
  return (
    <DashboardShellTemplate userEmail="sample@example.com" plan={pro ? "pro" : "free"}>
      <DashboardHome
        plan={pro ? "pro" : "free"} planExpiresAt={pro ? "2027-03-01T00:00:00Z" : null} siteLimit={pro ? 5 : 1} linkLimit={pro ? 5 : 1} resumeLimit={pro ? null : 2} letterLimit={pro ? null : 3}
        name="Sam Okafor" askFeedback={state === "ask"}
        shuffles={{ used: 2, limit: pro ? 200 : 5 }} origin="https://dossier-cv.com" sites={sites}
        resumes={state === "new" ? [] : pro ? ["Solutions Architect", "One page", "Staff Engineer", "Platform lead", "AWS focus", "Short version", "Germany roles", "Consulting", "Startups", "Northwind internal", "Management track", "Remote roles"].map((t, i) => doc(`r${i}`, `${t} resume`)) : [doc("a", "Solutions Architect resume"), doc("b", "One page version")]}
        letters={pro ? ["Stripe", "Linear", "Vercel", "Atlassian", "Canva"].map((c, i) => doc(`l${i}`, `Letter to ${c}`)) : []}
        links={state === "new" ? [] : ["", ...(pro ? ["shop"] : [])].map((slug) => ({
          handle: "sample", slug, page: { ...SAMPLE, theme: pro ? "field" : "paper" }, avatarUrl: null, published: state !== "offline", updatedAt: "2026-12-10T09:00:00Z", credit: !pro,
          stats: PERIODS.filter((p) => pro || p.days < 364).map((p) => summarize(state === "offline" ? [] : linkRows(), p.days, pro)),
        }))}
      />
    </DashboardShellTemplate>
  )
}
