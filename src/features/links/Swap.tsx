/** Text that swaps letter by letter when its link is hovered. Screen readers get the word once. */
export function Swap({ text }: { text: string }) {
  return (
    <>
      <span className="lk-swap" aria-hidden>
        {[...text].map((c, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </>
  )
}
