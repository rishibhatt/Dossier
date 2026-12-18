import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { buildPageMetadata } from "@/config/seo"
import { editorHref, getTemplate, LINKS_HOME, LINKS_SITE, sampleIn, TEMPLATES, templateHref } from "@/features/links/content"
import { LinksClose, Phone, Stage } from "@/features/links/parts"
import { LinkPageMotion } from "@/features/tools/LinkPageClient"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { isProLook, LOOK_TIERS, THEMES } from "@/features/tools/linkPage"

export const dynamicParams = false

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }))
}

type Props = { params: Promise<{ slug: string }> }

const titleOf = (label: string, pro: boolean) => `${label} link in bio template${pro ? "" : ", free"}`

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTemplate((await params).slug)
  if (!t) return {}
  const path = `${LINKS_HOME}/templates/${t.slug}`
  return buildPageMetadata({ title: titleOf(THEMES[t.id].label, isProLook(t.id)), description: t.description, path, siteName: LINKS_SITE, image: `${path}/opengraph-image` })
}

export default async function TemplatePage({ params }: Props) {
  const t = getTemplate((await params).slug)
  if (!t) notFound()
  const look = THEMES[t.id]
  const pro = isProLook(t.id)
  const page = sampleIn(t.id)
  const tier = LOOK_TIERS.find((g) => g.ids.includes(t.id))!
  return (
    <>
      <section className="lk-hero lk-hero-sub" style={{ background: look.bg, color: look.ink }}>
        <div className="lk-wrap lk-hero-grid">
          <div>
            <h1 className="lk-h1 lk-h1-sm">{look.label} link in bio template</h1>
            <p className="lk-lead">{t.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={editorHref(t.id)} className="lk-btn" style={{ background: look.ink, color: look.bg }}>
                Use this template
              </Link>
              <p className="lk-fine">
                {pro ? <em className="lb-pro !ml-0 mr-2" style={{ background: look.ink, color: look.bg }}>Pro</em> : null}
                {pro ? "Try it free on your own page. Publishing it needs Pro." : "Free to publish. No card."}
              </p>
            </div>
          </div>
          <Phone className="lk-phone-hero">
            <LinkPageMotion theme={t.id} name={page.name}>
              <LinkPageView preview page={page} credit={false} />
            </LinkPageMotion>
          </Phone>
        </div>
        <p className="lk-wrap lk-sample-note">Sample page. {page.name} is made up.</p>
      </section>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">Who it suits</h2>
          <div className="lk-copy">
            <ul className="lk-steps">
              {t.fits.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="lk-split mt-16">
          <h2 className="lk-h2">How it moves</h2>
          <div className="lk-copy">
            <p>{t.moves}</p>
            <p>Motion stops for visitors who ask their phone for reduced motion. The page then simply appears.</p>
          </div>
        </div>
      </Stage>
      <Stage tone="blush">
        <h2 className="lk-h2">More {tier.name.toLowerCase()} templates</h2>
        <ul className="lk-tpl-more">
          {tier.ids
            .filter((id) => id !== t.id)
            .map((id) => (
              <li key={id}>
                <Link href={templateHref(id)} className="lk-link">
                  {THEMES[id].label}
                </Link>
              </li>
            ))}
          <li>
            <Link href={`${LINKS_HOME}/templates`} className="lk-link">
              All 13 templates
            </Link>
          </li>
        </ul>
      </Stage>
      <LinksClose />
    </>
  )
}
