import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLayoutEffect, useRef } from "react"
import { layerCount, useContent } from "./content"
import { edit, editing, locked } from "./editing"
import { ContentButton, SectionTitle } from "./section"

/*
 * The pictures are all the same size and line up on the same roof. `step` is the numbered layer a
 * picture belongs to; the pipe boot goes on with the flashing but stands up through the shingles.
 */
const sheets = [
  { file: "deck", step: 1 },
  { file: "ice", step: 2 },
  { file: "felt", step: 3 },
  { file: "starter", step: 4 },
  { file: "drip", step: 5 },
  { file: "shingles", step: 6 },
  { file: "boot", step: 5 },
  { file: "vent", step: 7 },
  { file: "ridge", step: 8 },
]
const steps = Array.from({ length: layerCount }, (_, i) => i)

/* Percent of a picture's height: the gap between floating layers, how far the house sinks to make
   room for them, and the sliver of thickness each keeps once pressed flat. */
const GAP = 4.4
const SINK = 15
const THICK = 0.14
/** Seconds between one layer and the next. */
const BEAT = 0.48

/**
 * What is under the shingles. A bare house gets its new roof one layer at a time: each slides up
 * and floats above the last while its line in the list lights up, then all press down together.
 * Without motion the finished roof simply shows.
 */
export function RoofLayers() {
  const { t } = useContent()
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (editing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let live = true
    const ctx = gsap.context((self) => {
      const q = self.selector!
      const pictures: HTMLImageElement[] = q("img")
      const layers: HTMLElement[] = q("[data-sheet]")
      const lines: HTMLElement[] = q("[data-step]")
      gsap.set(layers, { opacity: 0 })
      gsap.set(lines, { opacity: 0.35 })

      const tl = gsap.timeline({ paused: true })
      steps.forEach((i) => {
        const at = 0.35 + i * BEAT
        const on = layers.filter((l) => Number(l.dataset.sheet) === i + 1)
        tl.fromTo(
          on,
          { yPercent: 20 - GAP * i, opacity: 0 },
          { yPercent: -GAP * (i + 1), duration: 0.7, ease: "power3.out" },
          at,
        )
          .to(on, { opacity: 1, duration: 0.25, ease: "none" }, at)
          .to(lines[i], { opacity: 1, duration: 0.35, ease: "power1.out" }, at + 0.15)
      })
      const shut = 0.35 + layerCount * BEAT + 0.75
      tl.to(q("[data-house]"), { yPercent: SINK, duration: shut - 0.6, ease: "sine.inOut" }, 0.2)
        .to(layers, { yPercent: 0, duration: 0.75, ease: "power3.inOut" }, shut)
        .to(q("[data-house]"), { yPercent: 0, duration: 0.75, ease: "power3.inOut" }, shut)

      ScrollTrigger.create({
        trigger: q("[data-stage]")[0],
        start: "center 80%",
        once: true,
        onEnter: () => {
          // start with every picture ready to show, but do not wait long for a slow one
          const ready = Promise.allSettled(pictures.map((p) => p.decode()))
          void Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
            if (live) tl.play()
          })
        },
      })
    }, root)
    return () => {
      live = false
      ctx.revert()
    }
  }, [])

  return (
    <section className="overflow-hidden bg-cream px-6 pb-14 pt-4 text-red-deep md:px-12 md:pb-20 md:pt-6">
      <div
        ref={root}
        className="grid gap-x-8 gap-y-8 xl:grid-cols-2 xl:grid-rows-[auto_1fr] xl:gap-x-14"
      >
        <div className="xl:col-start-2">
          <SectionTitle id="home.layers.title" on="cream" />
          <p
            data-reveal
            {...edit("home.layers.text")}
            className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed"
          >
            {t("home.layers.text")}
          </p>
        </div>
        <div
          data-stage
          {...locked("The roof pictures are not edited here.")}
          className="relative mx-auto aspect-[920/1120] w-full max-w-[640px] self-center xl:col-start-1 xl:row-span-2 xl:row-start-1"
        >
          <div data-house className="absolute inset-x-0 top-[11.6%] aspect-[920/860]">
            <img
              src="/images/roof/house.webp"
              alt="A brick house whose roof is rebuilt layer by layer, from the wood deck to the ridge caps"
              width={920}
              height={860}
              loading="lazy"
              className="absolute inset-0 h-full w-full"
            />
            {sheets.map((s) => (
              <img
                key={s.file}
                data-sheet={s.step}
                src={`/images/roof/${s.file}.webp`}
                alt=""
                width={920}
                height={860}
                loading="lazy"
                className="absolute left-0 h-full w-full will-change-transform"
                style={{ top: `${-THICK * s.step}%` }}
              />
            ))}
          </div>
        </div>
        <div className="xl:col-start-2">
          <ol className="grid gap-x-8 gap-y-6 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
            {steps.map((i) => (
              <li key={i} data-step className="flex gap-4">
                <span
                  aria-hidden
                  className="w-7 shrink-0 font-display text-[1.7rem] leading-none text-red"
                >
                  {i + 1}
                </span>
                <div>
                  <h3
                    {...edit(`home.layers.${i}.title`, "line")}
                    className="text-lg font-semibold leading-snug"
                  >
                    {t(`home.layers.${i}.title`)}
                  </h3>
                  <p
                    {...edit(`home.layers.${i}.text`)}
                    className="mt-1 whitespace-pre-line leading-normal"
                  >
                    {t(`home.layers.${i}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-10">
            <ContentButton id="home.layers.button" />
          </div>
        </div>
      </div>
    </section>
  )
}
