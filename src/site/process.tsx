import gsap from "gsap"
import { useLayoutEffect, useRef } from "react"
import { stepCount, useContent } from "./content"
import { edit, editing } from "./editing"
import { ContentButton, SectionTitle } from "./section"

/** Seconds one side of a card takes to draw, and from one card's start to the next one's. */
const SIDE = 0.27
const NEXT = 0.62

const steps = Array.from({ length: stepCount }, (_, i) => i)

/**
 * How a job goes, in four cards. Each card's outline draws itself, its words come in, then an
 * arrow draws across to the next one. Side by side they play as one run; stacked, each card
 * plays as it is reached. Nothing starts until the whole card is on screen to be seen.
 */
export function Process() {
  const { t } = useContent()
  const list = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    if (editing) return
    const mm = gsap.matchMedia()
    const draw = (card: Element) => {
      const q = gsap.utils.selector(card)
      const tl = gsap.timeline()
      // two lines set off from the top left corner and meet at the bottom right one
      tl.from(q("[data-edge=top]"), { scaleX: 0, duration: SIDE, ease: "power1.in" }, 0)
        .from(q("[data-edge=left]"), { scaleY: 0, duration: SIDE, ease: "power1.in" }, 0)
        .from(q("[data-edge=right]"), { scaleY: 0, duration: SIDE, ease: "power1.out" }, SIDE)
        .from(q("[data-edge=bottom]"), { scaleX: 0, duration: SIDE, ease: "power1.out" }, SIDE)
        .from(
          q("[data-word]"),
          { opacity: 0, y: 14, duration: 0.35, stagger: 0.05, ease: "power2.out" },
          SIDE,
        )
      if (q("[data-shaft]").length)
        tl.from(
          q("[data-shaft]"),
          { scaleX: 0, duration: 0.2, ease: "power1.inOut" },
          NEXT - 0.24,
        ).from(
          q("[data-head]"),
          { opacity: 0, x: -8, duration: 0.14, ease: "power2.out" },
          NEXT - 0.08,
        )
      return tl
    }
    mm.add(
      {
        wide: "(min-width: 1280px) and (prefers-reduced-motion: no-preference)",
        stacked: "(max-width: 1279.98px) and (prefers-reduced-motion: no-preference)",
      },
      (m) => {
        const cards = Array.from(list.current!.children)
        if (m.conditions!.wide) {
          const run = gsap.timeline({
            scrollTrigger: { trigger: list.current, start: "center 78%", once: true },
          })
          cards.forEach((c, i) => run.add(draw(c), i * NEXT))
        } else
          cards.forEach((c) =>
            gsap
              .timeline({ scrollTrigger: { trigger: c, start: "center 80%", once: true } })
              .add(draw(c)),
          )
      },
    )
    return () => mm.revert()
  }, [])

  const edge = "absolute bg-cream"
  return (
    <section
      data-theme="dark"
      className="grain overflow-hidden bg-red px-6 py-14 text-cream md:px-12 md:py-20"
    >
      <div data-leave>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionTitle id="home.process.title" on="minor" />
            <p
              data-reveal
              {...edit("home.process.text")}
              className="mt-4 max-w-lg whitespace-pre-line text-lg opacity-80"
            >
              {t("home.process.text")}
            </p>
          </div>
          <div data-reveal>
            <ContentButton id="home.process.button" tone="cream" />
          </div>
        </div>
        <ol ref={list} className="mt-12 grid gap-y-20 xl:grid-cols-4 xl:gap-x-20 xl:gap-y-0">
          {steps.map((i) => (
            <li key={i} className="relative flex min-w-0 flex-col items-start p-6 md:p-7">
              <span
                aria-hidden
                data-edge="top"
                className={`${edge} inset-x-0 top-0 h-0.5 origin-left`}
              />
              <span
                aria-hidden
                data-edge="right"
                className={`${edge} inset-y-0 right-0 w-0.5 origin-top`}
              />
              <span
                aria-hidden
                data-edge="bottom"
                className={`${edge} inset-x-0 bottom-0 h-0.5 origin-left`}
              />
              <span
                aria-hidden
                data-edge="left"
                className={`${edge} inset-y-0 left-0 w-0.5 origin-top`}
              />
              <span data-word aria-hidden className="font-display text-[4.5rem] leading-[0.85]">
                {i + 1}
              </span>
              <h3
                data-word
                {...edit(`home.process.${i}.title`, "line")}
                className="mt-6 font-display text-[1.6rem] leading-tight"
              >
                {t(`home.process.${i}.title`)}
              </h3>
              <p
                data-word
                {...edit(`home.process.${i}.text`)}
                className="mb-7 mt-3 whitespace-pre-line leading-relaxed opacity-85"
              >
                {t(`home.process.${i}.text`)}
              </p>
              <div data-word className="mt-auto pl-1.5">
                <ContentButton
                  id={`home.process.${i}.button`}
                  tone={i === 0 ? "cream" : "ghost"}
                  size="sm"
                />
              </div>
              {i < steps.length - 1 && (
                // the gap to the next card: to the right when side by side, below when stacked
                <span
                  aria-hidden
                  className="absolute left-1/2 top-full grid h-20 w-20 -translate-x-1/2 rotate-90 place-items-center xl:left-full xl:top-1/2 xl:-translate-y-1/2 xl:translate-x-0 xl:rotate-0"
                >
                  <span className="relative block h-9 w-14">
                    <span
                      data-shaft
                      className="absolute left-0 right-3 top-1/2 -mt-[5px] h-2.5 origin-left bg-cream"
                    />
                    <svg
                      data-head
                      viewBox="0 0 22 36"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="10"
                      className="absolute inset-y-0 right-0 h-9"
                    >
                      <path d="M4 4 15 18 4 32" />
                    </svg>
                  </span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
