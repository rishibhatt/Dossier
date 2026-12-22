"use client"

import gsap from "gsap"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(SplitText, ScrambleTextPlugin)

type Effect = (el: HTMLElement) => gsap.core.Animation

/** Splits, plays, and puts the plain heading back when done. SplitText keeps the whole text readable for screen readers. */
const letters =
  (from: gsap.TweenVars, split: { type?: string; mask?: "lines" | "words" | "chars" } = {}): Effect =>
  (el) => {
    const s = SplitText.create(el, { type: "words,chars", ...split })
    const parts = split.type === "words" ? s.words : s.chars
    return gsap.from(parts, { duration: 0.8, ease: "expo.out", stagger: { amount: Math.min(0.45, parts.length * 0.03) }, ...from, onComplete: () => void s.revert() })
  }

const scramble =
  (chars: string): Effect =>
  (el) => {
    const text = el.textContent ?? ""
    // the final width is held, so nothing around the heading moves while it changes
    el.style.minHeight = `${el.offsetHeight}px`
    el.setAttribute("aria-label", text)
    return gsap.to(el, {
      duration: 0.5 + text.length * 0.03,
      scrambleText: { text, chars, speed: 0.6 },
      ease: "none",
      onComplete: () => {
        el.style.minHeight = ""
        el.removeAttribute("aria-label")
      },
    })
  }

/** How each look sets its section titles. Looks without an entry keep the shared reveal. */
export const TITLES: Record<string, Effect | undefined> = {
  driftglass: letters({ autoAlpha: 0, filter: "blur(8px)", y: 6, ease: "power2.out" }),
  "paper-trail": scramble("0123456789.,"),
  "big-noise": letters({ scale: 2.6, autoAlpha: 0, duration: 0.35, ease: "power4.in" }),
  "slow-sunday": letters({ yPercent: 110, duration: 1.1 }, { mask: "words" }),
  "silver-hour": letters({ autoAlpha: 0, filter: "blur(14px)", duration: 1.4, ease: "power1.out" }),
  "true-north": scramble("+-/|_"),
  "soft-signal": letters({ autoAlpha: 0, y: 18, stagger: 0.07 }, { type: "words" }),
  "zero-g": letters({ rotateX: -95, transformPerspective: 500, transformOrigin: "50% 100%", autoAlpha: 0, ease: "back.out(1.6)" }),
  "night-shift": scramble("upperAndLowerCase"),
  "sugar-rush": letters({ yPercent: 70, scale: 0.3, autoAlpha: 0, ease: "back.out(2.4)" }),
  freefall: letters({ yPercent: -120, autoAlpha: 0, ease: "bounce.out", duration: 0.9 }),
  "red-thread": letters({ xPercent: -60, autoAlpha: 0, skewX: 24 }),
  "pixel-dust": scramble("░▒▓█"),
  "lava-lounge": letters({ scaleY: 2.4, yPercent: 60, autoAlpha: 0, transformOrigin: "50% 100%", ease: "elastic.out(1,.6)", duration: 1.2 }),
  "side-b": letters({ rotate: -50, yPercent: 60, autoAlpha: 0, transformOrigin: "0% 100%", ease: "back.out(1.7)" }),
  "box-set": letters({ xPercent: 40, autoAlpha: 0, duration: 0.6 }),
  "small-talk": letters({ autoAlpha: 0, filter: "blur(6px)", y: 5, ease: "power2.out", duration: 0.5 }),
  "loose-ends": letters({ yPercent: -70, rotate: 18, autoAlpha: 0, ease: "back.out(2)" }),
  "last-call": scramble("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
}
