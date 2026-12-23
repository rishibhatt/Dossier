import { pagePath } from "@/features/tools/linkPage"
import { loadLinkPage } from "@/lib/profile/linkPage"
import { specimenCard } from "@/lib/og/specimenCard"

/** Share card for /l/<username>: the owner's name set as the showing, their handle in the running head. */
export async function GET(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params
  const row = await loadLinkPage(handle, new URL(req.url).searchParams.get("page") ?? "")
  if (!row) return new Response("Not found", { status: 404 })
  return specimenCard({ title: row.page.name, running: pagePath(row.handle, row.slug).slice(1), footnote: "Made with Dossier" })
}
