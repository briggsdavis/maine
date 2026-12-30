import gsap from "gsap"
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react"
import { useContent } from "./content"
import { shingles } from "./data"
import { edit, editing, locked } from "./editing"
import { ContentButton, SectionTitle } from "./section"

/** What we roof with, beside a house whose roof takes on whichever shingle is chosen. */
export function Materials() {
  const { t } = useContent()
  return (
    <section className="overflow-hidden bg-cream px-6 py-14 text-red-deep md:px-12 md:py-16 xl:py-[min(4rem,4.5svh)]">
      <div className="grid items-center gap-12 xl:grid-cols-12 xl:gap-8">
        <div className="xl:col-span-5">
          <SectionTitle id="home.materials.title" on="cream" fit />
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
        <div className="xl:col-span-7 xl:pl-6">
          <RoofPicker />
        </div>
      </div>
    </section>
  )
}

const LAST = shingles.length - 1
const roofOf = (i: number) => `/images/house/roof-${shingles[i].slug}.webp`

/** Phones and tablets: a finger rather than a mouse, or no room for the row of cards. */
const TOUCH = "(max-width: 639.98px), (pointer: coarse)"
const isTouch = () => typeof window !== "undefined" && window.matchMedia(TOUCH).matches

/** Where the roof sits in the photo, as a share of its width and height. */
const roofBox = { left: "8.0357%", top: "21.9577%", width: "82.7381%", height: "40.2116%" }

/**
 * A tired roof, and ten shingles to fix it with. The cards are dealt large where the photo will
 * be, then slide down out of its way. Everything is sized from the window's height too, so the
 * photo and the cards are always on screen together. Then black goes on by itself, and from there
 * every choice fades in over the last. Touch screens get plain buttons, so a tap works on any phone.
 */
function RoofPicker() {
  const { t } = useContent()
  const root = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<number | null>(null)
  // the roof before this one, which stays under it while it fades in
  const [last, setLast] = useState<number | null>(null)
  const [touch, setTouch] = useState(isTouch)
  // once someone has chosen, the opening no longer chooses for them
  const chosen = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia(TOUCH)
    const check = () => setTouch(mq.matches)
    mq.addEventListener("change", check)
    return () => mq.removeEventListener("change", check)
  }, [])

  useLayoutEffect(() => {
    if (editing) return
    // the first color goes on by itself, unless one has been chosen meanwhile
    const start = () => {
      if (chosen.current) return
      setLast(null)
      setPicked(0)
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return start()
    const ctx = gsap.context((self) => {
      const q = self.selector!
      if (touch) {
        gsap
          .timeline({
            scrollTrigger: { trigger: q("[data-ranch]")[0], start: "center 80%", once: true },
          })
          .from(q("[data-swatch]"), {
            opacity: 0,
            y: -28,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.06,
          })
          .call(start, undefined, "+=0.35")
        return
      }
      const fan = q("[data-fan]")[0] as HTMLElement
      const photo = q("[data-ranch]")[0] as HTMLElement
      const tl = gsap.timeline({
        scrollTrigger: { trigger: photo, start: "center 80%", once: true },
      })
      const up = () => -(photo.offsetHeight / 2 + fan.offsetHeight * 0.25)
      tl.set(fan, { y: up, scale: 1.08 })
        .from("[data-deal]", {
          // from off the table's corner, spinning flat as each one lands
          x: () => window.innerWidth * 0.4,
          y: -420,
          rotate: 55,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
        })
        .to(fan, { y: 0, scale: 1, duration: 0.95, ease: "power3.inOut" }, "+=0.15")
        .from(photo, { opacity: 0, y: -28, duration: 0.8, ease: "power2.out" }, "<0.3")
        .from("[data-choose]", { opacity: 0, y: 14, duration: 0.5, ease: "power2.out" }, "<0.25")
        // off, so it no longer counts as a moved layer
        .set(fan, { clearProps: "transform" })
        // a moment with the old roof, then the first color
        .call(start, undefined, "+=0.55")
    }, root)
    return () => ctx.revert()
  }, [touch])

  useEffect(() => {
    // the other roofs are fetched once the section is close, so a choice answers at once
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        near.disconnect()
        shingles.forEach((_, i) => {
          new Image().src = roofOf(i)
        })
      },
      { rootMargin: "600px" },
    )
    near.observe(root.current!)
    return () => {
      near.disconnect()
    }
  }, [])

  const show = (i: number) => {
    if (i === picked) return
    setLast(picked)
    setPicked(i)
  }
  const pick = (i: number) => {
    chosen.current = true
    show(i)
  }

  return (
    <div
      ref={root}
      className="mx-auto w-full max-w-[max(300px,min(780px,calc((100svh-250px)*1.1)))]"
    >
      <h3
        data-choose
        {...edit("home.materials.choose", "line")}
        className="font-display text-[1.7rem] uppercase leading-none text-red md:text-[2rem]"
      >
        {t("home.materials.choose")}
      </h3>
      <div
        data-ranch
        {...locked("The house photo is not edited here.")}
        className="relative mt-4 aspect-video w-full overflow-hidden"
      >
        <img
          src="/images/house/ranch.webp"
          alt={
            picked === null
              ? "A brick ranch house in Pittsburgh with an old, worn out roof"
              : `A brick ranch house in Pittsburgh with a new ${shingles[picked].name.toLowerCase()} shingle roof`
          }
          width={1344}
          height={756}
          loading="lazy"
          className="absolute inset-0 h-full w-full"
        />
        {shingles.map((s, i) => (
          <img
            key={s.slug}
            src={roofOf(i)}
            alt=""
            className={`absolute ${picked === i ? "z-[1] animate-[roof-in_0.9s_ease-in-out]" : last === i ? "" : "opacity-0"}`}
            style={roofBox}
          />
        ))}
      </div>
      {touch ? <Swatches picked={picked} onPick={pick} /> : <Deck picked={picked} onPick={pick} />}
    </div>
  )
}

/** The colors as ordinary buttons, two rows of five, for touch screens. */
function Swatches({ picked, onPick }: { picked: number | null; onPick: (i: number) => void }) {
  return (
    <ul
      {...locked("The shingle colors are not edited here.")}
      className="mt-4 grid grid-cols-5 gap-x-2 gap-y-3"
    >
      {shingles.map((s, i) => (
        <li key={s.slug} data-swatch>
          <button
            type="button"
            data-cuelume-tap=""
            aria-label={`${s.name} roof`}
            aria-pressed={picked === i}
            onClick={() => onPick(i)}
            className="block w-full touch-manipulation text-center"
          >
            <img
              src={`/images/shingles/${s.slug}.webp`}
              alt=""
              width={520}
              height={695}
              loading="lazy"
              draggable={false}
              className={`pointer-events-none block aspect-square w-full object-cover outline-3 outline-offset-2 ${
                picked === i ? "outline-red-bright" : "outline-transparent"
              }`}
            />
            <span
              className={`mt-2 block text-xs leading-tight ${picked === i ? "font-semibold" : ""}`}
            >
              {s.name}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Unhurried at both ends, so cards glide out of the row and settle back into it. */
const glide = "duration-[480ms] ease-[cubic-bezier(0.35,0,0.15,1)]"

/**
 * The cards lie in a fanned out row. Pointing at one (or tapping it, or tabbing to it) lifts it
 * clear of the others and shows its color's name, and a click puts it on the roof. The chosen card
 * stays up. Which card is meant goes by the pointer's place along the row, so a lifted card never
 * blocks its neighbors.
 */
function Deck({ picked, onPick }: { picked: number | null; onPick: (i: number) => void }) {
  const deck = useRef<HTMLUListElement>(null)
  const [over, setOver] = useState<number | null>(null)
  const wait = useRef(0)
  const up = over ?? picked
  useEffect(() => () => window.clearTimeout(wait.current), [])

  // a mouse sweeping across lifts only the card it settles on
  const lift = (i: number | null, after = 0) => {
    window.clearTimeout(wait.current)
    wait.current = window.setTimeout(() => setOver(i), after)
  }
  const cardAt = (x: number) => {
    const r = deck.current!.getBoundingClientRect()
    // every card shows a strip this wide, except the last, which shows whole
    const strip = (r.width - (deck.current!.firstElementChild as HTMLElement).offsetWidth) / LAST
    return Math.max(0, Math.min(LAST, Math.floor((x - r.left) / strip)))
  }
  const point = (e: PointerEvent) => lift(cardAt(e.clientX), e.pointerType === "mouse" ? 36 : 0)

  return (
    <ul
      ref={deck}
      data-fan
      data-cuelume-tap=""
      {...locked("The shingle colors are not edited here.")}
      onPointerMove={point}
      onPointerDown={point}
      onPointerLeave={(e) => e.pointerType === "mouse" && lift(null, 36)}
      onClick={(e) => onPick(cardAt(e.clientX))}
      className="relative mt-3 aspect-[1/0.36] w-full cursor-pointer touch-pan-y sm:aspect-[1/0.285]"
    >
      {shingles.map((s, i) => {
        // -1 at the left end of the row, 1 at the right
        const side = (i / LAST) * 2 - 1
        const lifted = up === i
        const shove = up === null || lifted ? 0 : Math.sign(i - up) * 9
        const transform = lifted
          ? "translate(0%, -8%) rotate(0deg) scale(1.08)"
          : `translate(${shove}%, ${side * side * 7}%) rotate(${side * 7}deg) scale(1)`
        const place =
          "pointer-events-none absolute top-[9%] w-(--card) [--card:22%] sm:[--card:17.5%]"
        const left = `calc(${(side + 1) / 2} * (100% - var(--card)))`
        const photo = (
          <img
            src={`/images/shingles/${s.slug}.webp`}
            alt=""
            width={520}
            height={695}
            loading="lazy"
            draggable={false}
            className="block h-auto w-full select-none drop-shadow-[-2px_4px_4px_rgba(40,14,6,0.4)]"
          />
        )
        return (
          <Fragment key={s.slug}>
            <li className={place} style={{ left, zIndex: i }}>
              <div data-deal>
                <button
                  type="button"
                  aria-label={`${s.name} roof`}
                  aria-pressed={picked === i}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && lift(i)}
                  onBlur={() => lift(null)}
                  onClick={(e) => {
                    // from the keyboard; a pointer's click lands on the row itself
                    e.stopPropagation()
                    onPick(i)
                  }}
                  className={`block w-full outline-none transition-transform will-change-transform ${glide}`}
                  style={{ transform }}
                >
                  {photo}
                </button>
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
                <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 -skew-x-[10deg] whitespace-nowrap bg-dirt px-2.5 py-1 text-cream">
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
