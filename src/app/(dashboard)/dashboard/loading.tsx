/** Same blocks as the loaded page, so nothing jumps. */
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading your dashboard">
      <div className="dossier-skeleton h-14 w-72 max-w-full rounded-2xl" />
      <div className="dossier-skeleton mt-8 h-[30rem] rounded-[2rem]" />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="dossier-skeleton h-56 rounded-[1.75rem]" />
        <div className="dossier-skeleton h-56 rounded-[1.75rem]" />
      </div>
    </div>
  )
}
