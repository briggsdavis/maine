import gsap from "gsap"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import { useLocation } from "react-router"
import { contact, services } from "./data"
import { edit, editing, locked } from "./editing"
import { ease, setScrollLocked, TLink, useGo } from "./motion"

/* ---------- logo: single-colour mask so it can take any colour ---------- */

const logos = {
  full: { src: "/brand/logos/primary/primary-7.svg", aspect: "aspect-[3987/1431]" },
  icon: { src: "/brand/logos/mark/logo-mark-crimson.svg", aspect: "aspect-[1206/876]" },
}

export function Logo({
  className = "",
  variant = "full",
}: {
  className?: string
  variant?: keyof typeof logos
}) {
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

/* ---------- bracketed button ---------- */

/*
 * A filled block with the label in spaced capitals, a small boxed arrow, and drafting corner marks
 * just outside its corners. Hovering thickens and lengthens the corner marks.
 *   red   red block for cream backgrounds
 *   cream cream block for red backgrounds and photos
 *   ghost no fill, in the surrounding text colour
 */
type Tone = "red" | "cream" | "ghost"
type Size = "lg" | "md" | "sm"
const fills: Record<Tone, { block: string; box: string; marks: string }> = {
  red: {
    block: "bg-red-bright text-cream",
    box: "border-cream bg-cream text-red",
    marks: "border-red-bright",
  },
  cream: {
    block: "bg-cream text-dirt",
    box: "border-dirt bg-dirt text-cream",
    marks: "border-cream",
  },
  ghost: {
    block: "bg-current/[0.08] text-current",
    box: "border-current",
    marks: "border-current",
  },
}

export function buttonClass(tone: Tone = "red", size: Size = "md", className = "") {
  const pad = {
    sm: "gap-3 px-4 py-2 text-[11px]",
    md: "gap-4 px-6 py-2.5 text-[13px]",
    lg: "gap-4 px-6 py-3 text-[13px] md:px-9 md:py-3.5 md:text-[15px]",
  }[size]
  return `group/btn relative inline-flex items-center justify-center font-semibold uppercase tracking-[0.2em] disabled:opacity-50 ${pad} ${fills[tone].block} ${className}`
}

/** The inside of a button: label, boxed arrow and the four corner marks. */
export function ButtonInner({
  tone = "red",
  size = "md",
  arrow = true,
  children,
}: {
  tone?: Tone
  size?: Size
  arrow?: boolean
  children: ReactNode
}) {
  const mark = `pointer-events-none absolute h-2.5 w-2.5 ${fills[tone].marks} transition-all duration-300 ease-out group-hover/btn:h-3.5 group-hover/btn:w-3.5`
  const box = size === "sm" ? "h-6 w-6" : "h-8 w-8"
  return (
    <>
      <span>{children}</span>
      {arrow && (
        <span className={`grid shrink-0 place-items-center border ${box} ${fills[tone].box}`}>
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            className="h-3 w-3"
            aria-hidden
          >
            <path d="M1 6h9.5M6.5 2l4 4-4 4" />
          </svg>
        </span>
      )}
      <span
        className={`${mark} -left-1.5 -top-1.5 border-l border-t group-hover/btn:border-l-2 group-hover/btn:border-t-2`}
      />
      <span
        className={`${mark} -right-1.5 -top-1.5 border-r border-t group-hover/btn:border-r-2 group-hover/btn:border-t-2`}
      />
      <span
        className={`${mark} -bottom-1.5 -left-1.5 border-b border-l group-hover/btn:border-b-2 group-hover/btn:border-l-2`}
      />
      <span
        className={`${mark} -bottom-1.5 -right-1.5 border-b border-r group-hover/btn:border-b-2 group-hover/btn:border-r-2`}
      />
    </>
  )
}

type BtnOpts = { tone?: Tone; size?: Size; arrow?: boolean }

export function Button({
  tone = "red",
  size = "md",
  arrow = true,
  className = "",
  children,
  ...props
}: BtnOpts & ComponentProps<"button">) {
  return (
    <button
      data-cuelume-tap=""
      className={buttonClass(tone, size, className)}
      {...props}
    >
      <ButtonInner tone={tone} size={size} arrow={arrow}>
        {children}
      </ButtonInner>
    </button>
  )
}

export function LinkButton({
  tone = "red",
  size = "md",
  arrow = true,
  className = "",
  to,
  children,
  ...props
}: BtnOpts & { className?: string; to: string; children: ReactNode }) {
  return (
    <TLink
      data-cuelume-tap=""
      to={to}
      className={buttonClass(tone, size, className)}
      {...props}
    >
      <ButtonInner tone={tone} size={size} arrow={arrow}>
        {children}
      </ButtonInner>
    </TLink>
  )
}

/* ---------- nav ---------- */

export const pages = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/past-work", label: "Past Work" },
  { to: "/service-area", label: "Service Area" },
  { to: "/contact", label: "Contact" },
]

/**
 * Has the page scrolled far enough for the nav to sit on its own cream bar? On the home page
 * that is as soon as it leaves the very top; every other page always has it.
 */
function useNavBar() {
  const [on, setOn] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    const check = () => {
      setOn(pathname === "/" ? window.scrollY > 1 : true)
    }
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
    }
  }, [pathname])
  return on
}

export function Nav() {
  const [open, setOpen] = useState(false)
  const bar = useNavBar() && !open
  // without its bar the nav is always over the hero photo
  const light = open || !bar
  const go = useGo()

  return (
    <>
      <Menu open={open} close={() => setOpen(false)} />
      <header
        {...locked("The menu is shared by every page, so it is not edited here.")}
        className={`pointer-events-none fixed inset-x-0 top-[5px] z-50 flex items-center justify-between px-6 transition-[color,padding] duration-500 md:px-12 ${
          bar ? "py-3" : "py-5"
        } ${light ? "text-cream" : "text-red"}`}
      >
        {/* the cream bar, with a soft shadow, once the page has scrolled */}
        <span
          aria-hidden
          className={`absolute inset-x-0 -top-[5px] bottom-0 bg-cream shadow-[0_8px_24px_-14px_rgba(76,28,15,0.55)] transition-opacity duration-500 ${
            bar ? "opacity-100" : "opacity-0"
          }`}
        />
        <TLink to="/" onClick={() => setOpen(false)} className="pointer-events-auto relative">
          <Logo variant="icon" className="w-12 md:w-14" />
        </TLink>
        <div className="pointer-events-auto relative flex items-center gap-4">
          <button
            data-cuelume-tap=""
            onClick={() => {
              setOpen(false)
              go("/contact")
            }}
            className={buttonClass(open || !bar ? "cream" : "red", "lg", "-skew-x-[10deg]")}
          >
            <ButtonInner tone={open || !bar ? "cream" : "red"} size="lg" arrow={false}>
              {/* the block and its corner marks lean; the word stays upright */}
              <span className="inline-block skew-x-[10deg]">Contact</span>
            </ButtonInner>
          </button>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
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

/**
 * The phone number, always in the bottom right corner: a cream parallelogram with a dark brown
 * outline, so it stands out on cream, red and photos alike. Its contents stay upright.
 */
export function CallNow() {
  return (
    <div
      {...locked("The phone number is shared by every page, so it is not edited here.")}
      className="fixed bottom-5 right-6 z-[55] -skew-x-[10deg] border-2 border-dirt bg-cream py-1.5 pl-3 pr-4 text-dirt shadow-[0_12px_28px_rgba(76,28,15,0.35)] md:bottom-7 md:right-12 md:py-2.5 md:pl-4 md:pr-6"
    >
      <div className="inline-flex skew-x-[10deg] items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.08em] md:gap-4 md:text-[13px] md:tracking-[0.2em]">
        <span className="grid h-8 w-8 shrink-0 -skew-x-[10deg] place-items-center bg-dirt text-cream">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 skew-x-[10deg]" aria-hidden>
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z" />
          </svg>
        </span>
        {contact.phone}
      </div>
    </div>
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
    // the menu wipes away while the page makes its exit, rather than one after the other
    close()
    go(to)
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
        className="grain invisible fixed inset-x-0 top-0 z-40 flex max-h-[100svh] flex-col overflow-y-auto overscroll-contain bg-red-bright px-6 pb-20 pt-24 text-cream md:pt-28 md:h-[60vh] md:max-h-none md:min-h-[560px] md:justify-end md:overflow-visible md:px-12 md:pb-10"
      >
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          <ul className="md:col-span-5">
            {pages.map((p) => (
              <li key={p.to}>
                <button onClick={() => nav(p.to)} className="group text-left">
                  <span className="rise">
                    <span className="font-display text-[2rem] uppercase leading-[1.05] transition-opacity duration-300 group-hover:opacity-60 md:text-5xl">
                      {p.label}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-2 gap-x-5 md:col-span-4 md:block">
            {services.map((s) => (
              <li key={s.slug}>
                <button onClick={() => nav(`/services/${s.slug}`)} className="group text-left">
                  <span className="rise">
                    <span className="py-1 text-base leading-snug transition-opacity duration-300 group-hover:opacity-60 md:py-0 md:text-lg md:leading-8">
                      {s.name}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div
            data-menu-fade
            className="flex flex-col justify-end gap-1 text-sm opacity-80 md:col-span-3"
          >
            <p>{contact.phone}</p>
            <p>{contact.email}</p>
            <p>{contact.address}</p>
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------- roof pitch cursor ---------- */

/** Rise over a run of 12: a low roof at rest, a steep one over anything clickable. */
const LOW = 4
const STEEP = 12

export function Cursor() {
  const mark = useRef<HTMLDivElement>(null)
  const roof = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const [fine, setFine] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)")
    setFine(mq.matches)
  }, [])

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add("has-cursor")
    let last: PointerEvent | null = null
    let recheck = 0
    const pitch = { rise: LOW, goal: LOW }
    const [left, right] = roof.current!.querySelectorAll("line")
    const drawRoof = () => {
      const deg = (Math.atan2(pitch.rise, 12) * 180) / Math.PI
      right.setAttribute("transform", `rotate(${deg})`)
      left.setAttribute("transform", `rotate(${180 - deg})`)
      label.current!.textContent = `${Math.round(pitch.rise)}/12`
    }
    drawRoof()
    const paint = () => {
      if (!last) return
      const el = document.elementFromPoint(last.clientX, last.clientY)
      const { color, interactive } = contrastAt(el)
      gsap.to(roof.current, { color, duration: 0.3, overwrite: "auto" })
      const goal = interactive ? STEEP : LOW
      if (goal !== pitch.goal) {
        pitch.goal = goal
        gsap.to(pitch, { rise: goal, duration: 0.35, ease: "power3.out", overwrite: true, onUpdate: drawRoof })
      }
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
      // straight to the pointer, roof and dot as one, with nothing trailing
      mark.current!.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      gsap.to(mark.current, { opacity: 1, duration: 0.3, overwrite: "auto" })
      paint()
      // hovered buttons swap colours over ~500ms; look again once that settles
      clearTimeout(recheck)
      recheck = window.setTimeout(paint, 550)
    }
    const leave = () => gsap.to(mark.current, { opacity: 0, duration: 0.3 })
    window.addEventListener("pointermove", move)
    window.addEventListener("scroll", paint, { passive: true })
    document.addEventListener("pointerleave", leave)
    return () => {
      clearTimeout(recheck)
      gsap.killTweensOf(pitch)
      document.documentElement.classList.remove("has-cursor")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", paint)
      document.removeEventListener("pointerleave", leave)
    }
  }, [fine])

  if (!fine) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      {/* a roof peak with the dot at its tip, exactly on the pointer. The rafters stop at the dot
          rather than crossing it; red, or cream over red and photos, so they always show */}
      <div ref={mark} className="absolute left-0 top-0 opacity-0">
        <div ref={roof} className="text-red">
          <svg
            viewBox="-0.5 -0.5 1 1"
            className="absolute left-0 top-0 h-px w-px overflow-visible"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <line x1="9.5" x2="40" />
            <line x1="9.5" x2="40" />
          </svg>
          <span
            ref={label}
            className="absolute left-0 top-[19px] -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold leading-none tabular-nums"
          />
        </div>
        <div
          ref={dot}
          className="absolute -left-[5px] -top-[5px] h-[11px] w-[11px] rounded-full border border-red"
        />
      </div>
    </div>
  )
}

const RED = "#930001"
const CREAM = "#e5d79a"
const INTERACTIVE = "a, button, input, select, textarea, label, [role=button], [role=slider]"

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
    if (editing) return
    const r = root.current!
    gsap.fromTo(
      r.querySelectorAll("[data-ruler-x]"),
      { scaleX: 0 },
      { scaleX: 1, duration: 1.6, ease: "expo.inOut", delay: 0.2 },
    )
    gsap.fromTo(
      r.querySelectorAll("[data-ruler-y]"),
      { scaleY: 0 },
      { scaleY: 1, duration: 1.6, ease: "expo.inOut", delay: 0.35 },
    )
    gsap.fromTo(
      r.querySelectorAll("[data-corner]"),
      { opacity: 0, rotate: -90 },
      { opacity: 1, rotate: 0, duration: 1, ease, delay: 1.2, stagger: 0.08 },
    )
  }, [])
  // each tick is a dark line with a cream one beside it, so it shows on cream and on the reds
  const tick = "rgb(114 0 0 / 0.28)"
  const lit = "rgb(229 215 154 / 0.3)"
  const ticksX = `repeating-linear-gradient(to right, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 10px)`
  const ticksY = `repeating-linear-gradient(to bottom, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 10px)`
  const major = (d: string) =>
    `repeating-linear-gradient(to ${d}, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 100px)`
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden md:block">
      <div
        data-ruler-x
        className="absolute left-6 right-6 top-2 h-3 origin-left"
        style={{
          backgroundImage: `${major("right")}, ${ticksX}`,
          backgroundSize: "100% 12px, 100% 6px",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 0 3px",
        }}
      />
      <div
        data-ruler-x
        className="absolute bottom-2 left-6 right-6 h-3 origin-right"
        style={{
          backgroundImage: `${major("right")}, ${ticksX}`,
          backgroundSize: "100% 12px, 100% 6px",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 0 3px",
        }}
      />
      <div
        data-ruler-y
        className="absolute bottom-6 left-2 top-6 w-3 origin-top"
        style={{
          backgroundImage: `${major("bottom")}, ${ticksY}`,
          backgroundSize: "12px 100%, 6px 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 3px 0",
        }}
      />
      <div
        data-ruler-y
        className="absolute bottom-6 right-2 top-6 w-3 origin-bottom"
        style={{
          backgroundImage: `${major("bottom")}, ${ticksY}`,
          backgroundSize: "12px 100%, 6px 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 3px 0",
        }}
      />
      {["left-1 top-1", "right-1 top-1", "bottom-1 left-1", "bottom-1 right-1"].map((pos) => (
        <span
          key={pos}
          data-corner
          className={`absolute ${pos} grid h-4 w-4 place-items-center text-red/50 drop-shadow-[1px_1px_0_rgb(229_215_154/0.35)]`}
        >
          <span className="absolute h-px w-3 bg-current" />
          <span className="absolute h-3 w-px bg-current" />
        </span>
      ))}
    </div>
  )
}

/* ---------- arrows and back links ---------- */

export function Arrow({
  dir = "right",
  className = "",
}: {
  dir?: "right" | "left"
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 20 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={`h-3 w-5 ${dir === "left" ? "rotate-180" : ""} ${className}`}
      aria-hidden
    >
      <path d="M0 6h18M13 1l5 5-5 5" />
    </svg>
  )
}

/** Text link back to a listing page, its arrow nudging left on hover. */
export function BackLink({
  to,
  children,
  className = "",
}: {
  to: string
  children: ReactNode
  className?: string
}) {
  return (
    <TLink
      to={to}
      className={`group inline-flex items-center gap-3 text-sm opacity-80 transition-opacity hover:opacity-100 ${className}`}
    >
      <Arrow
        dir="left"
        className="transition-transform duration-500 group-hover:-translate-x-1.5"
      />
      {children}
    </TLink>
  )
}

/* ---------- boxed info grid, like a title block on a drawing ---------- */

export type Info = {
  /** Set when the site editor can change this fact. */
  id?: string
  label: string
  value: ReactNode
  accent?: boolean
  wide?: boolean
}

/**
 * Short facts in ruled boxes: small spaced capitals for the label, the value under it. The
 * frame's lines run a little past its corners, as on a drafting sheet. `tone` is the background
 * it sits on.
 */
export function InfoGrid({
  items,
  cols = 2,
  tone = "light",
  valueClassName = "text-[min(1rem,3.9vw)] uppercase tracking-[0.06em] md:text-lg md:tracking-[0.12em]",
  className = "",
}: {
  items: Info[]
  cols?: 2 | 4
  tone?: "light" | "dark"
  valueClassName?: string
  className?: string
}) {
  const rule = tone === "dark" ? "border-cream/25" : "border-red-deep/20"
  const line = tone === "dark" ? "bg-cream/25" : "bg-red-deep/20"
  const accent = tone === "dark" ? "font-semibold" : "text-red"
  return (
    <div data-reveal className={`relative ${className}`}>
      <span className={`absolute -left-3 -right-3 top-0 h-px ${line}`} />
      <span className={`absolute -left-3 -right-3 bottom-0 h-px ${line}`} />
      <span className={`absolute -bottom-3 -top-3 left-0 w-px ${line}`} />
      <span className={`absolute -bottom-3 -top-3 right-0 w-px ${line}`} />
      <dl
        className={`grid overflow-hidden ${cols === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2"}`}
      >
        {items.map((it) => (
          <div
            key={it.id ?? it.label}
            className={`-ml-px -mt-px border-l border-t ${rule} px-4 py-5 sm:px-5 md:px-7 md:py-6 ${it.wide ? "col-span-2" : ""}`}
          >
            <dt
              {...(it.id && edit(`${it.id}.label`, "line"))}
              className={`text-[11px] uppercase tracking-[0.22em] ${tone === "dark" ? "" : "opacity-60"}`}
            >
              {it.label}
            </dt>
            <dd
              {...(it.id && edit(`${it.id}.value`, "line"))}
              className={`mt-2 ${valueClassName} ${it.accent ? accent : ""}`}
            >
              {it.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
