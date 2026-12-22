/** Shown at once on every console click, so the page never looks stuck while the numbers load. */
export default function ConsoleLoading() {
  return (
    <div role="status" aria-label="Loading" className="grid animate-pulse gap-6 motion-reduce:animate-none">
      <span className="h-8 w-40 rounded-lg bg-[var(--site-paper-deep)]" />
      <span className="h-28 rounded-[var(--site-radius)] bg-[var(--site-paper-deep)]" />
      <span className="h-80 rounded-[var(--site-radius)] bg-[var(--site-paper-deep)]" />
    </div>
  )
}
