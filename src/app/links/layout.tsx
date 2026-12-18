import { linksFonts } from "@/features/links/fonts"
import { LinksFooter, LinksHeader } from "@/features/links/parts"

/** Links by Dossier's own marketing site: its own identity, header and footer, not Dossier's. Same domain, same account. */
export default function LinksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`lk ${linksFonts}`}>
      <LinksHeader />
      <main id="main">{children}</main>
      <LinksFooter />
    </div>
  )
}
