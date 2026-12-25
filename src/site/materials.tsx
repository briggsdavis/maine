import gsap from "gsap"
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react"
import { useContent } from "./content"
import { shingles } from "./data"
import { edit, editing, locked } from "./editing"
import { ContentButton, SectionTitle } from "./section"

/** What we roof with, beside ten shingle colors laid out like a hand of cards. */
export function Materials() {
  const { t } = useContent()
  return (
    <section className="overflow-hidden bg-cream px-6 py-14 text-red-deep md:px-12 md:py-20">
      <div className="grid items-center gap-12 xl:grid-cols-12 xl:gap-8">
        <div className="xl:col-span-5">
          <SectionTitle id="home.materials.title" on="cream" />
          <p
            data-reveal
            {...edit("home.materials.text")}
            className="mt-6 max-w-xl whitespace-pre-line text-lg leading-relaxed"
          >
            {t("home.materials.text")}
          </p>
          <div data-reveal className="mt-8 flex flex-wrap items-center gap-8">
            <img
              {...locked("The Owens Corning logo is not edited here.")}
              src="/brand/logos/owens-corning.svg"
              alt="Owens Corning"
              width={655}
              height={658}
              className="h-24 w-24 md:h-28 md:w-28"
            />
            <ContentButton id="home.materials.button" />
          </div>
        </div>
        <div className="xl:col-span-7 xl:pl-8">
          <Deck />
        </div>
      </div>
    </section>
  )
}

const LAST = shingles.length - 1

/** Unhurried at both ends, so cards glide out of the row and settle back into it. */
const glide = "duration-[480ms] ease-[cubic-bezier(0.35,0,0.15,1)]"

/**
 * The cards are dealt one at a time onto a fanned out row. Pointing at one (or tapping it, or
 * tabbing to it) lifts it clear of the others and shows its color's name. Which card is meant
 * goes by the pointer's place along the row, so a lifted card never blocks its neighbors.
 */
function Deck() {
  const deck = useRef<HTMLUListElement>(null)
  const [up, setUp] = useState<number | null>(null)
  const wait = useRef(0)

  useLayoutEffect(() => {
    if (editing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = gsap.context(() => {
      gsap.from("[data-deal]", {
        // from off the table's corner, spinning flat as each one lands
        x: () => window.innerWidth * 0.4,
        y: -420,
        rotate: 55,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        stagger: 0.11,
        scrollTrigger: { trigger: deck.current, start: "top 72%", once: true },
      })
    }, deck)
    return () => ctx.revert()
  }, [])
  useEffect(() => () => window.clearTimeout(wait.current), [])

  // a mouse sweeping across lifts only the card it settles on
  const lift = (i: number | null, after = 0) => {
    window.clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setUp(i), after)
  }
  const point = (e: PointerEvent) => {
    const r = deck.current!.getBoundingClientRect()
    // every card shows a strip this wide, except the last, which shows whole
    const strip = (r.width - (deck.current!.firstElementChild as HTMLElement).offsetWidth) / LAST
    const i = Math.max(0, Math.min(LAST, Math.floor((e.clientX - r.left) / strip)))
    lift(i, e.pointerType === "mouse" ? 36 : 0)
  }

  return (
    <ul
      ref={deck}
      {...locked("The shingle colors are not edited here.")}
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={(e) => e.pointerType === "mouse" && lift(null, 36)}
      className="relative mx-auto aspect-[4/3] w-full max-w-[820px] touch-pan-y sm:aspect-[16/9]"
    >
      {shingles.map((s, i) => {
        // -1 at the left end of the row, 1 at the right
        const side = (i / LAST) * 2 - 1
        const lifted = up === i
        const shove = up === null || lifted ? 0 : Math.sign(i - up) * 9
        const transform = lifted
          ? "translate(0%, -9%) rotate(0deg) scale(1.08)"
          : `translate(${shove}%, ${side * side * 9}%) rotate(${side * 9}deg) scale(1)`
        const place =
          "pointer-events-none absolute top-[14%] w-(--card) [--card:38%] sm:[--card:31%]"
        const left = `calc(${(side + 1) / 2} * (100% - var(--card)))`
        const photo = (
          <img
            src={`/images/shingles/${s.slug}.webp`}
            alt=""
            width={520}
            height={695}
            loading="lazy"
            draggable={false}
            className="block h-auto w-full select-none drop-shadow-[-3px_5px_6px_rgba(40,14,6,0.4)]"
          />
        )
        return (
          <Fragment key={s.slug}>
            <li className={place} style={{ left, zIndex: i }}>
              <div data-deal>
                <div
                  tabIndex={0}
                  aria-label={s.name}
                  role="img"
                  onFocus={() => lift(i)}
                  onBlur={() => lift(null)}
                  className={`outline-none transition-transform will-change-transform ${glide}`}
                  style={{ transform }}
                >
                  {photo}
                </div>
              </div>
            </li>
            {/* its twin above the whole row moves with it and fades in, so the card melts to the
                front instead of jumping there */}
            <li aria-hidden className={place} style={{ left, zIndex: lifted ? 40 : 20 }}>
              <div
                className={`transition-[transform,opacity] ${glide} ${lifted ? "opacity-100" : "opacity-0"}`}
                style={{ transform }}
              >
                {photo}
                <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 -skew-x-[10deg] whitespace-nowrap bg-dirt px-3 py-1.5 text-cream">
                  <span className="inline-block skew-x-[10deg] text-xs font-semibold sm:text-sm">
                    {s.name}
                  </span>
                </span>
              </div>
            </li>
          </Fragment>
        )
      })}
    </ul>
  )
}
