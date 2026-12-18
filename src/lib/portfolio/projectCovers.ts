import { fetchLinkMeta } from "@/lib/linkMeta"
import type { PortfolioDocument } from "@/types/dossier"

const BUDGET_MS = 5000
const MAX_LOOKUPS = 8

/** GitHub draws this card for every repo: text on white, no use as a cover. A repo's own social picture has another host. */
const GENERATED = "opengraph.githubassets.com"

/**
 * Gives projects without a picture the one their own page shares (og:image). Best effort inside a fixed time
 * budget: a slow or private page just leaves the project without a cover.
 */
export async function withProjectCovers(doc: PortfolioDocument): Promise<PortfolioDocument> {
  const links = doc.sections
    .flatMap((s) => (s.type === "projects" ? s.data.items : []))
    .filter((p) => !p.imageUrl?.trim() && /^https?:\/\//i.test(p.link ?? ""))
    .map((p) => p.link!)
  if (!links.length) return doc

  const found = new Map<string, string>()
  const lookups = [...new Set(links)].slice(0, MAX_LOOKUPS).map(async (link) => {
    const image = (await fetchLinkMeta(link).catch(() => null))?.image
    if (image && new URL(image).hostname !== GENERATED) found.set(link, image)
  })
  await Promise.race([Promise.all(lookups), new Promise((r) => setTimeout(r, BUDGET_MS))])
  if (!found.size) return doc

  return {
    ...doc,
    sections: doc.sections.map((s) =>
      s.type === "projects" ? { ...s, data: { items: s.data.items.map((p) => (p.imageUrl?.trim() ? p : { ...p, imageUrl: found.get(p.link ?? "") ?? p.imageUrl })) } } : s
    ),
  }
}
