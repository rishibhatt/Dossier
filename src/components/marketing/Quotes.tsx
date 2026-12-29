import type { Quote } from "@/features/feedback/feedback"

/** Words from people who use Dossier, shown with their permission. Nothing at all until the first one is approved. */
export function Quotes({ quotes }: { quotes: Quote[] }) {
  if (!quotes.length) return null
  return (
    <section className="hm-sec site-wrap" aria-labelledby="quotes-t">
      <h2 id="quotes-t">In their own words</h2>
      <ul className="hm-quotes" data-one={quotes.length === 1 || undefined}>
        {quotes.map((q) => (
          <li key={q.id}>
            <figure>
              <blockquote>{q.words}</blockquote>
              <figcaption>
                <b>{q.name}</b>
                {q.role}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
