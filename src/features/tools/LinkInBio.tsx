"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react"
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ArrowUpRight, GripVertical, Plus, Trash2 } from "lucide-react"
import { nanoid } from "nanoid"

import { siteConfig } from "@/config/site"
import { isBlank, pickDraft, samePage, type DraftBase } from "@/features/links/draft"
import { claimShow, loadKit } from "@/features/next-step/kit"
import { NextStepDialog } from "@/features/next-step/NextStep"
import { LINKS_FOLDER } from "@/features/links/content"
import { StudioSavePrompt } from "@/features/links/Nudge"
import { CopyText } from "@/features/tools/CopyText"
import { BrandIcon } from "@/features/tools/BrandIcon"
import {
  blankPage,
  cleanPage,
  displayUrl,
  githubPhoto,
  guessTitle,
  MAX_LINKS,
  normalizeUrl,
  PAGE_SLUG,
  pagePath,
  platformOf,
  safeImageUrl,
  TINT_IDS,
  FIELD_TINTS,
  freshIds,
  isProLook,
  LOOK_TIERS,
  PRO_LOOKS,
  THEMES,
  toPageSlug,
  upgradeDraft,
  visibleLinks,
  type LinkItem,
  type LinkPage,
} from "@/features/tools/linkPage"
import { LinkPageMotion, OWN_PAGE_KEY, RemoteImage } from "@/features/tools/LinkPageClient"
import { LinkPageView } from "@/features/tools/LinkPageView"
import { ToolHandoff } from "@/features/tools/ToolHandoff"
import { useSaved } from "@/features/tools/useSaved"
import { PriceTag } from "@/features/billing/PlanPrice"
import { track } from "@/lib/analytics/track"
import { ROUTES } from "@/lib/constants/routes"
import { USERNAME_PATTERN } from "@/lib/profile/username"

gsap.registerPlugin(useGSAP)

const SELF = "/links/studio"
/** Where sign-in and checkout send people back to: the Studio on the same page, scrolled to the publish card. */
const backTo = (slug: string) => `${SELF}${slug ? `?page=${slug}` : ""}#lb-publish`
const HOST = siteConfig.url.replace(/^https?:\/\//, "")

type Account =
  | { status: "loading" | "anon" | "error" }
  | {
      status: "ready"
      user: string
      username: string | null
      avatarUrl: string | null
      saved: LinkPage | null
      /** When `saved` was stored. Sent back with a save, so a newer version is never overwritten. */
      updatedAt: string | null
      published: boolean
      pages: { slug: string; name: string }[]
      pageLimit: number
      paid: boolean
      /** Links Pro: may publish a Pro look. */
      pro: boolean
      stats: LinkStatsSummary | null
    }

const BLANK = blankPage()

/** From GET /api/link-page: totals over the last 28 days. */
type LinkStatsSummary = { visits: number; clicks: number }

/** Drafts from the first version of this tool (name, role, up to five label/url pairs) carry over. */
type LegacyRow = { label: string; url: string }

/** A newer or different version in the account, waiting for the person to pick one. */
type Conflict = { page: LinkPage; updatedAt: string; published: boolean }

const noop = () => () => {}

/** The Studio on the page named in the address (`?page=work`), the main page without one. */
export function LinkInBio() {
  const slug = useSyncExternalStore(noop, () => new URLSearchParams(window.location.search).get("page") ?? "", () => null)
  // Nothing until the address is known: opening the main page's draft first would load, and could write, the wrong one.
  if (slug === null) return <div className="min-h-[60vh]" aria-hidden />
  return <Editor slug={PAGE_SLUG.test(slug) ? slug : ""} />
}

function readJson<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null
  } catch {
    return null
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: the server still refuses to overwrite a newer version */
  }
}

function Editor({ slug }: { slug: string }) {
  const draftKey = `bio_page${slug && `_${slug}`}`
  const baseKey = `dossier_tool_${draftKey}_base`
  const [oldName] = useSaved("bio_name", "")
  const [oldRole] = useSaved("bio_role", "")
  const [oldLinks] = useSaved<LegacyRow[]>("bio_links", [])
  const legacy = useMemo<LinkPage>(
    () => ({
      ...blankPage(),
      name: oldName,
      bio: oldRole,
      links: oldLinks
        .filter((l) => l.url.trim())
        .map((l, k) => ({
          id: `old-${k}`,
          title: l.label,
          url: normalizeUrl(l.url) ?? l.url,
          on: true,
          icon: false,
        })),
    }),
    [oldName, oldRole, oldLinks]
  )
  const [raw, setRaw] = useSaved<LinkPage>(draftKey, slug ? BLANK : legacy)
  // Drafts saved before the photo link and the five looks get the missing fields filled in.
  const page = useMemo(() => upgradeDraft(raw), [raw])
  const setPage = (u: LinkPage | ((p: LinkPage) => LinkPage)) => setRaw((p) => (typeof u === "function" ? u(upgradeDraft(p)) : u))
  const [account, setAccount] = useState<Account>({ status: "loading" })
  const [conflict, setConflict] = useState<Conflict | null>(null)
  const rebase = (user: string, at: string | null, saved: LinkPage | null) => writeJson(baseKey, { user, at, page: saved } satisfies DraftBase)

  useEffect(() => {
    let live = true
    fetch(`/api/link-page${slug ? `?page=${slug}` : ""}`)
      .then(async (res) => {
        const j = res.ok ? await res.json() : null
        if (!live) return
        // A failed answer is not "signed out": say so, and keep the draft.
        if (!j) return setAccount({ status: "error" })
        if (!j.signedIn) return setAccount({ status: "anon" })
        setAccount({
          status: "ready",
          user: j.user,
          username: j.username,
          avatarUrl: j.avatarUrl,
          saved: j.page,
          updatedAt: j.updatedAt,
          published: j.published,
          pages: j.pages ?? [],
          pageLimit: j.pageLimit ?? 1,
          paid: Boolean(j.paid),
          pro: Boolean(j.pro),
          stats: j.stats ?? null,
        })
        if (j.username) {
          try {
            localStorage.setItem(OWN_PAGE_KEY, j.username)
          } catch {
            /* the server still leaves out signed-in visits */
          }
        }
        const local = readJson<LinkPage>(`dossier_tool_${draftKey}`)
        const draft = local?.links ? upgradeDraft(local) : null
        const base = readJson<DraftBase>(baseKey)
        const pick = pickDraft({ draft, base, saved: j.page, at: j.updatedAt, user: j.user })
        if (pick === "ask") return setConflict({ page: j.page, updatedAt: j.updatedAt, published: j.published })
        if (pick === "saved" && j.page) {
          // A look picked on /links stays on: it is all a blank draft can hold.
          const look = new URLSearchParams(window.location.search).get("look")
          setPage(look && look in THEMES ? { ...j.page, theme: look } : j.page)
        }
        if (pick === "other") {
          // Someone else's draft on this browser: put it aside for them, and bring back this person's own if there is one.
          if (!isBlank(draft)) writeJson(`dossier_tool_${draftKey}.${base!.user}`, { draft, base })
          const mine = readJson<{ draft: LinkPage; base: DraftBase }>(`dossier_tool_${draftKey}.${j.user}`)
          const back = mine && pickDraft({ draft: mine.draft, base: mine.base, saved: j.page, at: j.updatedAt, user: j.user })
          setPage(mine && (back === "draft" || back === "ask") ? mine.draft : (j.page ?? blankPage()))
          if (back === "ask") {
            // Its own base, or the next visit would take it for the other account's draft again.
            rebase(j.user, mine!.base?.at ?? null, mine!.base?.page ?? null)
            return setConflict({ page: j.page, updatedAt: j.updatedAt, published: j.published })
          }
        }
        rebase(j.user, j.updatedAt, j.page)
        // ?add=site (next step after publishing a site): put it first in the draft. Nothing goes live until they publish.
        const params = new URLSearchParams(window.location.search)
        if (params.get("add") !== "site") return
        window.history.replaceState(null, "", window.location.pathname)
        const path = (await loadKit()).site
        if (!path || !live) return
        const url = `${siteConfig.url}${path}`
        setPage((p) => (p.links.some((l) => l.url === url) || p.links.length >= MAX_LINKS ? p : { ...p, links: [{ id: nanoid(8), title: "My website", url, on: true, icon: false }, ...p.links] }))
      })
      .catch(() => live && setAccount({ status: "error" }))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once on mount
  }, [])

  // Arriving from /links with a look picked: try that look on the current draft.
  useEffect(() => {
    const look = new URLSearchParams(window.location.search).get("look")
    if (look && look in THEMES) setPage((p) => ({ ...p, theme: look as LinkPage["theme"] }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once on mount
  }, [])

  const edit = (patch: Partial<LinkPage>) => setPage((p) => ({ ...p, ...patch }))
  const editLink = (id: string, patch: Partial<LinkItem>) =>
    setPage((p) => ({
      ...p,
      // One featured link per page: featuring this one unfeatures the rest.
      links: p.links.map((l) => (l.id === id ? { ...l, ...patch } : patch.featured ? { ...l, featured: false } : l)),
    }))

  const ready = account.status === "ready" ? account : null
  const handle = ready?.username ?? null
  const [badLink, setBadLink] = useState<string | null>(null)

  const { buttons, icons } = visibleLinks(page)
  const plain = [page.name, page.bio, "", ...[...buttons, ...icons].map((l) => `${l.title}: ${displayUrl(l.href)}`)].join("\n").trim()

  return (
    <div className="grid gap-16">
      {ready?.username ? <Pages slug={slug} pages={ready.pages} limit={ready.pageLimit} handle={ready.username} /> : null}
      {account.status === "anon" ? <StudioSavePrompt links={page.links.filter((l) => l.url.trim()).length} next={backTo(slug)} /> : null}
      <div className="lb">
        <div className="lb-main">
          <Profile page={page} edit={edit} avatarUrl={ready?.avatarUrl ?? null} />
          <Links page={page} setPage={setPage} editLink={editLink} badLink={badLink} />
          <Themes page={page} edit={edit} />
        </div>

        <div className="lb-side" id="lb-publish">
          <div className="lb-plate">
            <div className="lb-plate-view">
              <LinkPageMotion theme={page.theme} name={page.name}>
                <LinkPageView preview page={page} handle={handle} avatarUrl={ready?.avatarUrl} credit={!ready?.paid} />
              </LinkPageMotion>
            </div>
            <div className="lb-plate-cap">
              <span className="sp-data">Preview</span>
              <span className="sp-data truncate">
                {HOST}
                {pagePath(handle ?? "yourname", slug)}
              </span>
            </div>
          </div>
          <Publish
            slug={slug}
            account={account}
            setAccount={setAccount}
            page={page}
            setPage={setPage}
            onBadLink={setBadLink}
            onConflict={setConflict}
            onSaved={rebase}
            conflict={
              conflict && ready ? (
                <PickVersion
                  conflict={conflict}
                  draft={page}
                  onPick={(theirs) => {
                    if (theirs) setPage(conflict.page)
                    rebase(ready.user, conflict.updatedAt, conflict.page)
                    setAccount({ ...ready, saved: conflict.page, updatedAt: conflict.updatedAt, published: conflict.published })
                    setConflict(null)
                  }}
                />
              ) : null
            }
          />
          <div className="lb-publish flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--site-ink-2)]">For an email signature or a CV, copy it as text.</span>
            <CopyText text={plain} label="Copy text" />
          </div>
        </div>
      </div>

      <ToolHandoff
        title="Make the first link your work."
        body="Upload your resume and Dossier sets it as a portfolio site. Put that link at the top of this page."
      />
    </div>
  )
}

function Profile({ page, edit, avatarUrl }: { page: LinkPage; edit: (p: Partial<LinkPage>) => void; avatarUrl: string | null }) {
  const gh = githubPhoto(page)
  const photo = safeImageUrl(page.photoUrl) ?? safeImageUrl(avatarUrl)
  return (
    <details className="lb-block" name="lb-steps" aria-labelledby="lb-profile" open>
      <summary className="lb-head">
        <h2 id="lb-profile">Profile</h2>
      </summary>
      <div className="lb-sheet">
        <div className="lb-cell">
          <label htmlFor="lb-name">Name</label>
          <input
            id="lb-name"
            className="lb-bare"
            value={page.name}
            onChange={(e) => edit({ name: e.target.value.slice(0, 60) })}
            placeholder="Dev Raman"
            autoComplete="name"
          />
        </div>
        <div className="lb-cell">
          <label htmlFor="lb-bio">Bio</label>
          <textarea
            id="lb-bio"
            className="lb-bare"
            rows={2}
            value={page.bio}
            onChange={(e) => edit({ bio: e.target.value.slice(0, 160) })}
            placeholder="Freelance product designer in Pune. Open to contract work."
          />
          <span className="sp-data lb-count" aria-hidden>
            {page.bio.length}/160
          </span>
        </div>
        <div className="lb-cell items-center">
          <span id="lb-photo-label" className="text-[0.8125rem] font-semibold text-[var(--site-ink-2)]">
            Photo
          </span>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[var(--site-ink-2)]">{page.photo ? "Shown on your page" : "Off: your initials show instead"}</span>
            <button
              type="button"
              role="switch"
              aria-checked={page.photo}
              aria-labelledby="lb-photo-label"
              className="lb-switch"
              onClick={() => edit({ photo: !page.photo })}
            >
              <span />
            </button>
          </div>
        </div>
        {page.photo ? (
          <div className="lb-cell">
            <label htmlFor="lb-photo-url">Image link</label>
            <div className="grid gap-2 pb-2.5">
              <div className="flex items-center gap-3">
                {photo ? (
                  <RemoteImage key={photo} src={photo} size={40} className="lb-photo-thumb" fallback={<span className="lb-photo-thumb" aria-hidden />} />
                ) : null}
                <input
                  id="lb-photo-url"
                  className="lb-bare"
                  value={page.photoUrl}
                  onChange={(e) => edit({ photoUrl: e.target.value.slice(0, 500) })}
                  placeholder={avatarUrl ? "Empty uses your account photo" : "https://... a photo already online"}
                  inputMode="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={(Boolean(page.photoUrl.trim()) && !safeImageUrl(page.photoUrl)) || undefined}
                  aria-describedby="lb-photo-help"
                />
              </div>
              {(gh && page.photoUrl !== gh) || (avatarUrl && page.photoUrl) ? (
                <div className="flex flex-wrap gap-2">
                  {gh && page.photoUrl !== gh ? (
                    <button type="button" className="lb-mark !h-8" onClick={() => edit({ photoUrl: gh })}>
                      Use my GitHub photo
                    </button>
                  ) : null}
                  {avatarUrl && page.photoUrl ? (
                    <button type="button" className="lb-mark !h-8" onClick={() => edit({ photoUrl: "" })}>
                      Use my account photo
                    </button>
                  ) : null}
                </div>
              ) : null}
              <PhotoFinder onPick={(url) => edit({ photoUrl: url })} />
            </div>
          </div>
        ) : null}
      </div>
    </details>
  )
}

function Links({
  page,
  setPage,
  editLink,
  badLink,
}: {
  page: LinkPage
  setPage: (u: (p: LinkPage) => LinkPage) => void
  editLink: (id: string, patch: Partial<LinkItem>) => void
  badLink: string | null
}) {
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")
  const [added, setAdded] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const full = page.links.length >= MAX_LINKS
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useGSAP(
    () => {
      if (!added) return
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          `[data-id="${added}"]`,
          { y: -10, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            ease: "expo.out",
            clearProps: "transform,opacity,visibility",
          }
        )
      })
    },
    { scope: listRef, dependencies: [added] }
  )

  function add(e: FormEvent) {
    e.preventDefault()
    const href = normalizeUrl(draft)
    if (!href) return setError(draft.trim() ? "That is not a web address or an email." : "Paste a link first.")
    const id = nanoid(8)
    const guessed = guessTitle(href)
    setPage((p) => ({
      ...p,
      links: [{ id, title: guessed, url: href, on: true, icon: false }, ...p.links],
    }))
    setDraft("")
    setError("")
    setAdded(id)
    // A website (not a known profile): read its own name and icon. Best effort, the link works without them.
    if (!platformOf(href)) {
      fetch(`/api/link-meta?url=${encodeURIComponent(href)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((m: { title: string | null; icon: string | null } | null) => {
          if (!m) return
          setPage((p) => ({
            ...p,
            links: p.links.map((l) =>
              l.id === id
                ? {
                    ...l,
                    favicon: m.icon ?? undefined,
                    title: l.title === guessed && m.title ? m.title : l.title,
                  }
                : l
            ),
          }))
        })
        .catch(() => {})
    }
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    setPage((p) => {
      const from = p.links.findIndex((l) => l.id === active.id)
      const to = p.links.findIndex((l) => l.id === over.id)
      return { ...p, links: arrayMove(p.links, from, to) }
    })
  }

  return (
    <details className="lb-block" name="lb-steps" aria-labelledby="lb-links">
      <summary className="lb-head">
        <h2 id="lb-links">Links</h2>
        <span className="sp-data">
          {page.links.length}
        </span>
      </summary>
      <form className="lb-add" onSubmit={add} noValidate>
        <label htmlFor="lb-new" className="sr-only">
          Add a link
        </label>
        <input
          id="lb-new"
          className="sp-field"
          value={draft}
          onChange={(e) => setDraft(e.target.value.slice(0, 500))}
          placeholder={full ? `${MAX_LINKS} links is the limit` : "Paste a link or an email address"}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          disabled={full}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? "lb-new-error" : undefined}
        />
        <button type="submit" className="site-btn site-btn-primary site-btn-sm shrink-0" disabled={full}>
          <Plus className="size-4" aria-hidden />
          <span className="site-btn-label">Add</span>
        </button>
      </form>
      {error ? (
        <p id="lb-new-error" className="lb-error" role="alert">
          {error}
        </p>
      ) : null}

      {page.links.length ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={page.links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <ul ref={listRef} className="lb-list">
              {page.links.map((l, k) => (
                <Row
                  key={l.id}
                  link={l}
                  n={k + 1}
                  invalid={badLink === l.id}
                  onChange={(patch) => editLink(l.id, patch)}
                  onRemove={() =>
                    setPage((p) => ({
                      ...p,
                      links: p.links.filter((x) => x.id !== l.id),
                    }))
                  }
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="mt-3 text-sm text-[var(--site-ink-2)]">Start with the link you most want opened: your portfolio, a case study or your calendar.</p>
      )}
      <p className="mt-3 text-xs text-[var(--site-ink-2)]">
        Drag the handle to reorder. Profiles such as LinkedIn or GitHub can sit as small icons under your buttons.
      </p>
    </details>
  )
}

function Row({
  link,
  n,
  invalid,
  onChange,
  onRemove,
}: {
  link: LinkItem
  n: number
  invalid: boolean
  onChange: (p: Partial<LinkItem>) => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: link.id })
  const href = normalizeUrl(link.url)
  const platform = href ? platformOf(href) : null
  const name = link.title.trim() || (href ? guessTitle(href) : `link ${n}`)
  const broken = invalid || (Boolean(link.url.trim()) && !href)
  const favicon = safeImageUrl(link.favicon)

  return (
    <li
      ref={setNodeRef}
      data-id={link.id}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className="lb-row"
      data-off={!link.on || undefined}
      data-dragging={isDragging || undefined}
      data-invalid={broken || undefined}
    >
      <button type="button" ref={setActivatorNodeRef} className="lb-grip" aria-label={`Move ${name}`} {...attributes} {...listeners}>
        <GripVertical className="size-4" aria-hidden />
      </button>
      <span className="lb-ico" aria-hidden>
        {platform ? (
          <BrandIcon name={platform.key} />
        ) : favicon ? (
          <RemoteImage key={favicon} src={favicon} size={16} className="lb-favicon" fallback={name[0]?.toUpperCase()} />
        ) : (
          name[0]?.toUpperCase()
        )}
      </span>
      <div className="lb-text">
        <input
          className="lb-title"
          aria-label={`Title of link ${n}`}
          value={link.title}
          placeholder={href ? guessTitle(href) : "Title"}
          onChange={(e) => onChange({ title: e.target.value.slice(0, 60) })}
        />
        <input
          className="lb-url"
          aria-label={`Address of link ${n}`}
          aria-invalid={broken || undefined}
          value={link.url}
          placeholder="https://"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          onChange={(e) => onChange({ url: e.target.value.slice(0, 500), favicon: undefined })}
        />
      </div>
      <div className="lb-tools">
        {!link.icon || !platform ? (
          <button
            type="button"
            className="lb-mark"
            aria-pressed={Boolean(link.featured)}
            title="Show this link larger. One per page."
            onClick={() => onChange({ featured: !link.featured })}
          >
            Feature
          </button>
        ) : null}
        {platform ? (
          <button
            type="button"
            className="lb-mark"
            aria-pressed={link.icon}
            title="Show as a small icon under your buttons"
            onClick={() => onChange({ icon: !link.icon })}
          >
            Icon
          </button>
        ) : null}
        <button
          type="button"
          role="switch"
          aria-checked={link.on}
          aria-label={`Show ${name} on the page`}
          className="lb-switch"
          onClick={() => onChange({ on: !link.on })}
        >
          <span />
        </button>
        <button type="button" className="lb-tool" aria-label={`Remove ${name}`} onClick={onRemove}>
          <Trash2 aria-hidden />
        </button>
      </div>
    </li>
  )
}

function Themes({ page, edit }: { page: LinkPage; edit: (p: Partial<LinkPage>) => void }) {
  return (
    <details className="lb-block" name="lb-steps" aria-labelledby="lb-theme">
      <summary className="lb-head">
        <h2 id="lb-theme">Look</h2>
      </summary>
      <div role="radiogroup" aria-labelledby="lb-theme" className="grid gap-5">
        {LOOK_TIERS.map((tier) => (
          <div key={tier.name} role="group" aria-labelledby={`lb-tier-${tier.name}`} className="grid gap-2.5">
            <h3 id={`lb-tier-${tier.name}`} className="lb-tier">
              {tier.name}
            </h3>
            <div className="lb-themes">
        {tier.ids.map((id) => {
          const t = THEMES[id]
          return (
            <button key={id} type="button" role="radio" aria-checked={page.theme === id} className="lb-theme" onClick={() => edit({ theme: id })}>
              {/* A small version of the page in this look: its ground, face, photo and three buttons in its button style. */}
              <span
                className="lb-mini"
                data-look={id}
                data-style={t.style}
                style={{ "--m-bg": t.bg, "--m-ink": t.ink, "--m-btn": t.btn, "--m-line": t.line, "--m-accent": t.accent } as CSSProperties}
                aria-hidden
              >
                <i className="lb-mini-photo" />
                <b style={{ fontFamily: t.face === "serif" ? "var(--font-lk-serif), Georgia, serif" : "var(--font-lk), system-ui, sans-serif" }}>Mira</b>
                <i className="lb-mini-btn" />
                <i className="lb-mini-btn" />
                <i className="lb-mini-btn" />
              </span>
              <span>
                {t.label}
                {isProLook(id) ? <em className="lb-pro">Pro</em> : null}
              </span>
            </button>
          )
        })}
            </div>
          </div>
        ))}
      </div>
      {page.theme === "field" ? (
        <div className="lb-tints" role="radiogroup" aria-label="Field colour">
          {TINT_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={(page.tint ?? "red") === id}
              aria-label={FIELD_TINTS[id].label}
              title={FIELD_TINTS[id].label}
              className="lb-tint"
              style={{ "--t": FIELD_TINTS[id].bg } as CSSProperties}
              onClick={() => edit({ tint: id })}
            />
          ))}
        </div>
      ) : null}
    </details>
  )
}

const USERNAME_ERRORS: Record<string, string> = {
  invalid_username: "Use 3-30 characters: lowercase letters, numbers and hyphens.",
  username_reserved: "That name is reserved. Try another.",
  username_taken: "Someone already has that name. Try another.",
}

const when = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })

/** Two versions of one page: the account's and this browser's. Both are described, so the choice is an informed one. */
function PickVersion({ conflict, draft, onPick }: { conflict: Conflict; draft: LinkPage; onPick: (theirs: boolean) => void }) {
  // It sits by the publish button, which is off screen when the choice comes up as the Studio opens.
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.scrollIntoView({ block: "center" }), [])
  const n = (p: LinkPage) => `${p.name.trim() ? `the name ${p.name.trim()}, ` : ""}${p.links.length} ${p.links.length === 1 ? "link" : "links"}, ${THEMES[p.theme].label} look`
  return (
    <div ref={ref} className="lb-pick" role="alert">
      <p>
        <b>This page was changed somewhere else.</b> The version in your account is from {when.format(new Date(conflict.updatedAt))} and has {n(conflict.page)}. The draft in this browser has {n(draft)}. Which one do you want to work on?
      </p>
      <button type="button" className="site-btn site-btn-primary w-full" onClick={() => onPick(true)}>
        <span className="site-btn-label">Use the one in my account</span>
      </button>
      <button type="button" className="site-btn site-btn-quiet w-full" onClick={() => onPick(false)}>
        <span className="site-btn-label">Keep this draft</span>
      </button>
      <p className="text-xs text-[var(--site-ink-2)]">Nothing goes live until you publish.</p>
    </div>
  )
}

/** The account's pages, each with its own address, and a way to add one. Free shows what Pro adds instead of hiding it. */
function Pages({ slug, pages, limit, handle }: { slug: string; pages: { slug: string; name: string }[]; limit: number; handle: string }) {
  // "New page" on the dashboard lands here with the form open.
  const [adding, setAdding] = useState(() => window.location.hash === "#new-page" && pages.filter((p) => p.slug).length < limit - 1)
  const [name, setName] = useState("")
  const [upsell, setUpsell] = useState(false)
  const [error, setError] = useState("")
  const all = [...(pages.some((p) => !p.slug) ? [] : [{ slug: "", name: "" }]), ...pages, ...(slug && !pages.some((p) => p.slug === slug) ? [{ slug, name: "" }] : [])].sort((a, b) => Number(Boolean(a.slug)) - Number(Boolean(b.slug)))
  const full = pages.filter((p) => p.slug).length >= limit - 1
  const wanted = toPageSlug(name)
  function add(e: FormEvent) {
    e.preventDefault()
    if (!wanted) return setError("Give the page a short name, such as work or shop.")
    if (all.some((p) => p.slug === wanted)) return setError("You already have a page with that name.")
    // A full load on purpose: the Studio reads its page from the address once.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`${SELF}?page=${wanted}`)
  }
  return (
    <section id="new-page" className="lb-pages" aria-label="Your link pages">
      <nav aria-label="Pages">
        {all.map((p) => (
          <a key={p.slug} href={`${SELF}${p.slug ? `?page=${p.slug}` : ""}`} aria-current={p.slug === slug ? "page" : undefined}>
            {p.slug ? `/${p.slug}` : "Main page"}
          </a>
        ))}
        <button type="button" aria-expanded={full ? undefined : adding} onClick={() => (!full ? setAdding((v) => !v) : limit > 1 ? setError(`You have ${limit} link pages, the most Pro holds. Delete one from your dashboard to make room.`) : setUpsell(true))}>
          <Plus className="size-4" aria-hidden />
          New page
        </button>
      </nav>
      {adding ? (
        <form onSubmit={add} noValidate>
          <label htmlFor="lb-page-name">What is this page for?</label>
          <div className="lb-add">
            <input id="lb-page-name" className="sp-field" value={name} onChange={(e) => { setName(e.target.value.slice(0, 40)); setError("") }} placeholder="Shop, wedding, conference talk" aria-describedby="lb-page-help" />
            <button type="submit" className="site-btn site-btn-primary site-btn-sm shrink-0">
              <span className="site-btn-label">Make the page</span>
            </button>
          </div>
          <p id="lb-page-help">
            Its address: {HOST}
            {pagePath(handle, wanted || "shop")}
          </p>
        </form>
      ) : null}
      {error ? (
        <p className="lb-error" role="alert">
          {error}
        </p>
      ) : null}
      {upsell ? <ProSheet title="Keep up to 5 link pages with Pro" slug={slug} onClose={() => setUpsell(false)} /> : null}
    </section>
  )
}

function Publish({
  slug,
  conflict,
  onConflict,
  onSaved,
  account,
  setAccount,
  page,
  setPage,
  onBadLink,
}: {
  slug: string
  /** Shown in place of the publish button until a version is picked. */
  conflict: React.ReactNode
  onConflict: (c: Conflict) => void
  onSaved: (user: string, at: string, page: LinkPage) => void
  account: Account
  setAccount: (a: Account) => void
  page: LinkPage
  setPage: (p: LinkPage) => void
  onBadLink: (id: string | null) => void
}) {
  // A name typed on /links ("claim your link") arrives as ?name= and fills the claim field.
  const [name, setName] = useState(() => (typeof window === "undefined" ? "" : (new URLSearchParams(window.location.search).get("name") ?? "").slice(0, 30)))
  const [busy, setBusy] = useState(false)
  const [live, setLive] = useState(false)
  const [error, setError] = useState("")
  const [upsell, setUpsell] = useState(false)

  if (account.status !== "ready") {
    if (account.status === "loading") return <div className="lb-publish h-12" aria-hidden />
    if (account.status === "error")
      return (
        <div className="lb-publish grid gap-2">
          <p role="alert">Your account did not load, so publishing is off for now. Your draft is safe in this browser.</p>
          <button type="button" className="site-btn site-btn-primary w-full" onClick={() => window.location.reload()}>
            <span className="site-btn-label">Try again</span>
          </button>
        </div>
      )
    return (
      <div className="lb-publish grid gap-2">
        <a href={`${ROUTES.signup}?next=${encodeURIComponent(backTo(slug))}`} className="site-btn site-btn-primary w-full">
          <span className="site-btn-label">Publish with a free account</span>
        </a>
        <p className="text-xs text-[var(--site-ink-2)]">
          Your page goes live at {HOST}/@yourname. This draft stays in this browser while you sign up. No card.{" "}
          <a href={`${ROUTES.login}?next=${encodeURIComponent(backTo(slug))}`} className="underline underline-offset-2">
            Have an account? Log in
          </a>
        </p>
      </div>
    )
  }

  // Narrowed once here: the handlers below close over it.
  const ready = account
  const cleaned = cleanPage(page)
  const dirty = !account.saved || !cleaned.ok || !samePage(page, account.saved)

  async function claim(e: FormEvent) {
    e.preventDefault()
    const wanted = name.trim().toLowerCase()
    if (!USERNAME_PATTERN.test(wanted)) return setError(USERNAME_ERRORS.invalid_username!)
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/api/profile/username", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: wanted }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) return setError(j.message ?? USERNAME_ERRORS[j.error] ?? "That name did not save. Try again.")
      setAccount({ ...ready, username: j.username })
    } catch {
      setError("You seem to be offline. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function save(published: boolean, edited: LinkPage = page) {
    const draft = freshIds(edited, ready.saved, () => nanoid(8))
    if (!draft.name.trim()) return setError("Add your name first.")
    // A Pro look previews free; publishing it opens the upgrade sheet, which always offers a free look too.
    if (published && isProLook(draft.theme) && !ready.pro) return setUpsell(true)
    setBusy(true)
    setError("")
    onBadLink(null)
    try {
      const res = await fetch("/api/link-page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: draft, published, slug, base: ready.updatedAt }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (j.error === "pro_required" || (j.error === "page_limit" && !ready.pro)) return setUpsell(true)
        if (j.error === "newer_version" && j.page) {
          // Our own save, stored but never confirmed (the connection dropped): carry on from it.
          if (samePage(j.page, draft) && j.published === published) {
            onSaved(ready.user, j.updatedAt, j.page)
            setPage(j.page)
            return setAccount({ ...ready, saved: j.page, updatedAt: j.updatedAt, published })
          }
          return onConflict({ page: j.page, updatedAt: j.updatedAt, published: j.published })
        }
        if (j.error === "invalid_link" && typeof j.index === "number") onBadLink(draft.links[j.index]?.id ?? null)
        return setError(j.message ?? "Your page did not save. Try again.")
      }
      setPage(j.page)
      onSaved(ready.user, j.updatedAt, j.page)
      const pages = ready.pages.some((p) => p.slug === slug) ? ready.pages : [...ready.pages, { slug, name: j.page.name }]
      setAccount({ ...ready, saved: j.page, updatedAt: j.updatedAt, published: j.published, pages })
      // The first time this page goes live, not every change to it.
      if (published && !ready.published && claimShow("links")) setLive(true)
    } catch {
      setError("You seem to be offline. Your draft is safe here. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const url = account.username ? `${siteConfig.url}${pagePath(account.username, slug)}` : ""

  return (
    <div className="lb-publish grid gap-2">
      {!account.username ? (
        <form onSubmit={claim} className="grid gap-2" noValidate>
          <label htmlFor="lb-handle" className="sp-label !mb-0">
            Choose your link
          </label>
          <div className="lb-add">
            <div className="lb-live flex-1 !border-[var(--site-rule-strong)] focus-within:!border-[var(--site-accent-ink)]">
              <span className="sp-data shrink-0">{HOST}/@</span>
              <input
                id="lb-handle"
                className="lb-bare !min-h-0 !py-2"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 30))}
                placeholder="yourname"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <button type="submit" className="site-btn site-btn-primary site-btn-sm shrink-0" disabled={busy}>
              <span className="site-btn-label">Claim</span>
            </button>
          </div>
        </form>
      ) : (
        <>
          {account.published && account.saved ? (
            <div className="lb-live">
              <a href={url} target="_blank" rel="noopener" className="sp-data !text-[var(--site-ink)] underline">
                {url.replace(/^https?:\/\//, "")}
              </a>
              <CopyText text={url} label="Copy" />
            </div>
          ) : null}
          {conflict}
          {account.published && account.stats ? (
            <p className="text-xs text-[var(--site-ink-2)]">
              Last 28 days: {account.stats.visits} {account.stats.visits === 1 ? "visit" : "visits"}, {account.stats.clicks}{" "}
              {account.stats.clicks === 1 ? "click" : "clicks"}.{" "}
              <a href={LINKS_FOLDER} className="underline underline-offset-2">
                See your stats
              </a>
            </p>
          ) : null}
          {conflict ? null : <button
            type="button"
            className="site-btn site-btn-primary w-full"
            disabled={busy || (account.published && !dirty)}
            data-loading={busy || undefined}
            onClick={() => save(true)}
          >
            <span className="site-btn-label">{!account.published ? "Publish my page" : dirty ? "Publish changes" : "Published and up to date"}</span>
          </button>}
          {account.published && !conflict ? (
            <button type="button" className="site-btn site-btn-quiet site-btn-sm w-full" disabled={busy} onClick={() => save(false)}>
              <span className="site-btn-label">Take the page offline</span>
            </button>
          ) : null}
        </>
      )}
      {error ? (
        <p className="lb-error" role="alert">
          {error}
        </p>
      ) : null}
      <NextStepDialog
        open={live}
        onClose={() => setLive(false)}
        title="Your link page is live"
        detail={
          <a href={url} target="_blank" rel="noopener">
            {url.replace(/^https?:\/\//, "")}
          </a>
        }
        extra={<CopyText text={url} label="Copy link" />}
        moment="links"
      />
      {upsell ? (
        <ProSheet
          slug={slug}
          page={isProLook(page.theme) ? page : undefined}
          title={isProLook(page.theme) ? undefined : "Keep up to 5 link pages with Pro"}
          onClose={() => setUpsell(false)}
          onFree={() => {
            const fall = PRO_LOOKS[page.theme]!
            const next = { ...page, theme: fall.theme, tint: fall.tint ?? page.tint }
            setUpsell(false)
            setPage(next)
            save(true, next)
          }}
        />
      ) : null}
    </div>
  )
}

/**
 * The upgrade sheet, opened only by asking for something Pro has: a Pro look or a second page. For a look it shows
 * their own page wearing it and a way out that still publishes (the look's free sibling). A native dialog traps
 * focus and closes on Escape.
 */
function ProSheet({ slug, page, title, onClose, onFree }: { slug: string; page?: LinkPage; title?: string; onClose: () => void; onFree?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
    track("upgrade_sheet_shown", { trigger: page ? "links_pro_look" : "links_pages" })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  }, [])
  const fallback = page && THEMES[PRO_LOOKS[page.theme]!.theme].label
  return (
    <dialog ref={ref} className="lb-pro-sheet" data-plain={page ? undefined : ""} aria-labelledby="lb-pro-title" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      {page ? (
        <div className="lb-pro-shot" aria-hidden>
          <div className="lb-pro-shot-in">
            <LinkPageView preview page={page} handle="yourname" credit={false} />
          </div>
        </div>
      ) : null}
      <div className="grid content-start gap-4">
        <h2 id="lb-pro-title" className="lb-pro-title">
          {title ?? `Publish in ${THEMES[page!.theme].label} with Links Pro`}
        </h2>
        <ul className="lb-pro-list">
          <li>Up to 5 link pages, each with its own address and its own counts</li>
          <li>Every Pro look: Cover, Jaipur, Carpet, Aurora, Split-flap, Stickers and Marquee</li>
          <li>No Dossier badge on your page</li>
          <li>Clicks for each link and where visitors came from, for a year, with a CSV download</li>
          <li>Up to 5 portfolio sites on the same account</li>
        </ul>
        <p className="text-sm text-[var(--site-ink-2)]">
          <PriceTag plan="pro" cadence="for a year" />. Nothing renews by itself.
        </p>
        <div className="grid gap-2">
          <a href={`${ROUTES.billing}?buy=pro_year&next=${encodeURIComponent(backTo(slug))}`} className="site-btn site-btn-primary w-full">
            <span className="site-btn-label">Get Links Pro</span>
          </a>
          <button type="button" className="site-btn site-btn-quiet w-full" onClick={page ? onFree : () => ref.current?.close()}>
            <span className="site-btn-label">{page ? `Publish in ${fallback} instead, free` : "Not now"}</span>
          </button>
        </div>
        <p className="text-xs text-[var(--site-ink-2)]">
          Checkout opens next. After paying you come back here to publish; your draft stays in this browser. Monthly is on the{" "}
          <a href={ROUTES.pricing} className="underline underline-offset-2">
            plans page
          </a>
          .
        </p>
      </div>
    </dialog>
  )
}

// Photos are never stored by Dossier (free Supabase tier): people point at a photo that is already online.
// shortcut: unavatar.io is a free open-source avatar proxy with a per-visitor rate limit; self-host it if pages get heavy traffic.
const PHOTO_SOURCES = [
  { id: "github", label: "GitHub", url: (u: string) => `https://github.com/${u}.png` },
  { id: "x", label: "X", url: (u: string) => `https://unavatar.io/x/${u}` },
  { id: "youtube", label: "YouTube", url: (u: string) => `https://unavatar.io/youtube/${u}` },
  { id: "instagram", label: "Instagram", url: (u: string) => `https://unavatar.io/instagram/${u}` },
] as const

function PhotoFinder({ onPick }: { onPick: (url: string) => void }) {
  const [source, setSource] = useState<(typeof PHOTO_SOURCES)[number]["id"]>("github")
  const [user, setUser] = useState("")
  const handle = user.trim().replace(/^@/, "").replace(/[^\w.-]/g, "")
  const pick = PHOTO_SOURCES.find((s) => s.id === source)!
  return (
    <div className="lb-finder" id="lb-photo-help">
      <p className="lb-finder-title">Use the photo from a profile</p>
      <div className="lb-finder-src" role="radiogroup" aria-label="Profile site">
        {PHOTO_SOURCES.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={source === s.id} className="lb-mark !h-8" onClick={() => setSource(s.id)}>
            {s.label}
          </button>
        ))}
      </div>
      <form
        className="lb-finder-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (handle) onPick(pick.url(handle))
        }}
      >
        <input
          className="sp-field"
          value={user}
          onChange={(e) => setUser(e.target.value.slice(0, 40))}
          placeholder={`Your ${pick.label} username`}
          aria-label={`Your ${pick.label} username`}
          autoCapitalize="none"
          spellCheck={false}
        />
        <button type="submit" className="lb-mark !h-10" disabled={!handle}>
          Use photo
        </button>
      </form>
      <p className="lb-finder-note">
        Photo not online yet? Upload it free at{" "}
        <a href="https://postimages.org" target="_blank" rel="noopener noreferrer">
          postimages.org <ArrowUpRight className="inline size-3" aria-hidden />
        </a>{" "}
        or{" "}
        <a href="https://imgbb.com" target="_blank" rel="noopener noreferrer">
          imgbb.com <ArrowUpRight className="inline size-3" aria-hidden />
        </a>
        , copy the <b>Direct link</b> and paste it above. Already online? Right-click or long-press the photo and copy the image address.
      </p>
    </div>
  )
}
