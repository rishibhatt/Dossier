"use client"

import { useId, useMemo, useRef, useState, type CSSProperties } from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, Lock, Shuffle } from "lucide-react"

import { useAccountSummary } from "@/features/billing/useAccountSummary"
import { openUpgrade } from "@/features/billing/useUpgrade"
import { PanelFrame, PanelGroup } from "@/features/studio/panels/PanelFrame"
import { ProfessionSelect } from "@/features/studio/ProfessionAsk"
import { changeDesign, persistNow } from "@/features/studio/studioActions"
import { useStudioStatus } from "@/features/studio/studioStatus"
import { TemplateThumb } from "@/features/studio/TemplateThumb"
import { colorsFromPalette, contrastRatio, getTemplateSpec, recommendTemplates, TEMPLATES, type DesignTemplate } from "@/lib/design/templates"
import { getProfession, PROFESSION_GROUPS } from "@/lib/portfolio/professions"
import { usePortfolioStore } from "@/store/usePortfolioStore"
import { useStudioUiStore } from "@/store/useStudioUiStore"
import type { MotionTier } from "@/types/resolvedDesignConfig"

/** Offered only where they can be read on the page's background. */
const ACCENTS = ["#0b0b0c", "#1d4ed8", "#0f766e", "#2f6b45", "#b4361f", "#be185d", "#b45309", "#ffffff", "#ffd23f", "#7dd3fc", "#86efac", "#fda4af", "#fb923c"] as const

const readable = (c: string, bg: string) => !/^#[0-9a-f]{6}$/i.test(bg) || contrastRatio(c, bg) >= 3

/** A labelled slider. One drag is one undo step, and Reset appears once the value is the person's own. */
function Slider({ label, value, natural, min, max, step, format, onChange }: { label: string; value: number | undefined; natural: number; min: number; max: number; step: number; format: (v: number) => string; onChange: (v: number | undefined) => void }) {
  const id = useId()
  const recorded = useRef(false)
  const begin = () => {
    if (recorded.current) return
    recorded.current = true
    useStudioStatus.getState().pushHistory()
  }
  const end = () => {
    recorded.current = false
  }
  const v = value ?? natural
  return (
    <div>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {value === undefined ? (
          <span className="text-[var(--site-ink-2)]">As designed</span>
        ) : (
          <span className="flex items-center gap-3">
            <output htmlFor={id} className="tabular-nums text-[var(--site-ink-2)]">
              {format(v)}
            </output>
            <button
              type="button"
              className="ws-reset"
              aria-label={`Reset ${label.toLowerCase()}`}
              onClick={() => {
                useStudioStatus.getState().pushHistory()
                onChange(undefined)
              }}
            >
              Reset
            </button>
          </span>
        )}
      </div>
      <input
        id={id}
        type="range"
        className="ws-range"
        min={min}
        max={max}
        step={step}
        value={v}
        aria-valuetext={value === undefined ? "As designed" : format(v)}
        style={{ "--at": `${((v - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(e) => {
          begin()
          onChange(Number(e.target.value))
        }}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyUp={end}
        onBlur={end}
      />
    </div>
  )
}

const percent = (v: number) => `${Math.round(v * 100)}%`

const TIERS: { value: MotionTier; label: string; note: string }[] = [
  { value: "calm", label: "Calm", note: "Blocks fade in gently. Nothing else moves." },
  { value: "expressive", label: "Lively", note: "Your name arrives word by word and numbers count up." },
  { value: "awwwards", label: "Full", note: "Pictures open as you scroll and the intro drifts away. Phones keep Lively." },
]

function ProfessionPicker() {
  const id = useId()
  const meta = usePortfolioStore((s) => s.document?.portfolioMeta)
  const setProfession = usePortfolioStore((s) => s.setProfession)
  const current = getProfession(meta?.profession)
  const group = PROFESSION_GROUPS.find((g) => g.id === current?.group)
  return (
    <PanelGroup title="Your field">
      <label htmlFor={id} className="sr-only">
        Your field
      </label>
      <ProfessionSelect
        id={id}
        value={current?.id ?? ""}
        onChange={(v) => {
          useStudioStatus.getState().pushHistory()
          setProfession(v)
        }}
      />
      <p className="mt-2 text-[var(--site-ink-2)]">{group ? group.blurb : "Your field decides which looks and profile links come first."}</p>
    </PanelGroup>
  )
}

function MotionPicker() {
  const tier = usePortfolioStore((s) => s.designConfig?.motion.tier ?? "expressive")
  const setMotionTier = usePortfolioStore((s) => s.setMotionTier)
  const { status, summary } = useAccountSummary()
  // Locked only once the plan is known; the publish route clamps the tier for anyone below Pro anyway.
  const locked = status !== "idle" && status !== "loading" && summary.plan !== "pro"
  const pick = (t: MotionTier) => {
    if (t === tier) return
    if (t === "awwwards" && locked) return openUpgrade("award_motion", { plan: summary.plan, beforeLeave: persistNow })
    useStudioStatus.getState().pushHistory()
    setMotionTier(t)
  }
  return (
    <PanelGroup title="Motion">
      <div role="radiogroup" aria-label="Motion" className="grid auto-cols-fr grid-flow-col gap-1.5">
        {TIERS.map((t) => (
          <button key={t.value} type="button" role="radio" aria-checked={tier === t.value} onClick={() => pick(t.value)} className="sp-chip justify-center">
            {t.value === "awwwards" && locked ? <Lock className="size-3.5 shrink-0" aria-hidden /> : null}
            {t.label}
            {t.value === "awwwards" && locked ? <span className="sr-only">(Pro)</span> : null}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[var(--site-ink-2)]">{TIERS.find((t) => t.value === tier)?.note}</p>
    </PanelGroup>
  )
}

function TemplateCard({ t, active, pending, locked, onPick }: { t: DesignTemplate; active: boolean; pending: boolean; locked: boolean; onPick: () => void }) {
  return (
    <button type="button" disabled={locked} onClick={onPick} aria-pressed={active} aria-busy={pending} className="ws-look group">
      <span className="relative block overflow-hidden">
        <TemplateThumb template={t} />
        {pending ? (
          <span className="absolute inset-0 grid place-items-center bg-[rgba(16,17,20,0.45)] text-white">
            <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
            <span className="sr-only">Applying {t.name}</span>
          </span>
        ) : null}
      </span>
      <span className="ws-look-cap">
        <span className="flex items-center gap-1.5">
          {active ? <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden /> : null}
          <span className="truncate font-semibold">{t.name}</span>
        </span>
      </span>
    </button>
  )
}

export function DesignPanel() {
  const router = useRouter()
  const designConfig = usePortfolioStore((s) => s.designConfig)
  const parsedResume = usePortfolioStore((s) => s.parsedResume)
  const patchDesignTokens = usePortfolioStore((s) => s.patchDesignTokens)
  const busy = useStudioUiStore((s) => s.busy.design)
  const pendingId = useStudioUiStore((s) => s.pendingTemplateId)
  const [showAll, setShowAll] = useState(false)
  const colourId = useId()

  const currentId = designConfig?.meta.templateId ?? null
  const spec = currentId ? getTemplateSpec(currentId) : undefined
  const profession = usePortfolioStore((s) => getProfession(s.document?.portfolioMeta?.profession))
  // The current look first, then the ones that suit this person, then the rest.
  const looks = useMemo(() => {
    const suited = parsedResume ? recommendTemplates(parsedResume, profession ? { category: profession.category, profession: profession.id, group: profession.group } : undefined, 4).map((r) => r.template) : []
    return [...new Set([...TEMPLATES.filter((t) => t.id === currentId), ...suited, ...TEMPLATES])]
  }, [parsedResume, profession, currentId])

  const pick = (t: DesignTemplate) => {
    if (t.id !== currentId && !busy) void changeDesign(router, { templateId: t.id, templateName: t.name })
  }
  /** One undoable change. */
  const tune = (patch: Parameters<typeof patchDesignTokens>[0]) => {
    useStudioStatus.getState().pushHistory()
    patchDesignTokens(patch)
  }

  const tokens = designConfig?.tokens
  const original = spec ? colorsFromPalette(spec.palettes[(designConfig?.meta.variationSeed ?? 0) % spec.palettes.length]!) : null
  const colours = tokens?.colors
  const recoloured = Boolean(original && colours && (original.bg !== colours.bg || original.primary !== colours.primary || original.accent !== colours.accent))
  const accent = colours?.primary.toLowerCase() ?? ""

  return (
    <PanelFrame title="Design" hint="Your words stay the same whatever you change here.">
      <section aria-label="Looks">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="font-semibold">Look</h3>
          <span className="flex items-center gap-1">
            <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="ws-quiet-btn">
              {showAll ? "Show fewer" : "See all"}
            </button>
            <button type="button" disabled={busy} onClick={() => void changeDesign(router, { shuffle: true })} className="site-btn site-btn-secondary site-btn-sm shrink-0">
              {busy && !pendingId ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden /> : <Shuffle className="size-4" aria-hidden />}
              <span className="site-btn-label">Shuffle</span>
            </button>
          </span>
        </div>
        <div className={showAll ? "ws-looks" : "ws-looks ws-looks-rail"}>
          {looks.map((t) => (
            <TemplateCard key={t.id} t={t} active={t.id === currentId} pending={pendingId === t.id} locked={busy} onPick={() => pick(t)} />
          ))}
        </div>
      </section>

      {tokens && colours ? (
        <>
          <PanelGroup
            title="Colour"
            aside={
              recoloured ? (
                <button type="button" className="ws-reset" aria-label="Reset colour" onClick={() => tune({ colors: original! })}>
                  Reset
                </button>
              ) : null
            }
          >
            {spec ? (
              <div role="radiogroup" aria-label="Colour scheme" className="grid grid-cols-3 gap-2">
                {spec.palettes.map((p, i) => {
                  const on = p.bg === colours.bg && p.primary === colours.primary && p.accent === colours.accent
                  return (
                    <button key={i} type="button" role="radio" aria-checked={on} aria-label={`Colour scheme ${i + 1}`} onClick={() => tune({ colors: colorsFromPalette(p) })} className="ws-scheme" style={{ background: p.bg, color: p.text }}>
                      <span aria-hidden>Aa</span>
                      <i aria-hidden style={{ background: p.primary }} />
                      <i aria-hidden style={{ background: p.accent }} />
                    </button>
                  )
                })}
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-1" role="group" aria-label="Accent colour">
              {ACCENTS.filter((c) => readable(c, colours.bg)).map((c) => (
                <button key={c} type="button" aria-pressed={accent === c} aria-label={`Accent ${c}`} onClick={() => tune({ colors: { accent: c, primary: c } })} className="ws-swatch">
                  <span style={{ background: c }} />
                </button>
              ))}
              <label htmlFor={colourId} className="ws-swatch ws-swatch-any" title="Any colour">
                <span />
                <span className="sr-only">Any accent colour</span>
                <input
                  id={colourId}
                  type="color"
                  value={/^#[0-9a-f]{6}$/.test(accent) ? accent : "#0b0b0c"}
                  // The picker reports every drag: record once when it opens, then follow along.
                  onClick={() => useStudioStatus.getState().pushHistory()}
                  onChange={(e) => patchDesignTokens({ colors: { accent: e.target.value, primary: e.target.value } })}
                />
              </label>
            </div>
            {readable(accent, colours.bg) ? null : (
              <p role="status" className="mt-2 text-[var(--site-ink-2)]">
                This accent is hard to read on your background. Try a stronger one.
              </p>
            )}
          </PanelGroup>

          <PanelGroup title="Size and shape">
            <div className="space-y-4">
              <Slider label="Headline" value={tokens.typography.headlineScale} natural={1} min={0.5} max={1.3} step={0.05} format={percent} onChange={(v) => patchDesignTokens({ typography: { headlineScale: v } })} />
              <Slider label="Text" value={tokens.typography.textScale} natural={1} min={0.85} max={1.3} step={0.05} format={percent} onChange={(v) => patchDesignTokens({ typography: { textScale: v } })} />
              <Slider label="Corners" value={tokens.effects.corners} natural={12} min={0} max={48} step={2} format={(v) => (v ? `${v}px` : "Square")} onChange={(v) => patchDesignTokens({ effects: { corners: v } })} />
            </div>
          </PanelGroup>

          <MotionPicker />
        </>
      ) : null}

      <ProfessionPicker />
    </PanelFrame>
  )
}
