"use client"

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react"

import { MotionIcon } from "@/components/marketing/MotionIcon"
import { track } from "@/lib/analytics/track"
import { firstName } from "@/lib/firstName"

import { RATINGS, showable, type Feedback } from "./feedback"
import { feedbackDue, markSeen } from "./turn"

const ASK = ["What put you off? Tell it straight.", "What is missing, or got in your way?", "What did it help you do?", "What did it help you do?"] as const
const never = () => () => {}

/** One drawn face for every answer. The mouth is a single curve that flips and widens, so it moves between moods. */
function Face({ mood, look, burst, wink }: { mood: number; look: number; burst: boolean; wink: boolean }) {
  return (
    <span className="fb-face" data-mood={mood} data-wink={wink || undefined} style={{ "--look": look } as React.CSSProperties} aria-hidden>
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <g className="fb-look">
          <g className="fb-eyes">
            <path className="fb-dot" d="M34 40v5" strokeWidth={8} />
            <path className="fb-dot fb-right" d="M62 40v5" strokeWidth={8} />
            <path className="fb-glad" d="M28 44q6-8 12 0" />
            <path className="fb-glad fb-right" d="M56 44q6-8 12 0" />
          </g>
          <path className="fb-mouth" d="M32 60q16 14 32 0" vectorEffect="non-scaling-stroke" />
          <path className="fb-grin" d="M31 58h34a17 17 0 0 1-34 0Z" fill="currentColor" />
        </g>
      </svg>
      {burst ? (
        <span className="fb-burst">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ rotate: `${i * 36}deg`, "--d": `${i % 2 ? 3.75 : 4.75}rem` } as React.CSSProperties} />
          ))}
        </span>
      ) : null}
    </span>
  )
}

const send = (f: Partial<Feedback>) =>
  fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).then((r) => r.ok, () => false)

/**
 * "How is Dossier working for you?", one tap and then an optional sentence. Shows its children (the usual nudges)
 * whenever it is not this question's turn, so the dashboard never asks two things at once.
 */
export function FeedbackCard({ ask, hasSite, name, role, children }: { ask: boolean; hasSite: boolean; name: string; role: string; children: ReactNode }) {
  const due = useSyncExternalStore(never, () => ask && feedbackDue(hasSite), () => false)
  const [rating, setRating] = useState(0)
  const [state, setState] = useState<"ask" | "sending" | "failed" | "sent" | "closed">("ask")
  const [canShow, setCanShow] = useState(false)
  const [shows, setShows] = useState(false)
  const [peek, setPeek] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const open = state !== "closed" && (due || rating > 0)
  const first = firstName(name)

  useEffect(() => {
    if (open) track("feedback_shown")
  }, [open])
  useEffect(() => {
    if (state === "sent") heading.current?.focus()
  }, [state])

  if (!open) return children
  const rate = (n: number) => {
    setRating(n)
    track("feedback_rated", { rating: n })
    // The tap alone is already an answer. If it does not save, sending the form tries again.
    void send({ rating: n })
  }
  const close = () => {
    markSeen("feedback")
    if (!rating) track("feedback_dismissed")
    setState("closed")
    setRating(0)
    setPeek(0)
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const f: Feedback = { rating, words: String(d.get("words")).trim(), name: String(d.get("name") ?? "").trim(), role: String(d.get("role") ?? "").trim(), canShow }
    setState("sending")
    if (!(await send(f))) return setState("failed")
    markSeen("feedback")
    track("feedback_sent", { rating, can_show: showable(f) })
    setShows(showable(f))
    setState("sent")
  }

  const sent = state === "sent"
  const mood = peek || rating
  return (
    <section className="fb-card" data-mood={rating} data-sent={sent || undefined} aria-labelledby="fb-h">
      {/* The answer's colour spreads from the face, over the colour of the answer before it. */}
      {rating ? <span key={rating} className="fb-flood" aria-hidden /> : null}
      <Face mood={mood} look={peek ? (peek - 2.5) / 1.5 : 0} burst={rating === RATINGS.length} wink={sent} />
      <div className="fb-main">
        <div key={sent ? "sent" : rating} className="fb-say">
          <h2 id="fb-h" ref={heading} tabIndex={-1}>
            {sent ? `Thank you${first ? `, ${first}` : ""}` : rating ? ASK[rating - 1] : `${first ? `${first}, how` : "How"} is Dossier working for you?`}
          </h2>
          <p>
            {sent
              ? shows
                ? "We read everything, and may put your words on the home page."
                : "We read every one of these."
              : rating
                ? "Your answer is in. A sentence helps us act on it."
                : "One tap is enough."}
          </p>
        </div>
        {sent ? null : (
          <>
            <div className="fb-rate" role="group" aria-label="Your answer" data-on={rating || undefined} style={{ "--at": rating - 1, "--col": (rating - 1) % 2, "--row": rating > 2 ? 1 : 0 } as React.CSSProperties} onPointerLeave={() => setPeek(0)}>
              {RATINGS.map((r, i) => (
                <button key={r} type="button" aria-pressed={rating === i + 1} disabled={state === "sending"} onClick={() => rate(i + 1)} onPointerEnter={() => setPeek(i + 1)} onFocus={() => setPeek(i + 1)} onBlur={() => setPeek(0)}>
                  {r}
                </button>
              ))}
            </div>
            {rating ? (
              <form onSubmit={submit}>
                <div>
                  <textarea name="words" rows={3} maxLength={600} required aria-labelledby="fb-h" placeholder="A sentence or two is plenty" />
                  <label className="fb-check">
                    <input type="checkbox" className="tick" checked={canShow} onChange={(e) => setCanShow(e.target.checked)} />
                    <span>You may show this on the Dossier home page, with my name.</span>
                  </label>
                  {canShow ? (
                    <div className="fb-who">
                      <label>
                        <span>Name</span>
                        <input name="name" defaultValue={name} maxLength={80} required autoComplete="name" />
                      </label>
                      <label>
                        <span>What you do</span>
                        <input name="role" defaultValue={role} maxLength={80} placeholder="Optional" autoComplete="organization-title" />
                      </label>
                    </div>
                  ) : null}
                  <div className="fb-end">
                    <button type="submit" className="dsh-new" disabled={state === "sending"} data-play={state === "sending" || undefined}>
                      <MotionIcon name="send" className="size-[1.125rem]" />
                      {state === "sending" ? "Sending…" : "Send"}
                    </button>
                    <button type="button" className="fb-later" onClick={close}>
                      Skip
                    </button>
                    <p role="status">{state === "failed" ? "That did not send. Try once more." : ""}</p>
                  </div>
                </div>
              </form>
            ) : (
              <button type="button" className="fb-later" onClick={close}>
                Not now
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
