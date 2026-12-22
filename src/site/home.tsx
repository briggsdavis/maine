import gsap from "gsap"
import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { faqs, heroImage, metrics, pastWork, services } from "./data"
import { FaqList } from "./faq"
import { InspectionCard } from "./forms"
import { drawings, Plan } from "./plans"
import { MorphLink, Rise, serviceImageBox, TLink, usePageMotion } from "./motion"
import { Arrow, InfoGrid, LinkButton } from "./shell"
import { AreaFinder } from "./area"

export function Home() {
  const root = usePageMotion()
  return (
    <div ref={root}>
      <Hero />
      <Metrics />
      <ServiceStrip />
      <ServiceArea />
      <PastWork />
      <Faq />
    </div>
  )
}

/* Section content drifts against the scroll inside its band, giving depth between sections. */
function Drift({ children, speed = 0.14 }: { children: ReactNode; speed?: number }) {
  return <div data-parallax={speed}>{children}</div>
}

function Hero() {
  return (
    <section data-theme="dark" className="relative min-h-[100svh] overflow-hidden text-cream">
      <div className="absolute inset-0 overflow-hidden" data-exit>
        <img
          data-parallax="0.75"
          src={heroImage}
          alt=""
          className="absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/30" />
      </div>
      <div
        data-parallax="0.2"
        className="relative mx-auto flex min-h-[100svh] flex-col justify-end gap-12 px-6 pb-28 pt-32 md:px-12 lg:flex-row lg:pt-24 lg:items-end lg:justify-between"
      >
        <div className="max-w-4xl">
          <h1 className="font-display text-[11vw] leading-[0.95] tracking-tight md:text-[4.3vw]">
            <Rise>Roofs built</Rise>
            <Rise>for Pittsburgh</Rise>
            <Rise>weather</Rise>
          </h1>
          <p data-reveal className="mt-8 max-w-md text-lg opacity-85">
            Storm repair, replacement and careful restoration of older homes across Allegheny County
            since 1990.
          </p>
          <div data-reveal className="mt-8 flex flex-wrap gap-6">
            <LinkButton to="/services" tone="cream">
              Our services
            </LinkButton>
            <LinkButton to="/past-work" tone="ghost">
              See past work
            </LinkButton>
          </div>
        </div>
        <div className="w-full max-w-[582px]">
          <InspectionCard />
        </div>
      </div>
    </section>
  )
}

function Metrics() {
  return (
    <section className="bg-cream px-6 pb-28 pt-14 md:px-12 md:pb-40 md:pt-20">
      <Drift>
        <h2 className="max-w-4xl font-display text-[min(1.7rem,6.6vw)] leading-[1.08] md:text-[2.625rem]">
          <span className="md:hidden">
            <Rise>Three generations of</Rise>
            <Rise>roofers who treat every</Rise>
            <Rise>house like the one</Rise>
            <Rise>they grew up in</Rise>
          </span>
          <span className="hidden md:block">
            <Rise>Three generations of roofers who</Rise>
            <Rise>treat every house like the one</Rise>
            <Rise>they grew up in</Rise>
          </span>
        </h2>
        <InfoGrid
          cols={4}
          className="mt-14 md:mt-20"
          valueClassName="mt-4 font-display text-5xl md:text-6xl"
          items={metrics.map((m) => ({
            label: m.label,
            value: (
              <>
                <span data-count={m.value}>0</span>
                <span className="font-sans font-light">{m.suffix}</span>
              </>
            ),
          }))}
        />
      </Drift>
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
    const el = track.current!
    const frames = Array.from(el.querySelectorAll<HTMLElement>("[data-lean]"))
    const distance = () => Math.max(0, el.scrollWidth - window.innerWidth)
    const lean = gsap.quickSetter(frames, "skewX", "deg")
    const clamp = gsap.utils.clamp(-16, 16)
    const proxy = { skew: 0 }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ctx = gsap.context(() => {
      gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: section.current,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (reduced) return
            const skew = clamp(self.getVelocity() / -260)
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
    })
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={section}
      data-theme="dark"
      className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-red-bright pb-6 pt-24 text-cream md:pb-10 md:pt-[7.75rem]"
    >
      <Plan drawing={drawings.roofPlan} className="right-[4vw] top-[9vh] w-[30vw] max-w-[480px]" />
      <Plan drawing={drawings.truss} className="bottom-[2vh] left-[3vw] w-[38vw] max-w-[620px]" />
      <div
        data-parallax-in="80"
        className="flex flex-wrap items-end justify-between gap-6 px-6 md:px-12"
      >
        <h2 className="font-display text-[2.1rem] md:text-[4.4rem]">
          <Rise>What we do</Rise>
        </h2>
        <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
          <LinkButton to="/services" tone="cream">
            View services
          </LinkButton>
        </div>
      </div>
      <div data-exit className="mt-6 flex flex-1 items-center md:mt-10">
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
                data-hover-sound
              >
                <div data-lean data-theme="dark" className="aspect-[4/5] overflow-hidden">
                  <img
                    src={s.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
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
      <Drift>
        <div className="mx-auto md:w-[70%]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-[2.1rem] md:text-[4.4rem]">
              <Rise>Past work</Rise>
            </h2>
            <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
              <LinkButton to="/past-work" tone="cream">
                See more projects
              </LinkButton>
            </div>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-12">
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
                    data-hover-sound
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
    </section>
  )
}

function ServiceArea() {
  return (
    <section className="bg-cream px-6 py-14 md:px-12 md:py-20">
      <Drift>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-[2.1rem] md:text-[4.4rem]">
              <Rise>Service area</Rise>
            </h2>
            <p data-reveal className="mt-4 max-w-lg text-lg opacity-80">
              We serve homes across Pittsburgh and the surrounding boroughs, from the North Hills to
              the South Hills.
            </p>
          </div>
          <div data-reveal>
            <LinkButton to="/service-area">See service area</LinkButton>
          </div>
        </div>
        <AreaFinder short className="mt-12" />
      </Drift>
    </section>
  )
}

function Faq() {
  return (
    // red, running straight on from Past work as one band (overlapping by a pixel so no seam shows)
    <section
      data-theme="dark"
      className="grain -mt-px overflow-hidden bg-red-bright px-6 pb-14 pt-14 text-cream md:px-12 md:pb-20 md:pt-20"
    >
      <Plan drawing={drawings.eave} className="bottom-[8%] left-[6vw] w-[26vw] max-w-[400px]" />
      <Drift>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-display text-[2.1rem] md:text-[4.4rem]">
              <Rise>FAQ</Rise>
            </h2>
            <p data-reveal className="mt-6 max-w-sm opacity-80">
              Straight answers to what homeowners ask us most.
            </p>
            <div data-reveal className="mt-8">
              <LinkButton to="/faq" tone="cream">
                More questions
              </LinkButton>
            </div>
          </div>
          <FaqList items={faqs} tone="dark" className="md:col-span-7" />
        </div>
      </Drift>
    </section>
  )
}
