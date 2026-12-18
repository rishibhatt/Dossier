import type { Metadata } from "next"
import { notFound } from "next/navigation"

import Link from "next/link"

import { buildPageMetadata } from "@/config/seo"
import { LINKS_HOME, RIVALS, RIVALS_CHECKED, editorHref, getRival, LINKS_SITE } from "@/features/links/content"
import { LinksClose, Stage } from "@/features/links/parts"

export const dynamicParams = false

export function generateStaticParams() {
  return RIVALS.map((r) => ({ rival: r.slug }))
}

type Props = { params: Promise<{ rival: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRival((await params).rival)
  if (!r) return {}
  return buildPageMetadata({ title: r.title, description: r.description, path: `${LINKS_HOME}/vs/${r.slug}`, siteName: LINKS_SITE, image: `${LINKS_HOME}/vs/${r.slug}/opengraph-image` })
}

const checked = new Date(`${RIVALS_CHECKED}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export default async function VsPage({ params }: Props) {
  const r = getRival((await params).rival)
  if (!r) notFound()
  return (
    <>
      <Stage tone="red" className="lk-head">
        <h1 className="lk-h1 lk-h1-sm">Links vs {r.name}</h1>
        <p className="lk-lead">{r.intro}</p>
      </Stage>
      <Stage tone="white">
        <div className="lk-table-wrap">
          <table className="lk-table">
            <caption>
              Checked on {r.name}&apos;s public pages on {checked}. Prices are in US dollars and change; check theirs before you decide.
            </caption>
            <thead>
              <tr>
                <th scope="col" />
                <th scope="col">{r.name}</th>
                <th scope="col">Dossier Links</th>
              </tr>
            </thead>
            <tbody>
              {r.rows.map(([what, them, us]) => (
                <tr key={what}>
                  <th scope="row">{what}</th>
                  <td>{them}</td>
                  <td>{us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Stage>
      <Stage tone="blush">
        <div className="lk-split">
          <h2 className="lk-h2">When {r.name} is the better pick</h2>
          <div className="lk-copy">
            <p>{r.theyWin}</p>
          </div>
        </div>
      </Stage>
      <Stage tone="white">
        <div className="lk-split">
          <h2 className="lk-h2">Moving over</h2>
          <div className="lk-copy">
            <ol className="lk-steps">
              {r.switchSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <Link href={editorHref()} className="lk-btn">
              Start my page
            </Link>
          </div>
        </div>
      </Stage>
      <LinksClose />
    </>
  )
}
