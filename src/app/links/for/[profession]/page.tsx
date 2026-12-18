import type { Metadata } from "next"
import { notFound } from "next/navigation"

import Link from "next/link"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, PROFESSIONS, editorHref, getProfession, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Phone, Stage } from "@/features/links/parts"
import { LinkPageMotion } from "@/features/tools/LinkPageClient"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { THEMES } from "@/features/tools/linkPage"

export const dynamicParams = false

export function generateStaticParams() {
  return PROFESSIONS.map((p) => ({ profession: p.slug }))
}

type Props = { params: Promise<{ profession: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProfession((await params).profession)
  if (!p) return {}
  return buildPageMetadata({ title: p.title, description: p.description, path: `${LINKS_HOME}/for/${p.slug}`, siteName: LINKS_SITE, image: `${LINKS_HOME}/for/${p.slug}/opengraph-image` })
}

export default async function ForPage({ params }: Props) {
  const p = getProfession((await params).profession)
  if (!p) notFound()
  const t = THEMES[p.look]
  return (
    <>
      <section className="lk-hero lk-hero-sub" style={{ background: t.bg, color: t.ink }}>
        <div className="lk-wrap lk-hero-grid">
          <div>
            <h1 className="lk-h1 lk-h1-sm">Link in bio for {p.who}</h1>
            <p className="lk-lead">{p.intro}</p>
            <div className="mt-8">
              <Link href={editorHref(p.look)} className="lk-btn" style={{ background: t.ink, color: t.bg }}>
                Make mine in {t.label}
              </Link>
            </div>
          </div>
          <Phone className="lk-phone-hero">
            <LinkPageMotion theme={p.look} name={p.sample.name}>
              <LinkPageView preview page={p.sample} credit={false} />
            </LinkPageMotion>
          </Phone>
        </div>
        <p className="lk-wrap lk-sample-note">Sample page. {p.sample.name} is made up.</p>
      </section>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">What to put on it</h2>
          <div className="lk-copy">
            <ol className="lk-steps">
              {p.put.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p>Keep it short. People rarely scroll a link page, so the first link does most of the work. Mark it as featured and it shows larger.</p>
          </div>
        </div>
      </Stage>
      <LinksClose />
    </>
  )
}
