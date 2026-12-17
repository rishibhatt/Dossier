"use client"

import { useState } from "react"

import { ChipsField, Field, ItemList, SplitField } from "@/components/studio/editors/fields"
import { PicturesField } from "@/components/studio/editors/pictureFields"
import { patchSection } from "@/features/studio/sectionOps"
import type {
  PortfolioCertificationsSection,
  PortfolioEducationSection,
  PortfolioExperienceSection,
  PortfolioHighlightsSection,
  PortfolioProjectsSection,
  PortfolioSkillsSection,
} from "@/types/dossier"

export function SkillsEditor({ s }: { s: PortfolioSkillsSection }) {
  return <ChipsField label="Skills" items={s.data.items} placeholder="Add a skill, e.g. Figma" onChange={(items) => patchSection(s.id, "skills", { items })} />
}

export function ExperienceEditor({ s }: { s: PortfolioExperienceSection }) {
  return (
    <ItemList
      items={s.data.items}
      onChange={(items) => patchSection(s.id, "experience", { items })}
      make={() => ({ company: "", role: "", duration: "", description: "", highlights: [] })}
      title={(it) => [it.role, it.company].filter(Boolean).join(", ")}
      addLabel="Add a role"
      noun="role"
      render={(it, set) => (
        <>
          <Field label="Role" value={it.role} onChange={(role) => set({ role })} />
          <Field label="Company" value={it.company} onChange={(company) => set({ company })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Dates" value={it.duration} placeholder="2021 to now" onChange={(duration) => set({ duration })} />
            <Field label="Location" value={it.location ?? ""} onChange={(location) => set({ location })} />
          </div>
          <Field label="Summary" multiline value={it.description} onChange={(description) => set({ description })} />
          <SplitField label="Bullet points" sep={"\n"} hint="One per line." values={it.highlights ?? []} onChange={(highlights) => set({ highlights })} />
        </>
      )}
    />
  )
}

/** One tap: use the picture the project's own page shares when someone posts its link. */
function CoverFromLink({ link, onFound }: { link: string; onFound: (imageUrl: string) => void }) {
  const [state, setState] = useState<"idle" | "busy" | "none">("idle")
  const look = async () => {
    setState("busy")
    const res = await fetch(`/api/link-meta?url=${encodeURIComponent(link)}`).catch(() => null)
    const image = res?.ok ? ((await res.json().catch(() => null)) as { image?: string | null } | null)?.image : null
    if (image) onFound(image)
    else setState("none")
  }
  return (
    <div>
      <button type="button" onClick={look} disabled={state === "busy"} className="site-btn site-btn-ghost site-btn-sm">
        <span className="site-btn-label">{state === "busy" ? "Looking..." : "Use the picture from this link"}</span>
      </button>
      <p role="status" className="mt-1 text-[0.8125rem]">
        {state === "none" ? "That page does not share a picture. Choose an image above." : ""}
      </p>
    </div>
  )
}

export function ProjectsEditor({ s }: { s: PortfolioProjectsSection }) {
  return (
    <ItemList
      items={s.data.items}
      onChange={(items) => patchSection(s.id, "projects", { items })}
      make={() => ({ name: "", description: "", tech: [], link: null })}
      title={(it) => it.name}
      addLabel="Add a project"
      noun="project"
      render={(it, set) => (
        <>
          <Field label="Name" value={it.name} onChange={(name) => set({ name })} />
          <Field label="What it is" multiline value={it.description} onChange={(description) => set({ description })} />
          <Field label="Link" type="url" placeholder="https://" value={it.link ?? ""} onChange={(v) => set({ link: v.trim() || null })} />
          <SplitField label="Tools" sep="," hint="Separate with commas." values={it.tech} onChange={(tech) => set({ tech })} />
          <PicturesField
            label="Pictures"
            firstIs="Cover"
            max={8}
            values={[it.imageUrl, ...(it.images ?? [])].filter((v): v is string => Boolean(v?.trim()))}
            onChange={([cover, ...images]) => set({ imageUrl: cover ?? null, images })}
          />
          {it.link?.trim() && !it.imageUrl ? <CoverFromLink key={it.link} link={it.link} onFound={(imageUrl) => set({ imageUrl })} /> : null}
        </>
      )}
    />
  )
}

export function EducationEditor({ s }: { s: PortfolioEducationSection }) {
  return (
    <ItemList
      items={s.data.items}
      onChange={(items) => patchSection(s.id, "education", { items })}
      make={() => ({ institution: "", degree: "", period: "", details: "" })}
      title={(it) => it.institution || it.degree}
      addLabel="Add a school"
      noun="entry"
      render={(it, set) => (
        <>
          <Field label="School" value={it.institution} onChange={(institution) => set({ institution })} />
          <Field label="Degree or course" value={it.degree} onChange={(degree) => set({ degree })} />
          <Field label="Years" value={it.period} placeholder="2018 to 2021" onChange={(period) => set({ period })} />
          <Field label="Details" multiline value={it.details} onChange={(details) => set({ details })} />
        </>
      )}
    />
  )
}

export function CertificationsEditor({ s }: { s: PortfolioCertificationsSection }) {
  return (
    <ItemList
      items={s.data.items}
      onChange={(items) => patchSection(s.id, "certifications", { items })}
      make={() => ({ name: "", issuer: "", year: "", number: "" })}
      title={(it) => it.name}
      addLabel="Add a certificate"
      noun="certificate"
      render={(it, set) => (
        <>
          <Field label="Name" value={it.name} onChange={(name) => set({ name })} />
          <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
            <Field label="Issuer" value={it.issuer} onChange={(issuer) => set({ issuer })} />
            <Field label="Year" value={it.year} onChange={(year) => set({ year })} />
          </div>
          <Field label="Registration or licence number (optional)" value={it.number ?? ""} onChange={(number) => set({ number })} />
        </>
      )}
    />
  )
}

export function HighlightsEditor({ s }: { s: PortfolioHighlightsSection }) {
  return (
    <>
      <p className="px-4 pt-4 text-sm text-[var(--site-ink-2)]">Use numbers that are in your resume. Each one needs what it measures.</p>
      <ItemList
        items={s.data.items}
        onChange={(items) => patchSection(s.id, "highlights", { items })}
        make={() => ({ value: "", label: "" })}
        title={(it) => [it.value, it.label].filter(Boolean).join(" ")}
        addLabel="Add a number"
        noun="number"
        render={(it, set) => (
          <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
            <Field label="Number" value={it.value} placeholder="40%" onChange={(value) => set({ value })} />
            <Field label="What it measures" value={it.label} placeholder="faster checkout" onChange={(label) => set({ label })} />
          </div>
        )}
      />
    </>
  )
}
