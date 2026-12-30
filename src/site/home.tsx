import { useState, type ReactNode } from "react"
import { faqs, metrics, pastWork } from "./data"
import { Figure, Lines, useContent } from "./content"
import { edit, locked } from "./editing"
import { FaqList } from "./faq"
import { InspectionCard } from "./forms"
import { Places, useTownCount } from "./places"
import { drawings, PagePlans, Plan } from "./plans"
import { Rise, TLink, useEntrance, usePageMotion } from "./motion"
import { RoofLayers } from "./layers"
import { RoofCheck } from "./roof-check"
import { Materials } from "./materials"
import { Process } from "./process"
import { ContentButton, SectionTitle } from "./section"
import { ServiceCards } from "./services"
import { InfoGrid } from "./shell"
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
      <Services />
      <ServiceArea />
      {/* nothing slides over these: the roof check has to stay whole on the screen */}
      <div className="overflow-clip bg-cream">
        <Materials />
        <RoofLayers />
        <RoofCheck />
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
              fetchPriority="high"
              alt="A crew replacing the shingles on a house roof, seen from above"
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

/** The figure that counts the places on the service area map: which one, and how it is rounded. */
const PLACES = 1
const placesServed = (count: number) => `${Math.max(5, Math.round((count - 15) / 5) * 5)}+`

function Metrics() {
  const { t } = useContent()
  const towns = useTownCount()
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
        valueClassName="mt-4 font-display text-[min(3rem,9.4vw)] md:text-6xl"
        items={metrics.map((_, i) => ({
          id: `home.metrics.${i}`,
          label: t(`home.metrics.${i}.label`),
          // the odd one out fills the second row on phones
          wide: i === metrics.length - 1 && metrics.length % 2 === 1,
          fixed: i === PLACES ? "This number is counted from the service area map." : undefined,
          value: (
            <Figure
              id={`home.metrics.${i}.value`}
              text={i === PLACES && towns ? placesServed(towns) : undefined}
            />
          ),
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

/** Every service, in the same cards as the services page. */
function Services() {
  return (
    <section
      data-theme="dark"
      className="grain overflow-hidden bg-red-bright px-6 pb-14 pt-14 text-cream md:px-12 md:pb-20 md:pt-20"
    >
      <PagePlans />
      <div data-leave>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle id="home.services.title" on="red" />
          <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
            <ContentButton id="home.services.button" tone="cream" />
          </div>
        </div>
        <div
          {...locked("Services are managed on their own page, which comes later.")}
          className="mt-8 md:mt-12"
        >
          <ServiceCards as="h3" />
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
        phone
        drawing={drawings.gableSection}
        className="-left-[14vw] top-[30%] w-[78vw] max-w-[420px] md:-left-[2vw] md:top-[34%] md:w-[24vw]"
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
                    loading="lazy"
                    src={p.image}
                    alt={`${p.name}, ${p.service.toLowerCase()} in Pittsburgh`}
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
      <Plan
        phone
        drawing={drawings.elevation}
        className="-right-[18vw] top-[1%] w-[84vw] max-w-[440px] md:right-[24vw] md:top-[2%] md:w-[27vw]"
      />
      <Plan
        phone
        drawing={drawings.shingles}
        className="-left-[16vw] top-[76rem] w-[84vw] max-w-[480px] md:left-[16vw] md:top-[37rem] md:w-[28vw]"
      />
      {/* no data-leave: the button at the end must not be covered while it is on screen */}
      <div>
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
        <Places home className="relative mt-14 md:mt-20" />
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
      <Plan
        phone
        drawing={drawings.eave}
        // placed from the top, so it stays put when an answer folds and the section changes height
        className="-right-[14vw] top-[36rem] w-[78vw] max-w-[400px] md:left-[6vw] md:right-auto md:top-[15rem] md:w-[26vw]"
      />
      {/* no data-leave or Drift: both follow the section's height, which would move the questions
          each time one is opened or closed */}
      <div className="grid gap-12 xl:grid-cols-12">
        <div className="xl:col-span-5">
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
        <FaqList items={faqs} tone="dark" className="xl:col-span-7" />
      </div>
    </section>
  )
}
