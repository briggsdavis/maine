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
import { useCatalog } from "./catalog"
import { useDetails } from "./content"
import { edit, editing, locked } from "./editing"
import { useSections } from "./content"
import { ease, isEntering, setScrollLocked, TLink, useGo } from "./motion"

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
            strokeWidth="3.4"
            className={size === "sm" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]"}
            aria-hidden
          >
            <path d="M0 6h9M5 1.6 9.4 6 5 10.4" />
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
    <button data-cuelume-tap="" className={buttonClass(tone, size, className)} {...props}>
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
    <TLink data-cuelume-tap="" to={to} className={buttonClass(tone, size, className)} {...props}>
      <ButtonInner tone={tone} size={size} arrow={arrow}>
        {children}
      </ButtonInner>
    </TLink>
  )
}

/** The phone number, which phones can tap to call. */
export function PhoneLink({
  className = "",
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  const { phone } = useDetails()
  return (
    <a href={`tel:+1${phone.replace(/\D/g, "")}`} className={className}>
      {children ?? phone}
    </a>
  )
}

export function EmailLink({
  className = "",
  children,
}: {
  className?: string
  children?: ReactNode
}) {
  const { email } = useDetails()
  return (
    <a href={`mailto:${email}`} className={className}>
      {children ?? email}
    </a>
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

/** The menu's first column. Services and Contact head the other two. */
const menuPages = [
  ...pages.filter((p) => p.to !== "/services" && p.to !== "/contact"),
  { to: "/faq", label: "FAQ" },
]

/**
 * Has the page scrolled far enough for the nav to sit on its own cream bar? On the home page
 * that is as soon as it leaves the very top. Pages without the hero photo always have it.
 */
function useNavBar() {
  const [on, setOn] = useState(false)
  const { pathname } = useLocation()
  const { isOn } = useSections()
  const hero = pathname === "/" && (editing || isOn("hero"))
  useEffect(() => {
    const check = () => {
      setOn(hero ? window.scrollY > 1 : true)
    }
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
    }
  }, [hero])
  return on
}

export function Nav() {
  const { services } = useCatalog()
  const [open, setOpen] = useState(false)
  const bar = useNavBar() && !open
  // without its bar the nav is always over the hero photo
  const light = open || !bar
  const go = useGo()

  return (
    <>
      <Menu key={services.map((s) => s.slug).join()} open={open} close={() => setOpen(false)} />
      <header
        {...locked("The menu is shared by every page, so it is not edited here.")}
        className={`pointer-events-none fixed inset-x-0 top-[calc(var(--bar-h)+5px)] z-50 flex items-center justify-between px-6 transition-[color,padding] duration-500 md:px-12 ${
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
        <TLink
          data-enter=""
          to="/"
          onClick={() => setOpen(false)}
          className="pointer-events-auto relative"
        >
          <Logo variant="icon" className="w-12 md:w-14" />
        </TLink>
        <div className="pointer-events-auto relative flex items-center gap-4">
          <button
            data-enter=""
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
            data-enter=""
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
      data-call
      {...locked("The phone number is changed on the Contact page.")}
      className="fixed bottom-5 right-6 z-[55] -skew-x-[10deg] border-2 border-dirt bg-cream py-1.5 pl-3 pr-4 text-dirt shadow-[0_12px_28px_rgba(76,28,15,0.35)] md:bottom-7 md:right-12 md:py-2.5 md:pl-4 md:pr-6"
    >
      <div className="inline-flex skew-x-[10deg] items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.08em] md:gap-4 md:text-[13px] md:tracking-[0.2em]">
        <span className="grid h-8 w-8 shrink-0 -skew-x-[10deg] place-items-center bg-dirt text-cream">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 skew-x-[10deg]"
            aria-hidden
          >
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z" />
          </svg>
        </span>
        {/* the whole badge is the link */}
        <PhoneLink className="after:absolute after:-inset-y-2 after:-left-16 after:-right-6" />
      </div>
    </div>
  )
}

function Menu({ open, close }: { open: boolean; close: () => void }) {
  const contact = useDetails()
  const { services } = useCatalog()
  const panel = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  useLayoutEffect(() => {
    const p = panel.current!
    const lines = p.querySelectorAll(".rise > span")
    if (first.current) {
      first.current = false
      gsap.set(p, { yPercent: -101 })
      gsap.set(lines, { yPercent: 110 })
      return
    }
    setScrollLocked(open)
    gsap.killTweensOf([p, lines])
    if (open) {
      gsap.set(p, { visibility: "visible" })
      gsap.to(p, { yPercent: 0, duration: 0.9, ease: "expo.inOut" })
      // the three columns come in side by side, each from its top line down
      p.querySelectorAll("[data-column]").forEach((column) =>
        gsap.to(column.querySelectorAll(".rise > span"), {
          yPercent: 0,
          duration: 1,
          ease,
          stagger: 0.035,
          delay: 0.55,
        }),
      )
    } else {
      gsap.to(lines, { yPercent: -110, duration: 0.35, ease: "power2.in", stagger: 0.01 })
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
        className="grain invisible fixed inset-x-0 top-0 z-40 flex max-h-[100svh] flex-col overflow-y-auto overscroll-contain bg-red-bright px-6 pb-20 pt-[calc(6rem+var(--bar-h))] text-cream md:pt-[calc(7rem+var(--bar-h))] md:h-[60vh] md:max-h-none md:min-h-[560px] md:justify-end md:overflow-visible md:px-12 md:pb-10"
      >
        <div className="grid gap-7 md:grid-cols-[1.25fr_1fr_1fr] md:gap-8 lg:gap-12">
          <ul data-column>
            {menuPages.map((p) => (
              <li key={p.to}>
                <TLink to={p.to} onClick={close} className="group block w-fit text-left">
                  <MenuTitle>{p.label}</MenuTitle>
                </TLink>
              </li>
            ))}
          </ul>
          <div data-column>
            <TLink to="/services" onClick={close} className="group block w-fit text-left">
              <MenuTitle>Services</MenuTitle>
            </TLink>
            <ul className="mt-2 grid grid-cols-2 gap-x-5 md:mt-3 md:block">
              {services.map((s) => (
                <li key={s.slug}>
                  <TLink
                    to={`/services/${s.slug}`}
                    onClick={close}
                    className="group block w-fit text-left"
                  >
                    <MenuItem>{s.name}</MenuItem>
                  </TLink>
                </li>
              ))}
            </ul>
          </div>
          <div data-column>
            <TLink to="/contact" onClick={close} className="group block w-fit text-left">
              <MenuTitle>Contact</MenuTitle>
            </TLink>
            <ul className="mt-2 md:mt-3">
              <li>
                <PhoneLink className="group block w-fit">
                  <MenuItem>{contact.phone}</MenuItem>
                </PhoneLink>
              </li>
              <li>
                <EmailLink className="group block w-fit">
                  <MenuItem>{contact.email}</MenuItem>
                </EmailLink>
              </li>
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group block w-fit"
                >
                  <MenuItem>{contact.address}</MenuItem>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}

/** A page's name in the menu, in large letters. Its link is the `group` around it. */
function MenuTitle({ children }: { children: ReactNode }) {
  return (
    <span className="rise">
      <span className="font-display text-[2rem] uppercase leading-[1.1] transition-opacity duration-300 group-hover:opacity-60 md:text-[min(3rem,3.7vw)]">
        {children}
      </span>
    </span>
  )
}

/** A line under one of the menu's titles. */
function MenuItem({ children }: { children: ReactNode }) {
  return (
    <span className="rise">
      <span className="py-1 text-base leading-snug transition-opacity duration-300 group-hover:opacity-60 md:text-sm lg:text-lg lg:leading-snug">
        {children}
      </span>
    </span>
  )
}

/* ---------- crosshair cursor ---------- */

export function Cursor() {
  const mark = useRef<HTMLDivElement>(null)
  const cross = useRef<HTMLDivElement>(null)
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
    const paint = () => {
      if (!last) return
      const el = document.elementFromPoint(last.clientX, last.clientY)
      const { color, interactive } = contrastAt(el)
      gsap.to(cross.current, { color, duration: 0.3, overwrite: "auto" })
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
      // straight to the pointer, crosshair and dot as one, with nothing trailing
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
      document.documentElement.classList.remove("has-cursor")
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", paint)
      document.removeEventListener("pointerleave", leave)
    }
  }, [fine])

  if (!fine) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      {/* four short ticks, about a centimetre long, that stop at the circle rather than crossing
          it; red, or cream over red and photos, so they always show */}
      <div ref={mark} className="absolute left-0 top-0 opacity-0">
        {/* the ticks are 1px wide, so the circle is an odd 11px to share their exact centre */}
        <div ref={cross} className="text-red">
          <div className="absolute -left-[38px] top-0 h-px w-[29px] bg-current" />
          <div className="absolute left-[10px] top-0 h-px w-[29px] bg-current" />
          <div className="absolute -top-[38px] left-0 h-[29px] w-px bg-current" />
          <div className="absolute left-0 top-[10px] h-[29px] w-px bg-current" />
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
    // on the home page the hero's entrance fades them in
    if (editing || isEntering()) return
    gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.9, delay: 0.3 })
  }, [])
  // each tick is a dark line with a cream one beside it, so it shows on cream and on the reds
  const tick = "rgb(114 0 0 / 0.28)"
  const lit = "rgb(229 215 154 / 0.3)"
  const ticksX = `repeating-linear-gradient(to right, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 10px)`
  const ticksY = `repeating-linear-gradient(to bottom, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 10px)`
  const major = (d: string) =>
    `repeating-linear-gradient(to ${d}, ${tick} 0 1px, ${lit} 1px 2px, transparent 2px 100px)`
  return (
    <div
      ref={root}
      data-rulers
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 hidden md:block"
    >
      <div
        className="absolute left-6 right-6 top-2 h-3 origin-left"
        style={{
          backgroundImage: `${major("right")}, ${ticksX}`,
          backgroundSize: "100% 12px, 100% 6px",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 0 3px",
        }}
      />
      <div
        className="absolute bottom-2 left-6 right-6 h-3 origin-right"
        style={{
          backgroundImage: `${major("right")}, ${ticksX}`,
          backgroundSize: "100% 12px, 100% 6px",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 0 3px",
        }}
      />
      <div
        className="absolute bottom-6 left-2 top-6 w-3 origin-top"
        style={{
          backgroundImage: `${major("bottom")}, ${ticksY}`,
          backgroundSize: "12px 100%, 6px 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0, 3px 0",
        }}
      />
      <div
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
      viewBox="0 0 26 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="5.6"
      className={`h-6 w-[31px] ${dir === "left" ? "rotate-180" : ""} ${className}`}
      aria-hidden
    >
      <path d="M0 10h20M13 2.5 20.5 10 13 17.5" />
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
  /** Why the value itself cannot be changed there. */
  fixed?: string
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
  cols?: 2 | 3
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
        className={`grid overflow-hidden ${cols === 3 ? "grid-cols-2 md:grid-cols-3" : "grid-cols-2"}`}
      >
        {items.map((it) => (
          <div
            key={it.id ?? it.label}
            className={`-ml-px -mt-px border-l border-t ${rule} px-4 py-5 sm:px-5 md:px-7 md:py-6 ${it.wide ? (cols === 3 ? "col-span-2 md:col-span-1" : "col-span-2") : ""}`}
          >
            <dt
              {...(it.id && edit(`${it.id}.label`, "line"))}
              className={`text-[11px] uppercase tracking-[0.22em] ${tone === "dark" ? "" : "opacity-60"}`}
            >
              {it.label}
            </dt>
            <dd
              {...(it.fixed ? locked(it.fixed) : it.id && edit(`${it.id}.value`, "line"))}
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
