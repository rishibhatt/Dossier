"use client"

import { useActionState, useState } from "react"

import { type ActionState, sendNewsAction, sendNewsTestAction, sendTestEmailsAction } from "../../actions"

function Result({ state }: { state: ActionState }) {
  if (!state) return null
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--site-ok)]" : "text-[var(--site-danger)]"}`}>
      {state.message}
    </p>
  )
}

/** Test first, then send. Sending needs a second tap that names how many people get it. */
export function CampaignForms({ has, next }: { has: string; next: number }) {
  const [test, testAction, testing] = useActionState(sendNewsTestAction, null)
  const [sent, sendAction, sending] = useActionState(sendNewsAction, null)
  const [asking, setAsking] = useState(false)
  const people = `${next} ${next === 1 ? "person" : "people"}`

  return (
    <div className="grid gap-3">
      <form action={testAction}>
        <input type="hidden" name="has" value={has} />
        <button type="submit" disabled={testing} className="site-btn site-btn-sm site-btn-ghost w-full">
          <span className="site-btn-label">{testing ? "Sending" : "Send me this one as a test"}</span>
        </button>
      </form>
      <Result state={test} />
      {asking ? (
        <form action={sendAction} onSubmit={() => setAsking(false)} className="grid gap-3 rounded-xl bg-[var(--site-paper-deep)] p-4">
          <p className="text-sm">This emails {people} now. It cannot be undone.</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" autoFocus onClick={() => setAsking(false)} className="site-btn site-btn-sm site-btn-ghost">
              <span className="site-btn-label">Not yet</span>
            </button>
            <button type="submit" className="site-btn site-btn-sm site-btn-primary">
              <span className="site-btn-label">Email {people}</span>
            </button>
          </div>
        </form>
      ) : (
        <button type="button" disabled={!next || sending} onClick={() => setAsking(true)} className="site-btn site-btn-sm site-btn-primary w-full">
          <span className="site-btn-label">{sending ? "Sending" : next ? `Send to the next ${people}` : "Nobody left to send to today"}</span>
        </button>
      )}
      <Result state={sent} />
    </div>
  )
}

export function TestCopiesForm() {
  const [state, action, pending] = useActionState(sendTestEmailsAction, null)
  return (
    <form action={action} className="grid gap-3">
      <button type="submit" disabled={pending} className="site-btn site-btn-sm site-btn-ghost w-fit">
        <span className="site-btn-label">{pending ? "Sending" : "Send me every other email"}</span>
      </button>
      <Result state={state} />
    </form>
  )
}
