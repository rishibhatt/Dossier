"use client"

import { toast } from "sonner"

import { useAccountSummaryStore } from "@/features/billing/useAccountSummary"
import { openUpgrade } from "@/features/billing/useUpgrade"
import { useStudioStatus } from "@/features/studio/studioStatus"
import { describeApiError } from "@/lib/api/clientErrors"
import type { PlanId } from "@/lib/billing/plans"
import { ROUTES } from "@/lib/constants/routes"
import { getTemplate, needsPro } from "@/lib/design/templates"
import { saveEditorDraft } from "@/lib/portfolio/editorPersistence"
import { ensurePortfolioMeta } from "@/lib/portfolio/ensurePortfolioMeta"
import { currentSession } from "@/features/studio/siteSession"
import { saveLastSession, setAfterAuthIntent, type AfterAuthIntent } from "@/lib/portfolio/lastSession"
import { openPortfolioPreviewInNewTab } from "@/lib/portfolio/openPortfolioPreview"
import { selectPublishView, usePortfolioStore } from "@/store/usePortfolioStore"
import { useStudioUiStore } from "@/store/useStudioUiStore"
import type { DesignConfig } from "@/types/designEngine"
import type { PortfolioDocument } from "@/types/dossier"

type Nav = { push: (href: string) => void }

type ApiBody = {
  error?: string
  message?: string
  url?: string
  slug?: string
  indexable?: boolean
  updated?: boolean
  designConfig?: DesignConfig
  portfolioData?: PortfolioDocument
  templateId?: string
  kind?: string
  plan?: PlanId
}

const OFFLINE = { description: "Check your connection and try again." }

function planFrom(body: ApiBody | null): PlanId | undefined {
  const p = body?.plan
  return p === "free" || p === "starter" || p === "pro" ? p : undefined
}

async function postJson(url: string, payload: unknown): Promise<{ res: Response; body: ApiBody | null }> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
  const body = (await res.json().catch(() => null)) as ApiBody | null
  return { res, body }
}

/** What the server needs to draw the page exactly as the canvas does: content, design, hidden sections and tints. */
function pagePayload() {
  const s = usePortfolioStore.getState()
  if (!s.document || !s.designConfig) return null
  return { portfolioData: s.document, designConfig: s.designConfig, ...selectPublishView(s) }
}

/** Writes the current work to this device. False when there is nothing to save or no room. Called before anything that leaves the page, such as sign in. */
export function persistNow(): boolean {
  const session = currentSession()
  if (!session) return false
  const { document, designConfig, hiddenSectionIds, sectionSurfaceOverrides = {} } = session
  saveEditorDraft({ document, designConfig, hiddenSectionIds, sectionSurfaceOverrides, savedAt: new Date().toISOString() })
  return saveLastSession(session)
}

/** Sign up, then come straight back to this work; with `publish`, it goes live as soon as they are back. */
function signInAction(nav: Nav, intent: AfterAuthIntent = "continue") {
  return {
    label: "Sign up free",
    onClick: () => {
      persistNow()
      setAfterAuthIntent(intent)
      nav.push(`${ROUTES.signup}?next=${encodeURIComponent(ROUTES.build)}`)
    },
  }
}

const upgradeAction = (nav: Nav) => ({
  label: "See plans",
  onClick: () => {
    persistNow()
    nav.push(ROUTES.billing)
  },
})

/** A Pro look can be worn here by anyone, but not taken out. True when it stopped the action, with the upgrade sheet open. */
export function lookIsLocked(): boolean {
  const id = usePortfolioStore.getState().designConfig?.meta.templateId
  const { status, summary } = useAccountSummaryStore.getState()
  if (!needsPro(id, summary.plan)) return false
  if (status === "idle" || status === "loading") toast("Checking your plan", { description: "Try again in a second." })
  else openUpgrade("pro_look", { plan: summary.plan, feature: getTemplate(id!)?.name, beforeLeave: persistNow })
  return true
}

export function openPreview() {
  const p = pagePayload()
  if (!p || lookIsLocked()) return
  // TODO(renderer): the preview session type accepts only document + designConfig today; the extra fields ride along
  // and are used once the preview page reads hiddenSectionIds and sectionSurfaceOverrides.
  const ok = openPortfolioPreviewInNewTab({ document: p.portfolioData, designConfig: p.designConfig, ...{ hiddenSectionIds: p.hiddenSectionIds, sectionSurfaceOverrides: p.sectionSurfaceOverrides } })
  if (!ok) toast.error("Preview blocked", { description: "Allow pop-ups and site storage for Dossier, then try again." })
}

/** Silent: the canvas shows the result. */
export function undo() {
  useStudioStatus.getState().undo()
}

export function redo() {
  useStudioStatus.getState().redo()
}

export function saveDraft() {
  if (persistNow()) {
    useStudioUiStore.getState().markSaved()
    toast.success("Saved on this device")
  } else toast.error("Not saved: this browser is out of space", { description: "Remove a few uploaded pictures, or publish so they move online." })
}

export async function copyText(text: string, label = "Link copied") {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(label)
  } catch {
    toast.error("Copy did not work", { description: text })
  }
}

export async function publish(nav: Nav) {
  const ui = useStudioUiStore.getState()
  const payload = pagePayload()
  if (!payload || ui.busy.publish || lookIsLocked()) return
  ui.setBusy("publish", true)
  try {
    // The site this editor is linked to: updating it keeps its link and visit count.
    const slug = ui.publishedSlug ?? undefined
    const { res, body } = await postJson("/api/publish-portfolio", { ...payload, slug })
    if (res.status === 401) {
      toast.error("Sign up to publish", { description: "It takes a minute and your work comes with you. It goes live as soon as you are back.", action: signInAction(nav, "publish") })
      return
    }
    if (body?.error === "pro_look") {
      openUpgrade("pro_look", { plan: planFrom(body), feature: getTemplate(payload.designConfig.meta.templateId ?? "")?.name, beforeLeave: persistNow })
      return
    }
    if (body?.error === "portfolio_limit") {
      openUpgrade("portfolio_limit", { plan: planFrom(body), beforeLeave: persistNow })
      return
    }
    if (!res.ok || !body?.url || !body.slug) {
      toast.error(describeApiError(res.status, body, "Publishing did not work. Try again."))
      return
    }
    const url = body.url
    ui.setPublished({ path: url, slug: body.slug, indexable: body.indexable })
    useStudioStatus.getState().markPublished()
    persistNow()
    if (slug && body.updated) {
      // An update to a site the person already shared: a short note, not the first-publish dialog.
      toast.success("Your changes are live", { description: "Same link as before.", action: { label: "Open", onClick: () => window.open(url, "_blank", "noopener") } })
      return
    }
    // The dialog is the confirmation; no toast on top of it.
    useStudioStatus.getState().setPublishDialogOpen(true)
  } catch {
    toast.error("Could not reach Dossier", OFFLINE)
  } finally {
    useStudioUiStore.getState().setBusy("publish", false)
  }
}

/** Lets search engines list the live site, or asks them not to. */
export async function setSearchVisibility(indexable: boolean): Promise<boolean> {
  const ui = useStudioUiStore.getState()
  if (!ui.publishedSlug) return false
  try {
    const res = await fetch(`/api/portfolios/${encodeURIComponent(ui.publishedSlug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ indexable }),
    })
    const body = (await res.json().catch(() => null)) as ApiBody | null
    if (!res.ok) {
      toast.error(describeApiError(res.status, body, "That did not save. Try again."))
      return false
    }
    useStudioUiStore.getState().setPublishedIndexable(indexable)
    persistNow()
    toast.success(indexable ? "Search engines may list your page" : "Search engines are asked to skip your page", {
      description: indexable ? "Google usually picks it up within a few days to a few weeks." : undefined,
    })
    return true
  } catch {
    toast.error("Could not reach Dossier", OFFLINE)
    return false
  }
}

export async function exportZip(nav: Nav) {
  const ui = useStudioUiStore.getState()
  const payload = pagePayload()
  if (!payload || ui.busy.export || lookIsLocked()) return
  ui.setBusy("export", true)
  const id = toast.loading("Building your ZIP")
  try {
    const res = await fetch("/api/export-portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, variationSeed: usePortfolioStore.getState().generationVariation }),
    })
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as ApiBody | null
      if (res.status === 402) {
        toast.dismiss(id)
        openUpgrade(body?.error === "pro_look" ? "pro_look" : "zip_export", { plan: planFrom(body), beforeLeave: persistNow })
        return
      }
      toast.error(describeApiError(res.status, body, "The ZIP did not build. Try again."), { id, action: res.status === 401 ? signInAction(nav) : undefined })
      return
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = window.document.createElement("a")
    a.href = url
    a.download = `${payload.portfolioData.meta.title.replace(/[^\w\d]+/g, "-").slice(0, 48) || "portfolio"}-site.zip`
    a.click()
    URL.revokeObjectURL(url)
    // The browser shows the download; just clear the working note.
    toast.dismiss(id)
  } catch {
    toast.error("Could not reach Dossier", { id, ...OFFLINE })
  } finally {
    useStudioUiStore.getState().setBusy("export", false)
  }
}

type DesignResult = { ok: boolean }

/** The motion tier is the person's choice, not the template's: a new look keeps it. */
function keepTier(next: DesignConfig, prev: DesignConfig): DesignConfig {
  const tier = prev.motion.tier
  return tier && next.motion ? { ...next, motion: { ...next.motion, tier } } : next
}

/** Switch to a template (reordering sections to suit it), or reroll the current one. Undoable, and silent on success. */
export async function changeDesign(nav: Nav, opts: { templateId?: string; shuffle?: boolean; templateName?: string }): Promise<DesignResult> {
  const ui = useStudioUiStore.getState()
  const { document, designConfig, parsedResume, generationVariation, portfolioStylePreset, portfolioDesignNotes } = usePortfolioStore.getState()
  if (!document || !designConfig || ui.busy.design) return { ok: false }
  ui.setBusy("design", true)
  ui.setPendingTemplate(opts.templateId ?? null)

  // A site saved with a retired look has no template to reroll: leave the id out and the server picks one by direction.
  const current = designConfig.meta.templateId
  const templateId = opts.templateId ?? (current && getTemplate(current) ? current : undefined)
  const seed = generationVariation + 1
  try {
    const { res, body } = await postJson("/api/regenerate-design", {
      portfolioData: document,
      parsedResume: parsedResume ?? undefined,
      portfolioStylePreset,
      designNotes: portfolioDesignNotes,
      variationSeed: seed,
      ...(templateId ? { templateId, applyTemplateOrder: Boolean(opts.templateId) } : {}),
    })
    if (res.status === 429 && body?.error === "quota_exceeded" && (body.kind ?? "regenerate") === "regenerate") {
      openUpgrade("shuffle_limit", {
        plan: planFrom(body),
        beforeLeave: persistNow,
        onCreditSpent: (item) => {
          if (item === "shuffle_pack" || item === "starter_unlock") void changeDesign(nav, opts)
        },
      })
      return { ok: false }
    }
    if (!res.ok || !body?.designConfig) {
      toast.error(describeApiError(res.status, body, "The look did not change. Try again."), { action: res.status === 429 ? upgradeAction(nav) : undefined })
      return { ok: false }
    }
    useStudioStatus.getState().pushHistory()
    usePortfolioStore.setState({
      designConfig: keepTier(body.designConfig, designConfig),
      generationVariation: seed,
      ...(body.portfolioData ? { document: ensurePortfolioMeta(body.portfolioData) } : {}),
    })
    return { ok: true }
  } catch {
    toast.error("Could not reach Dossier", OFFLINE)
    return { ok: false }
  } finally {
    const s = useStudioUiStore.getState()
    s.setBusy("design", false)
    s.setPendingTemplate(null)
  }
}
