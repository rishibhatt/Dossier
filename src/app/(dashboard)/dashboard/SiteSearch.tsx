"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { MotionIcon } from "@/components/marketing/MotionIcon"

import { SEO_LIMITS, SHARE_STYLES, type ShareStyle, type SiteSeo } from "@/lib/portfolio/siteSeo"

const STYLE_LABEL: Record<ShareStyle, string> = { name: "Name", line: "Your line", photo: "With photo" }

/**
 * How the site looks in Google and in link previews: title, description, share card style and whether search
 * engines may list it. Previews update as you type; Save writes them to the live site.
 */
export function SiteSearch({ slug, url, seo, fallback, indexable, hasPhoto }: { slug: string; url: string; seo: SiteSeo; fallback: { title: string; description: string }; indexable: boolean; hasPhoto: boolean }) {
  const router = useRouter()
  const [title, setTitle] = useState(seo.title ?? "")
  const [description, setDescription] = useState(seo.description ?? "")
  const [image, setImage] = useState<ShareStyle>(seo.image ?? "name")
  const [listed, setListed] = useState(indexable)
  const [cardFailed, setCardFailed] = useState<ShareStyle | null>(null)
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const dirty = title !== (seo.title ?? "") || description !== (seo.description ?? "") || image !== (seo.image ?? "name") || listed !== indexable

  async function save() {
    setState("saving")
    try {
      const res = await fetch(`/api/portfolios/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ indexable: listed, seo: { title, description, image } }),
      })
      setState(res.ok ? "saved" : "error")
      if (res.ok) router.refresh()
    } catch {
      setState("error")
    }
  }

  const shownTitle = title.trim() || fallback.title
  const shownDescription = description.trim() || fallback.description
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-1 content-start gap-5">
        <label className="grid gap-2">
          <span className="flex justify-between font-semibold">
            Title in search and previews
            <span className="font-normal text-[var(--site-ink-2)] tabular-nums">{SEO_LIMITS.title - title.length}</span>
          </span>
          <input className="dx-field" value={title} maxLength={SEO_LIMITS.title} placeholder={fallback.title} onChange={(e) => (setTitle(e.target.value), setState("idle"))} />
        </label>
        <label className="grid gap-2">
          <span className="flex justify-between font-semibold">
            Description
            <span className="font-normal text-[var(--site-ink-2)] tabular-nums">{SEO_LIMITS.description - description.length}</span>
          </span>
          <textarea className="dx-field min-h-28 py-3" value={description} maxLength={SEO_LIMITS.description} placeholder={fallback.description} onChange={(e) => (setDescription(e.target.value), setState("idle"))} />
        </label>
        <fieldset>
          <legend className="mb-2 font-semibold">Share picture</legend>
          <div className="dash-seg" role="radiogroup">
            {SHARE_STYLES.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={image === s} disabled={s === "photo" && !hasPhoto} title={s === "photo" && !hasPhoto ? "Add a photo to your site first" : undefined} onClick={() => (setImage(s), setState("idle"))}>
                {STYLE_LABEL[s]}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" role="switch" aria-checked={listed} className="dash-switch" onClick={() => (setListed((v) => !v), setState("idle"))}>
          <span>
            <span className="block font-semibold">Show in Google</span>
            <span className="block text-[var(--site-ink-2)]">{listed ? "Search engines may list it." : "Only people with the link find it."}</span>
          </span>
          <i aria-hidden />
        </button>
        <div className="flex items-center gap-3">
          <button type="button" className="dx-btn dx-btn-primary" disabled={!dirty || state === "saving"} onClick={() => void save()}>
            {state === "saving" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            Save
          </button>
          <p role="status" className="text-[var(--site-ink-2)]">
            {state === "saved" ? (
              <span className="inline-flex items-center gap-1.5" data-play="true">
                <MotionIcon name="check" className="size-4" /> Saved. Previews in chats can take up to an hour to change.
              </span>
            ) : state === "error" ? (
              <span className="text-[var(--site-danger)]">That did not save. Try again.</span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 content-start gap-4">
        <figure className="overflow-hidden rounded-3xl bg-white shadow-[0_0_0_1px_rgb(11_11_12/0.08)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- the live card from /og/site, as chats fetch it */}
          {cardFailed === image ? (
            <span className="grid aspect-[1200/630] place-items-center bg-[var(--site-paper-deep)] px-6 text-center text-[var(--site-ink-2)]">The preview did not load. Your saved card still shows in chats.</span>
          ) : (
            <img key={image} src={`/og/site/${encodeURIComponent(slug)}?s=${image}`} alt="" width={1200} height={630} onError={() => setCardFailed(image)} className="block aspect-[1200/630] w-full bg-[var(--site-paper-deep)] object-cover" />
          )}
          <figcaption className="px-5 py-4">
            <span className="block text-[0.9375rem] text-[var(--site-ink-2)]">{url.replace(/^https?:\/\//, "").split("/")[0]}</span>
            <span className="block truncate font-semibold">{shownTitle}</span>
          </figcaption>
        </figure>
        <div className={`rounded-3xl bg-white p-5 shadow-[0_0_0_1px_rgb(11_11_12/0.08)] transition-opacity ${listed ? "" : "opacity-40"}`} aria-label="Search result preview">
          <span className="block truncate text-[0.9375rem] text-[#4a4d55]">{url.replace(/^https?:\/\//, "").replaceAll("/", " › ")}</span>
          <span className="mt-1 block truncate text-xl text-[#1a0dab]">{shownTitle}</span>
          <span className="mt-1 line-clamp-2 block text-[0.9375rem] text-[#4a4d55]">{shownDescription}</span>
        </div>
      </div>
    </div>
  )
}
