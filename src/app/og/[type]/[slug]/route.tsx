import { getPost, POSTS, readingMinutes } from "@/content/blog/posts"
import { TEMPLATE_PAGES } from "@/content/resume/templates"
import { getLinksPost, LINKS_POSTS } from "@/features/links/blog"
import { FREE_TOOLS, getFreeTool } from "@/features/tools/catalog"
import { linksCard } from "@/lib/og/linksCard"
import { specimenCard } from "@/lib/og/specimenCard"
import { templateCard } from "@/lib/og/templateCard"

/**
 * Share cards at a stable URL (/og/blog/<slug>, /og/links-blog/<slug>, /og/tools/<slug>, /og/resume-templates/<slug>). File-based opengraph-image routes under a
 * dynamic segment get a hashed URL, so an explicit og:image path pointing at them returns 404.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return [
    ...POSTS.map((p) => ({ type: "blog", slug: p.slug })),
    ...LINKS_POSTS.map((p) => ({ type: "links-blog", slug: p.slug })),
    ...FREE_TOOLS.map((t) => ({ type: "tools", slug: t.slug })),
    ...TEMPLATE_PAGES.map((t) => ({ type: "resume-templates", slug: t.slug })),
  ]
}

export async function GET(_req: Request, { params }: { params: Promise<{ type: string; slug: string }> }) {
  const { type, slug } = await params
  if (type === "blog") {
    const post = getPost(slug)
    if (!post) return new Response("Not found", { status: 404 })
    return specimenCard({
      title: post.title,
      running: `${post.category} guide · ${readingMinutes(post)} min read`,
      footnote: "By Rishab Bhatt",
    })
  }
  if (type === "links-blog") {
    const post = getLinksPost(slug)
    if (!post) return new Response("Not found", { status: 404 })
    return linksCard({ kicker: "Link in bio guide", title: post.seoTitle ?? post.title, buttons: post.buttons })
  }
  if (type === "resume-templates") {
    if (!TEMPLATE_PAGES.some((t) => t.slug === slug)) return new Response("Not found", { status: 404 })
    return templateCard(slug)
  }
  const tool = type === "tools" ? getFreeTool(slug) : undefined
  if (!tool) return new Response("Not found", { status: 404 })
  return specimenCard({ title: tool.h1, running: tool.name, footnote: "Free tool" })
}
