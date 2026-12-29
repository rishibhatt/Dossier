"use client"

import { listLetterDrafts } from "@/features/cover-letter/lib/drafts"
import { isBlank } from "@/features/links/draft"
import { listDrafts, loadDraft } from "@/features/resume/lib/drafts"
import { blankPage, normalizeUrl, type LinkItem, type LinkPage } from "@/features/tools/linkPage"

import type { Kit, Moment } from "./steps"

const NONE: Kit = { plan: "free", resume: null, letter: false, site: null, links: null }

/** What this person has made, in their account and in this browser. A failed request leaves what the browser knows. */
export async function loadKit(): Promise<Kit> {
  const res = await fetch("/api/kit", { cache: "no-store", signal: AbortSignal.timeout(4000) }).catch(() => null)
  const kit = res?.ok ? ((await res.json().catch(() => NONE)) as Kit) : NONE
  return { ...kit, resume: listDrafts()[0]?.id ?? kit.resume, letter: kit.letter || listLetterDrafts().length > 0 }
}

const DRAFT_KEY = "dossier_tool_bio_page"

function savedDraft(): LinkPage | null {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as LinkPage | null
  } catch {
    return null
  }
}

/** A first link page from what is already typed: the resume's name, headline and links, and the live site on top. */
export function linkPageFrom(resumeId: string | null, siteUrl: string | null): LinkPage {
  const basics = resumeId ? loadDraft(resumeId)?.doc.basics : undefined
  const item = (title: string, url: string): LinkItem[] => {
    const href = normalizeUrl(url)
    return href ? [{ id: crypto.randomUUID().slice(0, 8), title, url: href, on: true, icon: false }] : []
  }
  return {
    ...blankPage(),
    name: (basics?.name ?? "").slice(0, 60),
    bio: (basics?.headline ?? "").slice(0, 160),
    links: [
      ...(siteUrl ? item("My website", siteUrl) : []),
      ...(basics?.links ?? []).flatMap((l) => item(l.label.slice(0, 60), l.url)),
      ...(basics?.email ? item("Email me", basics.email) : []),
    ],
  }
}

/** Leaves that page for the Studio to open with. A draft the person already started is never replaced. */
export function seedStudio(page: LinkPage) {
  if (!isBlank(savedDraft())) return
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(page))
  } catch {
    /* storage blocked: the Studio opens blank */
  }
}

const SHOWN_KEY = "dossier_next_step"
const WEEK = 7 * 864e5

/** True when the big window may open for this moment: once a week each. Someone downloading five drafts sees it once. */
export function claimShow(moment: Moment): boolean {
  try {
    const seen = JSON.parse(localStorage.getItem(SHOWN_KEY) ?? "{}") as Partial<Record<Moment, number>>
    if (Date.now() - (seen[moment] ?? 0) < WEEK) return false
    localStorage.setItem(SHOWN_KEY, JSON.stringify({ ...seen, [moment]: Date.now() }))
  } catch {
    /* storage blocked: showing it is better than a download with no answer */
  }
  return true
}
