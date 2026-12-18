import { cn } from "@/lib/utils"

/** Opening of an inner page: the title and its lead, with room around them. */
export function PageHead({
  title,
  lead,
  children,
  className,
}: {
  title: React.ReactNode
  lead?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("site-wrap pb-10 pt-12 sm:pb-16 sm:pt-20", className)}>
      <h1 className="site-h1 max-w-[18ch] lg:text-[clamp(3rem,5.4vw,5rem)]">{title}</h1>
      {lead ? <div className="site-lead mt-6">{lead}</div> : null}
      {children}
    </header>
  )
}
