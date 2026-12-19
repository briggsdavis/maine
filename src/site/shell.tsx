import gsap from "gsap"
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { useLocation } from "react-router"
import { contact, services } from "./data"
import { ease, setScrollLocked, TLink, useGo } from "./motion"

/* ---------- logo: single-colour mask so it can take any colour ---------- */

const logos = {
  full: { src: "/brand/logos/primary/primary-7.svg", aspect: "aspect-[3987/1431]" },
  icon: { src: "/brand/logos/mark/logo-mark-crimson.svg", aspect: "aspect-[1206/876]" },
}

export function Logo({ className = "", variant = "full" }: { className?: string; variant?: keyof typeof logos }) {
  const { src, aspect } = logos[variant]
  return (
    <span
      role="img"
      aria-label="Maine Storm Roofing and Restoration"
      className={`block ${aspect} bg-current ${className}`}
      style={{
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  )
}

/* ---------- pill button that inverts on hover ---------- */

type Tone = "red" | "cream"
const tones: Record<Tone, string> = {
  red: "border-red bg-red text-cream hover:bg-cream hover:text-red",
  cream: "border-cream bg-cream text-red hover:bg-red hover:text-cream",
}
const pill =
  "inline-flex items-center justify-center rounded-full border px-6 py-3 text-sm font-medium tracking-wide transition-colors duration-500 ease-out disabled:opacity-50"

export function Button({ tone = "red", className = "", ...props }: { tone?: Tone } & ComponentProps<"button">) {
  return <button data-cuelume-tap="" className={`${pill} ${tones[tone]} ${className}`} {...props} />
}

export function LinkButton({
  tone = "red",
  className = "",
  to,
  children,
}: {
  tone?: Tone
  className?: string
  to: string
  children: ReactNode
}) {
  return (
    <TLink data-cuelume-tap="" to={to} className={`${pill} ${tones[tone]} ${className}`}>
      {children}
    </TLink>
  )
}

/* ---------- nav ---------- */

const pages = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/past-work", label: "Past Work" },
  { to: "/service-area", label: "Service Area" },
  { to: "/contact", label: "Contact" },
]

/** Is the nav currently over a section marked data-theme="dark"? */
function useNavOnDark() {
  const [dark, setDark] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const els = document.elementsFromPoint(80, 40)
      const themed = els.find((e) => e instanceof HTMLElement && e.closest("[data-theme]"))
      const t = (themed as HTMLElement | undefined)?.closest<HTMLElement>("[data-theme]")?.dataset.theme
      setDark(t === "dark")
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    const id = setTimeout(check, 900)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      clearTimeout(id)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [pathname])
  return dark
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const onDark = useNavOnDark()
  const light = open || onDark
  const go = useGo()

  return (
    <>
      <Menu open={open} close={() => setOpen(false)} />
      <header
        className={`pointer-events-none fixed inset-x-0 top-[5px] z-50 flex items-center justify-between px-6 py-5 transition-colors duration-500 md:px-12 ${
          light ? "text-cream" : "text-red"
        }`}
      >
        <TLink to="/" onClick={() => setOpen(false)} className="pointer-events-auto">
          <Logo variant="icon" className="w-12 md:w-14" />
        </TLink>
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            data-cuelume-tap=""
            onClick={() => {
              setOpen(false)
              go("/contact")
            }}
            className={`${pill} hidden border-current px-5 py-2.5 sm:inline-flex ${
              light ? "hover:bg-cream hover:text-red" : "hover:bg-red hover:text-cream"
            }`}
          >
            Contact
          </button>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            data-cuelume-tap=""
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="relative grid h-11 w-11 place-items-center"
          >
            <span
              className={`absolute h-px w-8 bg-current transition-transform duration-500 ${
                open ? "rotate-45" : "-translate-y-1"
              }`}
            />
            <span
              className={`absolute h-px w-8 bg-current transition-transform duration-500 ${
                open ? "-rotate-45" : "translate-y-1"
              }`}
            />
          </button>
        </div>
      </header>
    </>
  )
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const go = useGo()

  useLayoutEffect(() => {
    const p = panel.current!
    const lines = p.querySelectorAll(".rise > span")
    const fades = p.querySelectorAll("[data-menu-fade]")
    if (first.current) {
      first.current = false
      gsap.set(p, { yPercent: -101 })
      gsap.set(lines, { yPercent: 110 })
      gsap.set(fades, { opacity: 0 })
      return
    }
    setScrollLocked(open)
    gsap.killTweensOf([p, lines, fades])
    if (open) {
      gsap.set(p, { visibility: "visible" })
      gsap.to(p, { yPercent: 0, duration: 0.9, ease: "expo.inOut" })
      gsap.to(lines, { yPercent: 0, duration: 1, ease, stagger: 0.035, delay: 0.55 })
      gsap.to(fades, { opacity: 1, duration: 0.8, delay: 0.8 })
    } else {
      gsap.to(lines, { yPercent: -110, duration: 0.35, ease: "power2.in", stagger: 0.01 })
      gsap.to(fades, { opacity: 0, duration: 0.3 })
      gsap.to(p, {
        yPercent: -101,
        duration: 0.8,
        ease: "expo.inOut",
        delay: 0.2,
        onComplete: () => {
          gsap.set(lines, { yPercent: 110 })
        },
      })
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [close])

  const nav = (to: string) => {
    close()
    setTimeout(() => go(to), 450)
  }

  return (
    <>
      <div
        onClick={close}
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-700 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        ref={panel}
        aria-hidden={!open}
        className="grain invisible fixed inset-x-0 top-0 z-40 flex h-[60vh] min-h-[560px] flex-col justify-end bg-red px-6 pb-10 pt-28 text-cream md:px-12"
      >
        <div className="grid gap-10 md:grid-cols-12">
          <ul className="md:col-span-5">
            {pages.map((p) => (
              <li key={p.to}>
                <button data-cuelume-tap="" onClick={() => nav(p.to)} className="group text-left">
                  <span className="rise">
                    <span className="font-display text-4xl leading-[1.05] transition-opacity duration-300 group-hover:opacity-60 md:text-5xl">
                      {p.label}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="md:col-span-4">
            {services.map((s) => (
              <li key={s.slug}>
                <button data-cuelume-tap="" onClick={() => nav(`/services/${s.slug}`)} className="group text-left">
                  <span className="rise">
                    <span className="text-lg leading-8 transition-opacity duration-300 group-hover:opacity-60">
                      {s.name}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div data-menu-fade className="flex flex-col justify-end gap-1 text-sm opacity-80 md:col-span-3">
            <a data-cuelume-tap="" href={`tel:${contact.phone}`}>{contact.phone}</a>
            <a data-cuelume-tap="" href={`mailto:${contact.email}`}>{contact.email}</a>
            <p>{contact.address}</p>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------- crosshair cursor ---------- */

export function Cursor() {
  const h = useRef<HTMLDivElement>(null)
  const v = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const [fine, setFine] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)")
    setFine(mq.matches)
  }, [])

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add("has-cursor")
    const xTo = [gsap.quickTo(v.current, "x", { duration: 0.25, ease: "power3" }), gsap.quickTo(dot.current, "x", { duration: 0.12, ease: "power3" })]
    const yTo = [gsap.quickTo(h.current, "y", { duration: 0.25, ease: "power3" }), gsap.quickTo(dot.current, "y", { duration: 0.12, ease: "power3" })]
    let last: PointerEvent | null = null
    let recheck = 0
    const paint = () => {
      if (!last) return
      const el = document.elementFromPoint(last.clientX, last.clientY)
      const { color, interactive } = contrastAt(el)
      gsap.to(dot.current, {
        borderColor: color,
        backgroundColor: interactive ? color : "rgba(0,0,0,0)",
        scale: interactive ? 1.5 : 1,
        duration: 0.3,
        overwrite: "auto",
      })
    }
    const move = (e: PointerEvent) => {
      last = e
      xTo.forEach((f) => f(e.clientX))
      yTo.forEach((f) => f(e.clientY))
      gsap.to([h.current, v.current, dot.current], { opacity: 1, duration: 0.3, overwrite: "auto" })
      paint()
      // hovered buttons swap colours over ~500ms; look again once that settles
      clearTimeout(recheck)
      recheck = window.setTimeout(paint, 550)
    }
    const leave = () => gsap.to([h.current, v.current, dot.current], { opacity: 0, duration: 0.3 })
    window.addEventListener("pointermove", move)
    window.addEventListener("scroll", paint, { passive: true })
    document.addEventListener("pointerleave", leave)
    return () => {
      clearTimeout(recheck)
      document.documentElement.classList.remove("has-cursor")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", paint)
      document.removeEventListener("pointerleave", leave)
    }
  }, [fine])

  if (!fine) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      <div className="absolute inset-0 mix-blend-difference">
      <div ref={h} className="absolute inset-x-0 top-0 h-px bg-white/15 opacity-0" />
      <div
        ref={v}
        className="absolute inset-y-0 left-0 w-px opacity-0"
        style={{ backgroundImage: "linear-gradient(to bottom, rgb(255 255 255 / 0.2) 50%, transparent 50%)", backgroundSize: "1px 6px" }}
      />
      </div>
      <div ref={dot} className="absolute left-0 top-0 -ml-[5px] -mt-[5px] h-[10px] w-[10px] rounded-full border border-red opacity-0" />
    </div>
  )
}

const RED = "#930000"
const CREAM = "#e5d79a"
const INTERACTIVE = "a, button, input, select, textarea, label, [role=button]"

/** The brand colour that stands out against whatever is under the pointer. */
function contrastAt(el: Element | null) {
  const interactive = !!el?.closest(INTERACTIVE)
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    if (n.tagName === "IMG" || n.tagName === "VIDEO") return { color: CREAM, interactive }
    const bg = getComputedStyle(n).backgroundColor
    const m = bg.match(/[\d.]+/g)
    if (m && (m.length < 4 || parseFloat(m[3]) > 0.5)) {
      const [r, g, b] = m.map(Number)
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      return { color: lum < 0.5 ? CREAM : RED, interactive }
    }
    if ((n as HTMLElement).dataset?.theme === "dark") return { color: CREAM, interactive }
  }
  return { color: RED, interactive }
}

/* ---------- architectural ruler frame (mounted once, never transitions) ---------- */

export function Rulers() {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const r = root.current!
    gsap.fromTo(r.querySelectorAll("[data-ruler-x]"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "expo.inOut", delay: 0.2 })
    gsap.fromTo(r.querySelectorAll("[data-ruler-y]"), { scaleY: 0 }, { scaleY: 1, duration: 1.6, ease: "expo.inOut", delay: 0.35 })
    gsap.fromTo(r.querySelectorAll("[data-corner]"), { opacity: 0, rotate: -90 }, { opacity: 1, rotate: 0, duration: 1, ease, delay: 1.2, stagger: 0.08 })
  }, [])
  const tick = "rgb(114 0 0 / 0.28)"
  const ticksX = `repeating-linear-gradient(to right, ${tick} 0 1px, transparent 1px 10px)`
  const ticksY = `repeating-linear-gradient(to bottom, ${tick} 0 1px, transparent 1px 10px)`
  const major = (d: string) => `repeating-linear-gradient(to ${d}, ${tick} 0 1px, transparent 1px 100px)`
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden md:block">
      <div data-ruler-x className="absolute left-6 right-6 top-2 h-3 origin-left" style={{ backgroundImage: `${major("right")}, ${ticksX}`, backgroundSize: "100% 12px, 100% 6px", backgroundRepeat: "no-repeat", backgroundPosition: "0 0, 0 3px" }} />
      <div data-ruler-x className="absolute bottom-2 left-6 right-6 h-3 origin-right" style={{ backgroundImage: `${major("right")}, ${ticksX}`, backgroundSize: "100% 12px, 100% 6px", backgroundRepeat: "no-repeat", backgroundPosition: "0 0, 0 3px" }} />
      <div data-ruler-y className="absolute bottom-6 left-2 top-6 w-3 origin-top" style={{ backgroundImage: `${major("bottom")}, ${ticksY}`, backgroundSize: "12px 100%, 6px 100%", backgroundRepeat: "no-repeat", backgroundPosition: "0 0, 3px 0" }} />
      <div data-ruler-y className="absolute bottom-6 right-2 top-6 w-3 origin-bottom" style={{ backgroundImage: `${major("bottom")}, ${ticksY}`, backgroundSize: "12px 100%, 6px 100%", backgroundRepeat: "no-repeat", backgroundPosition: "0 0, 3px 0" }} />
      {["left-1 top-1", "right-1 top-1", "bottom-1 left-1", "bottom-1 right-1"].map((pos) => (
        <span key={pos} data-corner className={`absolute ${pos} grid h-4 w-4 place-items-center text-red/50`}>
          <span className="absolute h-px w-3 bg-current" />
          <span className="absolute h-3 w-px bg-current" />
        </span>
      ))}
    </div>
  )
}

/* ---------- footer ---------- */

export function Footer() {
  return (
    <footer data-theme="dark" className="grain relative bg-red px-6 pb-10 pt-24 text-cream md:px-12">
      <div data-exit className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo className="w-64 md:w-80" />
        </div>
        <ul className="space-y-2 text-sm md:col-span-2">
          {pages.map((p) => (
            <li key={p.to}>
              <TLink to={p.to} className="opacity-80 transition-opacity hover:opacity-100">
                {p.label}
              </TLink>
            </li>
          ))}
          <li>
            <TLink to="/faq" className="opacity-80 transition-opacity hover:opacity-100">
              FAQ
            </TLink>
          </li>
        </ul>
        <div className="space-y-2 text-sm md:col-span-3">
          <a data-cuelume-tap="" className="block opacity-80 hover:opacity-100" href={`tel:${contact.phone}`}>{contact.phone}</a>
          <a data-cuelume-tap="" className="block opacity-80 hover:opacity-100" href={`mailto:${contact.email}`}>{contact.email}</a>
          <p className="opacity-80">{contact.address}</p>
          <p className="opacity-80">{contact.hours}</p>
        </div>
        <div className="md:col-span-2 md:text-right">
          <LinkButton to="/contact" tone="cream">Free inspection</LinkButton>
        </div>
      </div>
      <div className="mt-24 flex flex-wrap justify-between gap-4 pt-6 text-xs opacity-70">
        <span>© {new Date().getFullYear()} Maine Storm Roofing and Restoration</span>
        <span>PA License 000000</span>
        <a data-cuelume-tap="" href="https://socialsatisfaction.agency" target="_blank" rel="noreferrer" className="transition-opacity hover:opacity-100">
          Made by Social Satisfaction
        </a>
      </div>
    </footer>
  )
}
