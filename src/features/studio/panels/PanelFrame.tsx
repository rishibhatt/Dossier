import { cn } from "@/lib/utils"

/** Common heading block for each studio tool panel. */
export function PanelFrame({ title, hint, children, className }: { title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("px-4 pb-[calc(2.5rem+var(--sheet-hidden,0px))] pt-4 sm:px-5", className)}>
      <h2 data-sheet-title tabIndex={-1} className="text-2xl font-semibold tracking-[-0.03em] outline-none max-md:sr-only" style={{ fontFamily: "var(--site-display)" }}>
        {title}
      </h2>
      {hint ? <p className="mt-1.5 text-[var(--site-ink-2)]">{hint}</p> : null}
      <div className="mt-5 space-y-8 max-md:mt-3">{children}</div>
    </div>
  )
}

/** A titled group inside a panel. */
export function PanelGroup({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex min-h-6 items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}
