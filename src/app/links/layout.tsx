import { OfferBar } from "@/features/billing/OfferBar"
import { linksFonts } from "@/features/links/fonts"
import { ReadingNudge } from "@/features/links/Nudge"
import { LinksFooter, LinksHeader } from "@/features/links/parts"

/** Links by Dossier's own marketing site: its own identity, header and footer, not Dossier's. Same domain, same account. */
export default function LinksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={`lk ${linksFonts}`}>
      <div className="lk-offer">
        <OfferBar />
      </div>
      <LinksHeader />
      <main id="main">{children}</main>
      <LinksFooter />
      <ReadingNudge />
    </div>
  )
}
