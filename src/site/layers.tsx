import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLayoutEffect, useRef, useState } from "react"
import { layerCount, useContent } from "./content"
import { edit, editing, locked } from "./editing"
import { GAP, roofStack, SINK, THICK } from "./roof-stack"
import { ContentButton, SectionTitle } from "./section"
import { Button } from "./shell"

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

/** Seconds between one layer and the next. */
const BEAT = 0.48

/**
 * What is under the shingles. A bare house gets its new roof one layer at a time: each slides up
 * and floats above the last while its line in the list lights up, then all press down together.
 * After that, pointing at the house lifts the layers apart, and widest over the level under the
 * pointer. Pointing at a line in the list takes the roof back to that layer; on leaving, the rest
 * is built from there and pressed flat. Without motion the finished roof simply shows. On phones
 * numbered buttons under the house take the list's place, so the roof is in view as it changes.
 */
export function RoofLayers() {
  const { t } = useContent()
  const root = useRef<HTMLDivElement>(null)
  /** The layer the roof is built up to, once someone has picked one. */
  const [stage, setStage] = useState<number | null>(null)
  const build = useRef<(step: number) => void>(() => {})

  useLayoutEffect(() => {
    if (editing) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const sheets = root.current!.querySelectorAll<HTMLElement>("[data-sheet]")
      build.current = (step) => {
        setStage(step)
        sheets.forEach((s) => (s.style.opacity = Number(s.dataset.sheet) > step ? "0" : "1"))
      }
      return
    }
    let live = true
    const ctx = gsap.context((self) => {
      const q = self.selector!
      const pictures: HTMLImageElement[] = q("img")
      const layers: HTMLElement[] = q("[data-sheet]")
      const lines: HTMLElement[] = q("[data-step]")
      gsap.set(layers, { opacity: 0 })
      gsap.set(lines, { opacity: 0.35 })

      const tl = gsap.timeline({ paused: true })
      tl.from(q("[data-more]"), { opacity: 0, y: 16, duration: 0.6, ease: "power2.out" }, 0.2)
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

      const stage: HTMLElement = q("[data-stage]")[0]
      const list: HTMLElement = q("[data-list]")[0]
      const stack = roofStack({ stage, house: q("[data-house]")[0], layers, count: layerCount })
      const light = (step: number | null) => {
        setStage(step)
        lines.forEach((l, i) => l.toggleAttribute("data-on", i + 1 === step))
      }
      let ready = false
      let settled = 0
      let x = 0
      let y = 0

      const close = () => {
        window.clearTimeout(settled)
        light(null)
        if (ready) stack.go({ built: layerCount, open: false })
      }
      const buildTo = (step: number) => {
        window.clearTimeout(settled)
        light(step)
        if (ready) stack.go({ built: step, open: true })
      }
      // a tap doesn't wait for the first showing to end
      const skipShowing = () => {
        if (ready) return
        tl.progress(1, true).pause()
        ready = true
      }
      build.current = (step) => {
        skipShowing()
        buildTo(step)
      }
      const atLevel = () => {
        const { open, built } = stack.pose()
        if (!ready || !open || built < layerCount) return
        const level = stack.levelAt(x, y)
        light(level)
        stack.go({ level })
      }
      const open = () => {
        if (!ready) return
        light(null)
        stack.go({ built: layerCount, open: true })
        // the layers pass under the pointer as they part, so its level counts once they have
        window.clearTimeout(settled)
        settled = window.setTimeout(() => {
          settled = 0
          atLevel()
        }, 420)
      }
      tl.eventCallback("onComplete", () => {
        ready = true
        // a line pointed at while the roof was still being shown
        const line = lines.findIndex((l) => l.matches(":hover"))
        if (line >= 0) buildTo(line + 1)
      })

      const listen = new AbortController()
      const { signal } = listen
      const mouse = (
        el: HTMLElement,
        type: "pointerenter" | "pointerleave" | "pointermove",
        run: () => void,
      ) =>
        el.addEventListener(
          type,
          (e) => {
            if (e.pointerType !== "mouse") return
            x = e.clientX
            y = e.clientY
            run()
          },
          { signal },
        )
      mouse(stage, "pointerenter", open)
      mouse(stage, "pointermove", () => {
        if (!stack.pose().open) open()
        else if (!settled) atLevel()
      })
      mouse(stage, "pointerleave", close)
      // the lines touch each other, so the roof only closes on leaving the whole list
      mouse(list, "pointerleave", close)
      lines.forEach((l, i) => mouse(l, "pointerenter", () => buildTo(i + 1)))
      // fingers tap instead: again on the same thing, or beside the roof, closes it
      const tap = (el: HTMLElement, run: (e: PointerEvent) => void) =>
        el.addEventListener(
          "click",
          (e) => (e as PointerEvent).pointerType !== "mouse" && run(e as PointerEvent),
          { signal },
        )
      tap(stage, (e) => {
        skipShowing()
        const now = stack.pose()
        if (!now.open || now.built < layerCount) return open()
        const level = stack.levelAt(e.clientX, e.clientY)
        if (level === null || level === now.level) return close()
        light(level)
        stack.go({ level })
      })
      lines.forEach((l, i) =>
        tap(l, () => {
          if (stack.pose().open && l.hasAttribute("data-on")) close()
          else build.current(i + 1)
        }),
      )

      ScrollTrigger.create({
        trigger: stage,
        start: "center 80%",
        once: true,
        onEnter: () => {
          // start with every picture ready to show, but do not wait long for a slow one
          const loaded = Promise.allSettled(pictures.map((p) => p.decode()))
          void Promise.race([loaded, new Promise((r) => setTimeout(r, 2500))]).then(() => {
            if (live && !ready) tl.play()
          })
        },
      })
      return () => {
        listen.abort()
        window.clearTimeout(settled)
        stack.stop()
      }
    }, root)
    return () => {
      live = false
      ctx.revert()
    }
  }, [])

  return (
    <section className="overflow-hidden bg-cream px-6 pb-14 pt-4 text-red-deep md:px-12 md:pb-20 md:pt-6 xl:pb-[min(3.5rem,5svh)]">
      <div
        ref={root}
        className="grid gap-x-8 gap-y-8 xl:grid-cols-2 xl:grid-rows-[auto_1fr] xl:gap-x-14"
      >
        <div className="xl:col-start-2">
          <SectionTitle id="home.layers.title" on="cream" fit />
          <p
            data-reveal
            {...edit("home.layers.text")}
            className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed"
          >
            {t("home.layers.text")}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[max(280px,min(620px,calc((100svh-250px)*0.9)))] self-center xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <div
            data-stage
            {...locked("The roof pictures are not edited here.")}
            className="relative aspect-[920/1020] w-full"
          >
            <div data-house className="absolute inset-x-0 top-[12.7%] aspect-[920/860]">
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
          {!editing && (
            <div className="mt-4 md:hidden">
              <ol className="grid grid-cols-4 gap-2.5 px-1.5">
                {steps.map((i) => {
                  const done = stage !== null && i + 1 <= stage
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        data-cuelume-tap=""
                        aria-label={`Build up to layer ${i + 1}, ${t(`home.layers.${i}.title`)}`}
                        aria-pressed={stage === i + 1}
                        onClick={() => build.current(i + 1)}
                        className={`grid h-11 w-full touch-manipulation -skew-x-[10deg] place-items-center border-2 border-red ${
                          done ? "bg-red text-cream" : "text-red"
                        }`}
                      >
                        <span className="skew-x-[10deg] font-display text-[1.4rem] leading-none">
                          {i + 1}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
              <div aria-live="polite" className="mt-5 min-h-[5.5rem]">
                <h3 className="text-lg font-semibold leading-snug">
                  {stage ? t(`home.layers.${stage - 1}.title`) : "Build the roof yourself"}
                </h3>
                <p className="mt-1 leading-normal">
                  {stage
                    ? t(`home.layers.${stage - 1}.text`)
                    : "Tap a number to build the roof up to that layer."}
                </p>
              </div>
              <Button
                arrow={false}
                className="mb-8 w-full"
                onClick={() => build.current(stage && stage < layerCount ? stage + 1 : 1)}
              >
                {stage && stage < layerCount ? "Add the next layer" : "Start from the wood"}
              </Button>
            </div>
          )}
          <div data-more className="mt-1 flex justify-center">
            <ContentButton id="home.layers.button" />
          </div>
        </div>
        {/* phones have the buttons under the house instead */}
        <div className={`xl:col-start-2 ${editing ? "" : "max-md:hidden"}`}>
          <ol
            data-list
            className="-my-3 grid [--gap:1.5rem] sm:-mx-4 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4 xl:[--gap:min(2rem,2.6svh)] xl:-my-[calc(var(--gap)/2)]"
          >
            {steps.map((i) => (
              <li key={i} data-step className="group flex gap-4 py-[calc(var(--gap)/2)] sm:px-4">
                <span
                  aria-hidden
                  className="grid h-10 w-9 shrink-0 -skew-x-[10deg] place-items-center border-2 border-red text-red transition-colors duration-300 group-data-on:bg-red group-data-on:text-cream"
                >
                  <span className="skew-x-[10deg] font-display text-[1.4rem] leading-none">
                    {i + 1}
                  </span>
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
        </div>
      </div>
    </section>
  )
}
