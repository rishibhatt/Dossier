import { z } from "zod"

/** Worst first; the saved rating is the position, from 1. */
export const RATINGS = ["Not for me", "It’s okay", "I like it", "I love it"] as const

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(RATINGS.length),
  words: z.string().trim().max(600).default(""),
  name: z.string().trim().max(80).default(""),
  role: z.string().trim().max(80).default(""),
  canShow: z.boolean().default(false),
})
export type Feedback = z.infer<typeof feedbackSchema>

/** Only words with a name and a clear yes can ever reach the home page. */
export const showable = (f: Feedback) => f.canShow && f.words !== "" && f.name !== ""

export type Quote = { id: string; words: string; name: string; role: string }
