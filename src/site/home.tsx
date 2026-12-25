import gsap from "gsap"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { faqs, metrics, pastWork, services } from "./data"
import { Figure, Lines, useContent } from "./content"
import { edit, editing, locked } from "./editing"
import { FaqList } from "./faq"
import { InspectionCard } from "./forms"
import { Places } from "./places"
import { drawings, Plan } from "./plans"
import { ServicePhoto } from "./before-after"
import { MorphLink, Rise, serviceImageBox, TLink, useEntrance, usePageMotion } from "./motion"
import { RoofLayers } from "./layers"
import { Materials } from "./materials"
import { Process } from "./process"
import { ContentButton, SectionTitle } from "./section"
import { Arrow, InfoGrid } from "./shell"
import { AreaFinder } from "./area"
import { Testimonials } from "./testimonials"

export function Home() {
  const root = usePageMotion()
  return (
    <div ref={root}>
      <Hero />
      {/* the next section slides over this one: see data-leave */}
      <div className="overflow-hidden bg-cream">
        <div data-leave>
          <Metrics />
          <WhatWeDo />
        </div>
      </div>
      <Process />
      <div data-band>
        <ServiceStrip />
      </div>
      <ServiceArea />
      <div className="overflow-hidden bg-cream">
        <div data-leave>
          <Materials />
          <RoofLayers />
        </div>
      </div>
      <PastWork />
      <Testimonials />
      <FaqSection />
    </div>
  )
}

/* Section content drifts against the scroll inside its band, giving depth between sections. */
function Drift({ children, speed = 0.14 }: { children: ReactNode; speed?: number }) {
  return <div data-parallax={speed}>{children}</div>
}

/** Plays its entrance once the photo is ready: see useEntrance. */
function Hero() {
  const { t } = useContent()
  const root = useEntrance()
  return (
    <section
      ref={root}
      data-theme="dark"
      data-entrance
      className="relative min-h-[100svh] overflow-hidden bg-dirt text-cream"
    >
      <div data-leave className="relative">
        <div
          className="absolute inset-0 overflow-hidden"
          data-exit
          {...edit("home.hero.image", "image")}
        >
          <div data-photo className="absolute inset-0">
            <img
              data-parallax="0.75"
              src={t("home.hero.image")}
              alt=""
              className="absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/30" />
          </div>
        </div>
        <div
          data-parallax="0.2"
          className="relative mx-auto flex min-h-[100svh] flex-col justify-end gap-12 px-6 pb-28 pt-32 md:px-12 lg:flex-row lg:pt-24 lg:items-end lg:justify-between"
        >
          <div className="max-w-4xl">
            <h1
              {...edit("home.hero.title")}
              className="font-display text-[11vw] leading-[0.95] tracking-tight md:text-[4.3vw]"
            >
              <Lines id="home.hero.title" />
            </h1>
            <p
              data-enter
              {...edit("home.hero.text")}
              className="mt-8 max-w-md whitespace-pre-line text-lg"
            >
              {t("home.hero.text")}
            </p>
            <div className="mt-8 flex flex-wrap gap-6">
              <div data-enter>
                <ContentButton id="home.hero.button1" tone="cream" />
              </div>
              <div data-enter>
                <ContentButton id="home.hero.button2" tone="ghost" />
              </div>
            </div>
          </div>
          <div data-enter className="w-full max-w-[582px]">
            <InspectionCard />
          </div>
        </div>
      </div>
    </section>
  )
}

function Metrics() {
  const { t } = useContent()
  return (
    <section className="bg-cream px-6 pb-14 pt-7 md:px-12 md:pb-20 md:pt-10">
      {/* one line on wide screens; phones wrap it to fit */}
      <h2
        {...edit("home.metrics.title")}
        className="text-balance font-display text-[min(1.7rem,6.6vw)] leading-[1.08] md:whitespace-nowrap md:text-[min(2.625rem,4vw)]"
      >
        <Lines id="home.metrics.title" />
      </h2>
      <InfoGrid
        cols={3}
        className="mt-7 md:mt-10"
        valueClassName="mt-4 font-display text-[min(3rem,10.4vw)] md:text-6xl"
        items={metrics.map((_, i) => ({
          id: `home.metrics.${i}`,
          label: t(`home.metrics.${i}.label`),
          // the odd one out fills the second row on phones
          wide: i === metrics.length - 1 && metrics.length % 2 === 1,
          value: <Figure id={`home.metrics.${i}.value`} />,
        }))}
      />
    </section>
  )
}

/** Plain words on who we are and what we do, for visitors, search engines and AI assistants. */
function WhatWeDo() {
  const { t } = useContent()
  return (
    <section className="bg-cream px-6 pb-14 md:px-12 md:pb-20">
      <div className="grid gap-6 md:grid-cols-12 md:gap-8">
        <h2
          {...edit("home.what.title")}
          className="font-display text-[1.7rem] leading-[1.08] md:col-span-5 md:text-[2.625rem]"
        >
          <Lines id="home.what.title" />
        </h2>
        <div data-reveal className="md:col-span-7">
          <p {...edit("home.what.text")} className="whitespace-pre-line text-lg leading-relaxed">
            {t("home.what.text")}
          </p>
        </div>
      </div>
    </section>
  )
}

/*
 * The section holds in place and scrolling slides the service cards sideways in a row. The
 * cards lean into parallelograms with the speed of the scroll, as if dragged, and straighten
 * again when it stops.
 */
function ServiceStrip() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    if (editing) return
    const el = track.current!
    const frames = Array.from(el.querySelectorAll<HTMLElement>("[data-lean]"))
    const distance = () => Math.max(0, el.scrollWidth - window.innerWidth)
    const lean = gsap.quickSetter(frames, "skewX", "deg")
    const clamp = gsap.utils.clamp(-9.6, 9.6)
    const proxy = { skew: 0 }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ctx = gsap.context(() => {
      const slide = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: section.current,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (reduced) return
            const skew = clamp(self.getVelocity() / -433)
            // only a harder push takes over; the lean then eases back to square
            if (Math.abs(skew) > Math.abs(proxy.skew)) {
              proxy.skew = skew
              gsap.to(proxy, {
                skew: 0,
                duration: 0.9,
                ease: "power3",
                overwrite: true,
                onUpdate: () => lean(proxy.skew),
              })
            }
          },
        },
      })
      slide.to(el, { x: () => -distance() })
    })
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={section}
      data-theme="dark"
      className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-red-bright pb-6 pt-[5.5rem] text-cream md:pb-10 md:pt-[6.65rem]"
    >
      <Plan drawing={drawings.roofPlan} className="right-[4vw] top-[9vh] w-[30vw] max-w-[480px]" />
      <Plan drawing={drawings.truss} className="bottom-[2vh] left-[3vw] w-[38vw] max-w-[620px]" />
      <div data-leave className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-6 px-6 md:px-12">
          <SectionTitle id="home.services.title" on="red" />
          <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
            <ContentButton id="home.services.button" tone="cream" />
          </div>
        </div>
        <div
          data-exit
          {...locked("Services are managed on their own page, which comes later.")}
          className="mt-6 flex flex-1 items-center md:mt-10"
        >
          <ul
            ref={track}
            className="flex w-max gap-6 px-6 will-change-transform md:gap-10 md:pl-12 md:pr-72"
          >
            {services.map((s) => (
              <li
                key={s.slug}
                className="w-[max(170px,min(68vw,calc((100svh-430px)*0.8)))] shrink-0 md:w-[min(26vw,calc((100svh-430px)*0.8))]"
              >
                <MorphLink
                  to={`/services/${s.slug}`}
                  landAt={serviceImageBox}
                  className="group block"
                  data-cuelume-tap=""
                >
                  <div data-lean data-theme="dark" className="aspect-[4/5] overflow-hidden">
                    <ServicePhoto
                      service={s}
                      className="relative h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <h3 className="font-display text-[1.4rem] leading-tight md:text-[1.6rem]">
                      {s.name}
                    </h3>
                    <Arrow className="shrink-0 transition-transform duration-500 group-hover:translate-x-1.5" />
                  </div>
                  <p className="mt-1 text-sm">{s.blurb}</p>
                </MorphLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const featuredWork = pastWork.slice(0, 7)

/* A narrower column than the rest of the page: list on the right, the hovered project's photo
   on the left, both the same height. */
function PastWork() {
  const [active, setActive] = useState(0)
  const [hovering, setHovering] = useState(false)
  return (
    <section
      data-theme="dark"
      className="grain overflow-hidden bg-red-bright px-6 pb-12 pt-12 text-cream md:px-12 md:pb-16 md:pt-16"
    >
      <Plan
        drawing={drawings.gableSection}
        className="-left-[2vw] top-[34%] w-[24vw] max-w-[420px]"
      />
      <Plan drawing={drawings.truss} className="-right-[5vw] bottom-[6%] w-[32vw] max-w-[540px]" />
      <div data-leave>
        <Drift>
          <div className="mx-auto md:w-[70%]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionTitle id="home.work.title" on="red" />
              <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
                <ContentButton id="home.work.button" tone="cream" />
              </div>
            </div>
            <div
              {...locked("Projects are managed on the Past Work page, which comes later.")}
              className="mt-10 grid gap-8 md:grid-cols-12"
            >
              <div data-reveal className="relative hidden overflow-hidden md:col-span-4 md:block">
                {featuredWork.map((p, i) => (
                  <img
                    key={p.name}
                    src={p.image}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${i === active ? "opacity-100" : "opacity-0"}`}
                  />
                ))}
              </div>
              {/* rows rise one after another, each with its rule drawing in */}
              <ul
                data-stagger="0.08"
                className="md:col-span-8"
                onMouseLeave={() => setHovering(false)}
              >
                {featuredWork.map((p, i) => {
                  const on = hovering && i === active
                  const dim = hovering && i !== active
                  return (
                    <li
                      key={p.name}
                      data-stagger-item
                      data-cuelume-tap=""
                      onMouseEnter={() => {
                        setActive(i)
                        setHovering(true)
                      }}
                      className={`relative grid grid-cols-12 gap-3 py-3.5 text-sm transition-all duration-500 ${
                        on ? "font-semibold text-cream" : dim ? "text-cream/60" : "text-cream"
                      }`}
                    >
                      <TLink
                        to={`/past-work/${p.slug}`}
                        className="absolute inset-0 z-10"
                        aria-label={p.name}
                      />
                      <span
                        data-line
                        className="absolute inset-x-0 top-0 h-px origin-left bg-cream/25"
                      />
                      {i === featuredWork.length - 1 && (
                        <span
                          data-line
                          className="absolute inset-x-0 bottom-0 h-px origin-left bg-cream/25"
                        />
                      )}
                      <span className="col-span-12 text-base md:col-span-5">
                        <Rise>{p.name}</Rise>
                      </span>
                      <span className="col-span-6 md:col-span-4">
                        <Rise>{p.service}</Rise>
                      </span>
                      <span className="col-span-6 text-right md:col-span-3">
                        <Rise>{p.location}</Rise>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </Drift>
      </div>
    </section>
  )
}

function ServiceArea() {
  return (
    <section
      data-theme="dark"
      className="grain overflow-hidden bg-red px-6 pb-14 pt-[2.6rem] text-cream md:px-12 md:pb-20 md:pt-[3.85rem]"
    >
      <Plan drawing={drawings.elevation} className="right-[24vw] top-[2%] w-[27vw] max-w-[440px]" />
      <Plan
        drawing={drawings.shingles}
        className="left-[16vw] top-[37rem] w-[28vw] max-w-[480px]"
      />
      <div data-leave>
        <Drift>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionTitle id="home.area.title" on="minor" />
            <div data-reveal>
              <ContentButton id="home.area.button" tone="cream" />
            </div>
          </div>
          <AreaFinder
            still
            tone="dark"
            wording="home.area.check"
            intro="home.area.text"
            className="mt-6 md:mt-8"
          />
        </Drift>
        <Places className="relative mt-14 md:mt-20" />
      </div>
    </section>
  )
}

/** The main questions on a red band. Shared with the contact page. */
export function FaqSection() {
  const { t } = useContent()
  return (
    <section
      data-theme="dark"
      className="grain overflow-hidden bg-red px-6 pb-14 pt-14 text-cream md:px-12 md:pb-20 md:pt-20"
    >
      <Plan drawing={drawings.eave} className="bottom-[8%] left-[6vw] w-[26vw] max-w-[400px]" />
      <div data-leave>
        <Drift>
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <SectionTitle id="home.faq.title" on="minor" />
              <p
                data-reveal
                {...edit("home.faq.text")}
                className="mt-6 max-w-sm whitespace-pre-line opacity-80"
              >
                {t("home.faq.text")}
              </p>
              <div data-reveal className="mt-8">
                <ContentButton id="home.faq.button" tone="cream" />
              </div>
            </div>
            <FaqList items={faqs} tone="dark" className="md:col-span-7" />
          </div>
        </Drift>
      </div>
    </section>
  )
}
