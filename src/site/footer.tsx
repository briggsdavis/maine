import gsap from "gsap"
import { useLayoutEffect, useRef, type ReactNode } from "react"
import { useCatalog } from "./catalog"
import { useDetails } from "./content"
import { editing, locked } from "./editing"
import { Rise, TLink, usePageMotion } from "./motion"
import { EmailLink, LinkButton, Logo, pages, PhoneLink } from "./shell"
import { buildScene, groups, VIEW } from "./sketch"

const scene = buildScene()

export function Footer() {
  const { services } = useCatalog()
  const contact = useDetails()
  const root = usePageMotion()
  return (
    <footer
      {...locked(
        "The footer is shared by every page. Its phone, email, address and hours are changed on the Contact page.",
      )}
      data-theme="dark"
      className="relative overflow-hidden bg-dirt text-cream"
    >
      <div ref={root}>
        <div data-parallax="0.12" className="px-6 pt-20 text-center md:px-12 md:pt-20">
          <h2 className="mx-auto font-display text-[2.4rem] leading-[0.98] tracking-tight md:text-[3.3rem]">
            <Rise>Start with a free</Rise>
            <Rise>roof inspection.</Rise>
          </h2>
          <p data-reveal className="mx-auto mt-4 max-w-2xl opacity-80">
            We climb up, photograph it and tell you straight. No obligation.
          </p>
          <div data-reveal className="mt-7 flex flex-wrap items-center justify-center gap-6">
            <LinkButton to="/contact" tone="cream">
              Contact us
            </LinkButton>
            <span className="text-[13px] font-semibold uppercase tracking-[0.2em]">
              <PhoneLink />
            </span>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-12 px-6 text-[13px] md:mt-10 md:flex-row md:justify-between md:px-12">
          <div data-reveal>
            <Logo className="w-48 md:w-44" />
            <p className="mt-4 max-w-xs opacity-75">
              Storm repair, replacement and restoration across Allegheny County.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-12 sm:flex sm:gap-16 lg:gap-24">
            <FooterColumn title="Pages" className="shrink-0">
              {[...pages, { to: "/faq", label: "FAQ" }].map((p) => (
                <li key={p.to}>
                  <TLink to={p.to} className="opacity-75 transition-opacity hover:opacity-100">
                    {p.label}
                  </TLink>
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="Services" className="shrink-0">
              {services.map((s) => (
                <li key={s.slug}>
                  <TLink
                    to={`/services/${s.slug}`}
                    className="opacity-75 transition-opacity hover:opacity-100"
                  >
                    {s.name}
                  </TLink>
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="Contact" className="max-w-[17rem]">
              <li className="opacity-75">
                <PhoneLink />
              </li>
              <li className="opacity-75">
                <EmailLink />
              </li>
              <li className="opacity-75">{contact.address}</li>
              <li className="opacity-75">{contact.hours}</li>
            </FooterColumn>
          </div>
        </div>
      </div>

      <FooterSketch />

      {/* the space at the end keeps the credit clear of the fixed phone badge */}
      <div className="flex flex-wrap justify-between gap-4 px-6 pb-28 pt-2 text-xs opacity-70 md:pb-6 md:pl-12 md:pr-72">
        <span>© {new Date().getFullYear()} Maine Storm Roofing and Restoration</span>
        <a
          href="https://socialsatisfaction.agency"
          target="_blank"
          rel="noreferrer"
          className="group"
        >
          Made by{" "}
          <span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
            Social Satisfaction
          </span>
        </a>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  className = "",
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div data-reveal className={className}>
      <p className="font-semibold">{title}</p>
      <ul className="mt-1 md:mt-2.5 md:space-y-1 [&>li]:py-0.5 md:[&>li]:py-0 [&_a]:block [&_a]:py-1.5 md:[&_a]:py-0">
        {children}
      </ul>
    </div>
  )
}

/**
 * Roofers on a Pittsburgh house, in cream pencil on a dirt brown sky. It draws itself as the footer
 * scrolls in, stroke by stroke: the house first, the crew and trees next, the shading last, and is
 * finished by the time the page reaches its end.
 */
function FooterSketch() {
  const svg = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const paths = Array.from(svg.current!.querySelectorAll<SVGPathElement>("path[data-g]"))
    const lens = paths.map((p) => p.getTotalLength() + 2)
    // each group's strokes start one after another across its window, overlapping
    const byGroup = new Map<number, number[]>()
    paths.forEach((p, i) => {
      const g = Number(p.dataset.g)
      byGroup.set(g, [...(byGroup.get(g) ?? []), i])
    })
    const start = new Float32Array(paths.length)
    const end = new Float32Array(paths.length)
    byGroup.forEach((idx, g) => {
      const [s, e] = groups[g]
      const dur = Math.min(0.14, (e - s) * 0.35)
      idx.forEach((i, k) => {
        start[i] = s + ((e - s - dur) * k) / Math.max(1, idx.length - 1)
        end[i] = start[i] + dur
      })
    })
    const shown = new Float32Array(paths.length).fill(-1)
    const render = (p: number) => {
      for (let i = 0; i < paths.length; i++) {
        const t = Math.min(1, Math.max(0, (p - start[i]) / (end[i] - start[i])))
        if (t === shown[i]) continue
        shown[i] = t
        const s = paths[i].style
        s.strokeDashoffset = String((1 - t) * lens[i])
        // an undrawn round-capped stroke still shows a dot, so hide it outright
        s.visibility = t > 0 ? "visible" : "hidden"
      }
    }
    paths.forEach((p, i) => (p.style.strokeDasharray = `${lens[i]} ${lens[i]}`))

    if (editing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render(1)
      return
    }
    render(0)
    const state = { p: 0 }
    const tween = gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: () => render(state.p),
      scrollTrigger: {
        trigger: svg.current,
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [])

  return (
    <svg
      ref={svg}
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      aria-label="Pencil drawing of roofers at work on a Pittsburgh house"
      role="img"
      style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}
      className="mx-auto mt-8 block h-auto w-full md:mt-3 md:h-[clamp(110px,8vw,170px)] md:w-auto md:max-w-full md:[mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {scene.map((it, i) =>
        it.fill ? (
          <path key={i} d={it.d} fill="var(--color-dirt)" stroke="none" />
        ) : (
          <path key={i} data-g={it.g} d={it.d} strokeWidth={it.w} strokeOpacity={it.o} />
        ),
      )}
    </svg>
  )
}
