import { resolveCaller } from "@/lib/api/guard"
import { pagePath } from "@/features/tools/linkPage"

export const runtime = "nodejs"

/** What the signed-in person has made so far, for the "what next" step after a download or a publish. */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" }
  const { user, supabase, plan } = await resolveCaller()
  if (!user || !supabase) return Response.json({ plan: "free", resume: null, letter: false, site: null, links: null }, { headers })
  const latest = { ascending: false }
  const [me, resume, letter, sites, links] = await Promise.all([
    supabase.from("users").select("username").eq("id", user.id).maybeSingle(),
    supabase.from("resumes").select("id").eq("user_id", user.id).order("updated_at", latest).limit(1),
    supabase.from("cover_letters").select("id").eq("user_id", user.id).limit(1),
    supabase.from("published_portfolios").select("slug").eq("user_id", user.id).order("updated_at", latest),
    supabase.from("link_pages").select("*").eq("user_id", user.id).eq("published", true),
  ])
  const name = me.data?.username
  const site = sites.data?.[0]?.slug
  const main = links.data?.find((l) => !l.slug)
  return Response.json(
    {
      plan,
      resume: resume.data?.[0]?.id ?? null,
      letter: Boolean(letter.data?.length),
      // Same rule as publishing: /u/<name> only when it is the person's one site.
      site: site ? (name && sites.data!.length === 1 ? `/u/${name}` : `/p/${site}`) : null,
      links: main && name ? pagePath(name) : null,
    },
    { headers }
  )
}
