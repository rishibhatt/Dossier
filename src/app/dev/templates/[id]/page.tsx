import { notFound } from "next/navigation"

import { buildSample, seedFrom } from "../buildSample"
import { TemplatePreviewClient } from "../preview-client"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

/** Dev-only: one template full-page (iframes in /dev/templates). ?sample=dense|sparse|work ?seed=N ?compact=1 ?photo=url ?hero=variant ?covers=1 (test pictures on every other project) */
export default async function TemplatePreviewPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound()
  const { id } = await params
  const sp = await searchParams
  const built = buildSample(id, typeof sp.sample === "string" ? sp.sample : undefined, seedFrom(sp.seed))
  if (!built) notFound()
  built.document = structuredClone(built.document)
  const hero = built.document.sections.find((s) => s.type === "hero")
  if (hero?.type === "hero" && typeof sp.photo === "string") hero.data = { ...hero.data, imageUrl: sp.photo }
  const projects = built.document.sections.find((s) => s.type === "projects")
  if (projects?.type === "projects" && sp.covers === "1")
    projects.data.items = projects.data.items.map((p, i) => (i % 3 === 2 ? p : { ...p, imageUrl: `https://picsum.photos/id/${[180, 1060, 366, 119][i % 4]}/1200/800`, ...(i ? {} : { images: [1015, 1035, 1043].map((n) => `https://picsum.photos/id/${n}/900/${n === 1035 ? 1200 : 700}`) }) }))
  const contact = built.document.sections.find((s) => s.type === "contact")
  if (contact?.type === "contact") contact.data = { ...contact.data, showSocialInHero: true }
  const heroConfig = built.designConfig.sections.find((s) => s.type === "hero")
  if (heroConfig && typeof sp.hero === "string") heroConfig.variant = sp.hero
  return <TemplatePreviewClient document={built.document} designConfig={built.designConfig} compact={sp.compact === "1"} motion={sp.motion !== "0"} />
}
