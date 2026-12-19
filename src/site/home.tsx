import gsap from "gsap"
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { faqs, heroImage, metrics, neighborhoods, pastWork, services } from "./data"
import { useAction, useQuery } from "convex/react"
import { api } from "../../convex/_generated/api"
import { InspectionCard } from "./forms"
import { defaultArea, insideArea, ZoneMap } from "./map"
import { play } from "cuelume"
import { createPortal } from "react-dom"
import { Rise, setScrollLocked, TLink, usePageMotion } from "./motion"
import { Button, LinkButton } from "./shell"

export function Home() {
  const root = usePageMotion()
  return (
    <div ref={root}>
      <Hero />
      <Metrics />
      <ServiceWheel />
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
      <div data-parallax="0.2" className="relative mx-auto flex min-h-[100svh] flex-col justify-end gap-12 px-6 pb-14 pt-32 md:px-12 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl">
          <h1 className="font-display text-[7.5vw] leading-[0.95] tracking-tight md:text-[4.3vw]">
            <Rise>Roofs built</Rise>
            <Rise>for Pittsburgh</Rise>
            <Rise>weather</Rise>
          </h1>
          <p data-reveal className="mt-8 max-w-md text-lg opacity-85">
            Storm repair, replacement and careful restoration of older homes across Allegheny County since 1990.
          </p>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/services" tone="cream">
              Our services
            </LinkButton>
            <LinkButton to="/past-work" tone="cream" className="!bg-transparent !text-cream hover:!bg-cream hover:!text-red">
              See past work
            </LinkButton>
          </div>
        </div>
        <div data-reveal className="w-full max-w-[582px]">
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
        <h2 className="max-w-4xl font-display text-[1.575rem] leading-[1.08] md:text-[2.625rem]">
          <Rise>Three generations of roofers who</Rise>
          <Rise>treat every house like the one</Rise>
          <Rise>they grew up in</Rise>
        </h2>
        <div className="mt-20 grid grid-cols-2 gap-y-12 md:grid-cols-4">
          {metrics.map((m, i) => (
            <div key={m.label} data-reveal className={`pl-6 ${i % 2 ? "border-l" : ""} border-red-deep/20 md:border-l md:first:border-l-0 md:first:pl-0`}>
              <p className="font-display text-5xl md:text-6xl">
                <span data-count={m.value}>0</span>
                <span className="font-sans font-light">{m.suffix}</span>
              </p>
              <p className="mt-3 text-sm opacity-70">{m.label}</p>
            </div>
          ))}
        </div>
      </Drift>
    </section>
  )
}

/*
 * Cards sit on the rim of a vertical-axis wheel. When the wheel reaches the middle of the
 * screen the section holds in place and scrolling turns it, one card at a time, until the
 * last card is in front; then the page carries on. Every card spends a moment facing you.
 */
function ServiceWheel() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const cards = Array.from(ring.current!.children) as HTMLElement[]
    const step = 19.2 // 20% less curve than 24°: a larger wheel
    let radius = 0
    const measure = () => {
      const w = cards[0].offsetWidth
      radius = (w / 2 + 16) / Math.tan(((step / 2) * Math.PI) / 180)
    }
    const state = { p: 0 }
    const render = () => {
      cards.forEach((c, i) => {
        const a = (i - state.p) * step
        const visible = Math.abs(a) < 80
        c.style.transform = `translateZ(${-radius}px) rotateY(${a}deg) translateZ(${radius}px)`
        c.style.opacity = visible ? String(1 - Math.max(0, Math.abs(a) - 50) / 30) : "0"
        c.style.pointerEvents = Math.abs(a) < step * 1.5 ? "auto" : "none"
      })
    }
    measure()
    render()
    const ctx = gsap.context(() => {
      gsap.to(state, {
        p: services.length - 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.45 * (services.length - 1)}`,
          pin: section.current,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
    })
    const onResize = () => {
      measure()
      render()
    }
    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={section}
      data-theme="dark"
      className="grain relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-red pb-8 pt-32 text-cream md:pb-10 md:pt-36"
    >
      <div data-parallax-in="80" className="flex flex-wrap items-end justify-between gap-6 px-6 md:px-12">
        <h2 className="font-display text-[2.1rem] md:text-[3.15rem]">
          <Rise>What we do</Rise>
        </h2>
        <div data-reveal className="mb-[0.735rem] md:mb-[1.1rem]">
          <LinkButton to="/services" tone="cream">
            View services
          </LinkButton>
        </div>
      </div>
      <div ref={stage} data-exit className="relative mt-10 h-[min(57vw,420px)] [perspective:1800px] md:h-[min(28.5vw,420px)]">
        <div ref={ring} className="absolute inset-0 [transform-style:preserve-3d]">
          {services.map((s) => (
            <TLink
              key={s.slug}
              data-theme="dark"
              silent
              to={`/services/${s.slug}`}
              aria-label={s.name}
              className="group absolute left-1/2 top-0 -ml-[28.5vw] block aspect-square h-auto w-[57vw] overflow-hidden [backface-visibility:hidden] md:-ml-[14.25vw] md:w-[28.5vw] md:max-w-[420px]"
              style={{ willChange: "transform" }}
            >
              <img
                src={s.image}
                alt=""
                className="h-full w-full scale-100 object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-cream md:p-8">
                <h3 className="max-w-[12ch] font-display text-[1.575rem] leading-none md:text-[2.1rem]">{s.name}</h3>
                <span className="translate-y-2 text-sm opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  View service
                </span>
              </div>
            </TLink>
          ))}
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
    <section data-theme="dark" className="grain bg-red px-6 pb-12 pt-12 text-cream md:px-12 md:pb-16 md:pt-16">
      <Drift>
      <div className="mx-auto md:w-[70%]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-[2.1rem] md:text-[3.15rem]">
            <Rise>Past work</Rise>
          </h2>
          <div data-reveal className="mb-[0.735rem] md:mb-[1.1rem]">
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
          <ul data-stagger="0.08" className="md:col-span-8" onMouseLeave={() => setHovering(false)}>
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
                    on ? "font-semibold text-cream" : dim ? "text-cream/35" : "text-cream/85"
                  }`}
                >
                  <span data-line className="absolute inset-x-0 top-0 h-px origin-left bg-cream/25" />
                  {i === featuredWork.length - 1 && (
                    <span data-line className="absolute inset-x-0 bottom-0 h-px origin-left bg-cream/25" />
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
  const [query, setQuery] = useState("")
  const list = useMemo(
    () => neighborhoods.filter((n) => n.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  )
  const finder = useAreaFinder()

  return (
    <section className="bg-cream px-6 py-14 md:px-12 md:py-20">
      <Drift>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-[2.1rem] md:text-[3.15rem]">
              <Rise>Service area</Rise>
            </h2>
            <p data-reveal className="mt-4 max-w-lg text-lg opacity-80">
              We serve homes across Pittsburgh and the surrounding boroughs, from the North Hills to the South Hills.
            </p>
          </div>
          <div data-reveal>
            <LinkButton to="/service-area">See service area</LinkButton>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:h-[600px] md:grid-cols-12">
          {/* search and results share one panel so it is clear where the list scrolls; the search
              field, then each neighborhood, rises in turn */}
          <div data-reveal data-stagger="0.045" className="flex h-[420px] flex-col overflow-hidden rounded-[28px] border border-red-deep/30 md:col-span-4 md:h-auto">
            <div data-stagger-item className="border-b border-red-deep/20 p-2">
              <Rise>
                <input
                  data-cuelume-type=""
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for your neighborhood"
                  className="w-full rounded-full bg-red-deep/[0.06] px-5 py-3 outline-none transition-colors placeholder:text-red-deep/45 focus:bg-red-deep/10"
                />
              </Rise>
            </div>
            <ul data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
              {list.map((n) => (
                <li key={n} data-stagger-item>
                  <Rise>
                    <button
                      data-cuelume-tap=""
                      data-hover-sound
                      onClick={() => void finder.search(`${n}, Pittsburgh, PA`, n)}
                      className="flex w-full items-center justify-between rounded-full px-4 py-2.5 text-left transition-colors duration-300 hover:bg-red hover:text-cream"
                    >
                      {n}
                      <span className="text-xs opacity-60">Show on map</span>
                    </button>
                  </Rise>
                </li>
              ))}
              {!list.length && <li className="px-4 py-2.5 opacity-60">No match yet. Call us, we may still cover you.</li>}
            </ul>
          </div>
          <div data-reveal className="relative h-[520px] md:col-span-8 md:h-auto">
            <Expandable>{(ctl) => <AreaMap finder={finder} ctl={ctl} />}</Expandable>
          </div>
        </div>
      </Drift>
    </section>
  )
}

type ExpandCtl = { expanded: boolean; open: () => void; close: () => void }
type Box = { x: number; y: number; w: number; h: number }

/**
 * Keeps its content in a fixed layer that tracks the slot in the page, so it can morph out to
 * the middle of the screen at 80% size and back. Rendered into <body> because the section is
 * transformed by parallax, which would trap a fixed element.
 */
function Expandable({ children }: { children: (ctl: ExpandCtl) => ReactNode }) {
  const slot = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<"small" | "big" | "closing">("small")
  const mode = useRef<"follow" | "anim" | "big">("follow")
  const box = useRef<Box>({ x: 0, y: 0, w: 0, h: 0 })
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => setHost(document.body), [])

  const target = (): Box => {
    const w = window.innerWidth * 0.8
    const h = window.innerHeight * 0.8
    return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h }
  }
  const slotBox = (): Box => {
    const b = slot.current!.getBoundingClientRect()
    return { x: b.left, y: b.top, w: b.width, h: b.height }
  }

  useEffect(() => {
    if (!host) return
    const tick = () => {
      const f = frame.current
      const s = slot.current
      if (!f || !s) return
      if (mode.current === "follow") {
        Object.assign(box.current, slotBox())
        // mirror the slot's reveal and page-exit fades
        f.style.opacity = getComputedStyle(s.parentElement!).opacity
      } else if (mode.current === "big") Object.assign(box.current, target())
      const b = box.current
      f.style.transform = `translate(${b.x}px, ${b.y}px)`
      f.style.width = `${b.w}px`
      f.style.height = `${b.h}px`
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [host])

  const open = () => {
    if (mode.current !== "follow") return
    mode.current = "anim"
    setPhase("big")
    setScrollLocked(true)
    gsap.to(box.current, { ...target(), duration: 0.9, ease: "expo.inOut", onComplete: () => void (mode.current = "big") })
  }
  const close = () => {
    if (mode.current === "follow") return
    mode.current = "anim"
    setPhase("closing")
    gsap.killTweensOf(box.current)
    gsap.to(box.current, {
      ...slotBox(),
      duration: 0.8,
      ease: "expo.inOut",
      onComplete: () => {
        mode.current = "follow"
        setPhase("small")
        setScrollLocked(false)
      },
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      if (mode.current !== "follow") setScrollLocked(false)
    }
  })

  const lifted = phase !== "small"
  return (
    <>
      <div ref={slot} className="absolute inset-0" />
      {host &&
        createPortal(
          <>
            <div
              onClick={close}
              className={`fixed inset-0 z-[65] bg-black/55 backdrop-blur-[2px] transition-opacity duration-700 ${
                phase === "big" ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            />
            <div
              ref={frame}
              data-theme="dark"
              style={{ opacity: 0 }}
              className={`fixed left-0 top-0 overflow-hidden rounded-[28px] ${lifted ? "z-[70] shadow-2xl" : "z-20"}`}
            >
              {children({ expanded: phase === "big", open, close })}
            </div>
          </>,
          host,
        )}
    </>
  )
}

type Found = { lon: number; lat: number; label: string; inside: boolean }

/** Shared state for the map: where the client is looking and whether it is inside the zone. */
function useAreaFinder() {
  const saved = useQuery(api.serviceArea.get)
  const polygons = saved ?? defaultArea
  const geocode = useAction(api.serviceArea.geocode)
  const [found, setFound] = useState<Found | null>(null)
  const [status, setStatus] = useState<"idle" | "looking" | "missing">("idle")

  const settle = (p: { lon: number; lat: number }, label: string) => {
    const inside = insideArea(polygons, p)
    setFound({ ...p, label, inside })
    play(inside ? "success" : "warning", { emphasis: "subtle" })
  }
  const search = async (q: string, label?: string) => {
    if (!q.trim()) return
    setStatus("looking")
    try {
      const hit = await geocode({ q })
      if (!hit) {
        setStatus("missing")
        play("error", { emphasis: "subtle" })
        return
      }
      setStatus("idle")
      settle(hit, label ?? hit.label)
    } catch {
      setStatus("missing")
    }
  }
  const pick = (p: { lon: number; lat: number }) => {
    setStatus("idle")
    settle(p, "Pinned location")
  }
  return { polygons, found, status, search, pick, clear: () => setFound(null) }
}

function AreaMap({ finder, ctl }: { finder: ReturnType<typeof useAreaFinder>; ctl: ExpandCtl }) {
  const [address, setAddress] = useState("")
  const { found, status } = finder
  return (
    <>
      <ZoneMap
        className="absolute inset-0"
        polygons={finder.polygons}
        pin={found}
        onPick={finder.pick}
        popup={
          found && (
            <div className="rounded-2xl bg-cream p-4 text-red-deep shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs opacity-60">{found.label}</p>
                <button data-cuelume-tap="" data-hover-sound aria-label="Close" onClick={finder.clear} className="-mr-1 -mt-1 px-1 text-lg leading-none opacity-60 hover:opacity-100">
                  ×
                </button>
              </div>
              <p className="mt-1 text-base font-semibold">{found.inside ? "You are inside our service area" : "You are outside our service area"}</p>
              <p className="mt-1 text-sm opacity-75">
                {found.inside ? "Book a free inspection and we will be in touch." : "Give us a call anyway, we often travel for larger jobs."}
              </p>
              <div className="mt-3">
                <LinkButton to="/contact" className="px-4 py-2 text-xs">
                  {found.inside ? "Book inspection" : "Contact us"}
                </LinkButton>
              </div>
            </div>
          )
        }
      />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void finder.search(address)
        }}
        className="absolute left-4 right-4 top-4 rounded-2xl bg-black/55 p-4 text-cream backdrop-blur-md md:right-auto md:w-[380px]"
      >
        <h3 className="font-display text-[1.4rem]">Find your address</h3>
        <p className="mt-1 text-xs opacity-80">Search, or click your house on the map.</p>
        <div className="mt-3 flex gap-2">
          <input
            data-cuelume-type=""
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street address or zip"
            className="min-w-0 flex-1 rounded-full border border-cream/40 bg-black/20 px-4 py-2.5 text-sm outline-none placeholder:text-cream/55 focus:border-cream"
          />
          <Button tone="cream" className="px-5 py-2.5" disabled={status === "looking"}>
            {status === "looking" ? "Finding" : "Check"}
          </Button>
        </div>
        {status === "missing" && <p className="mt-2 text-xs">We could not find that address. Try adding the street number and zip.</p>}
      </form>
      <button
        data-cuelume-tap=""
        data-hover-sound
        aria-label={ctl.expanded ? "Close map" : "Expand map"}
        onClick={ctl.expanded ? ctl.close : ctl.open}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-cream text-red shadow-lg transition-colors duration-500 hover:bg-red hover:text-cream"
      >
        {ctl.expanded ? (
          <span className="relative h-4 w-4">
            <span className="absolute left-0 top-1/2 h-px w-4 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-px w-4 -rotate-45 bg-current" />
          </span>
        ) : (
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M10 2h4v4M6 14H2v-4M14 2 9.5 6.5M2 14l4.5-4.5" />
          </svg>
        )}
      </button>
    </>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    // red, running straight on from Past work as one band (overlapping by a pixel so no seam shows)
    <section data-theme="dark" className="grain -mt-px bg-red px-6 pb-28 pt-14 text-cream md:px-12 md:pb-40 md:pt-20">
      <Drift>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 className="font-display text-[2.1rem] md:text-[3.15rem]">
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
        <ul className="md:col-span-7">
          {faqs.map((f, i) => (
            <li key={f.q} data-reveal className="border-t border-cream/20 last:border-b">
              <button
                data-cuelume-tap=""
                onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl">
                {f.q}
                <span className={`relative h-4 w-4 shrink-0 transition-transform duration-500 ${open === i ? "rotate-45" : ""}`}>
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                  <span className="absolute left-1/2 top-0 h-4 w-px bg-current" />
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <p className="overflow-hidden pr-10 opacity-75">
                  <span className="block pb-6">{f.a}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      </Drift>
    </section>
  )
}

