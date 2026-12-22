import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react"
import { useLocation, useNavigate } from "react-router"
import { editing } from "./editing"

gsap.registerPlugin(ScrollTrigger)

export const ease = "expo.out"

let lenis: Lenis | null = null

export function useSmoothScroll() {
  useEffect(() => {
    if (editing) return
    lenis = new Lenis({ lerp: 0.1 })
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

/** Smooth-scroll so the element sits `offset` px below the top of the screen. */
export function scrollToElement(el: HTMLElement, offset = 120) {
  if (lenis) lenis.scrollTo(el, { offset: -offset })
  else
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - offset,
      behavior: "smooth",
    })
}

/** Moves the page straight to a scroll position, including on a page that has only just appeared. */
function jumpTo(y: number) {
  window.scrollTo(0, y)
  lenis?.resize()
  lenis?.scrollTo(y, { immediate: true, force: true })
}

export function setScrollLocked(locked: boolean) {
  if (locked) lenis?.stop()
  else lenis?.start()
}

/* ---------- page transitions ---------- */

/** Starts the page transition; false when one is already running (or it only scrolled to the top). */
type Go = (to: string) => boolean
const TransitionCtx = createContext<Go>(() => false)
let busy = false

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const go = useCallback<Go>(
    (to) => {
      if (busy) return false
      if (to === pathname) {
        lenis?.scrollTo(0)
        return false
      }
      busy = true
      if (to === LISTING) liftBack()
      const items = visibleExitTargets()
      gsap.to(items, {
        opacity: 0,
        y: -24,
        duration: 0.45,
        ease: "power2.in",
        // quicker when an image is waiting to fly back, so it isn't left hanging
        stagger: returning ? { amount: 0.15 } : { each: 0.05, from: "start" },
        onComplete: () => {
          navigate(to)
          busy = false
        },
      })
      return true
    },
    [navigate, pathname],
  )
  return <TransitionCtx.Provider value={go}>{children}</TransitionCtx.Provider>
}

/* Everything inside <main> marked as a block, limited to what is on screen, in reading order. */
function visibleExitTargets() {
  const main = document.querySelector("main")
  if (!main) return []
  const all = Array.from(main.querySelectorAll<HTMLElement>(".rise, [data-reveal], [data-exit]"))
  const vh = window.innerHeight
  const onScreen = all.filter((el) => {
    const r = el.getBoundingClientRect()
    return r.bottom > 0 && r.top < vh
  })
  return onScreen.length ? onScreen : [main]
}

export function useGo() {
  return useContext(TransitionCtx)
}

/** In-site link that plays the page transition. Silent: only buttons click (see LinkButton). */
export function TLink({
  to,
  onClick,
  ...props
}: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useGo()
  // the site editor can point a button at another site, a phone number or an email address
  if (!to.startsWith("/")) {
    const site = to.startsWith("https://")
    return (
      <a
        href={to}
        onClick={onClick}
        {...(site && { target: "_blank", rel: "noreferrer" })}
        {...props}
      />
    )
  }
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e)
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return
        e.preventDefault()
        go(to)
      }}
      {...props}
    />
  )
}

/* ---------- shared image morph between pages ---------- */

type Box = { left: number; top: number; width: number; height: number }
let morph: { clone: HTMLImageElement; done: Promise<void>; owner?: object } | null = null

/** Where a service page puts its image: the left half on wide screens, the top on narrow ones. */
export function serviceImageBox(): Box {
  const w = window.innerWidth
  const h = window.innerHeight
  return w >= 768
    ? { left: 0, top: 0, width: w / 2, height: h }
    : { left: 0, top: 0, width: w, height: h * 0.6 }
}

/** A copy of an image, held above the page at the given spot on screen. */
function floatingCopy(img: HTMLImageElement, at: Box) {
  const clone = img.cloneNode() as HTMLImageElement
  clone.removeAttribute("class")
  clone.removeAttribute("style")
  Object.assign(clone.style, {
    position: "fixed",
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    objectFit: "cover",
    zIndex: "45",
    pointerEvents: "none",
  })
  document.body.appendChild(clone)
  return clone
}

/* The way back: leaving a service page for the listing, its image flies into its own card there. */
const LISTING = "/services"
let returning: { clone: HTMLImageElement; slug: string; from: Box; finish: () => void } | null =
  null
/** How far down the listing was when a card was opened, to come back to the same view. */
let leftAt = 0

/** Lifts the open service page's image off the page, ready to land once the listing is up. */
function liftBack() {
  const img = document.querySelector<HTMLImageElement>("img[data-morph-slug]")
  if (!img || returning) return
  // it may still be on its way in, in which case it turns round from wherever it has got to
  const r = (morph?.clone ?? img.parentElement!).getBoundingClientRect()
  if (morph) {
    gsap.killTweensOf(morph.clone)
    morph.clone.remove()
    morph = null
  }
  // when scrolled out of sight it comes in from just above the screen
  const from = {
    left: r.left,
    top: Math.max(r.top, -r.height),
    width: r.width,
    height: r.height,
  }
  const clone = floatingCopy(img, from)
  img.style.visibility = "hidden"
  returning = {
    clone,
    slug: img.dataset.morphSlug!,
    from,
    finish: () => {
      clone.remove()
      returning = null
    },
  }
}

/** Scrolls the new listing to the card and flies the image into it. False if none is on its way. */
function landBack() {
  const flight = returning
  if (!flight) return false
  const img = document.querySelector<HTMLImageElement>(`[data-morph-card="${flight.slug}"]`)
  if (!img) {
    flight.finish()
    return false
  }
  const frame = img.parentElement!
  const card = frame.closest("[data-reveal]")
  // where the image will rest, leaving out the card's own rise into place
  const rest = () => {
    const r = frame.getBoundingClientRect()
    const rise = card ? Number(gsap.getProperty(card, "y")) : 0
    return { left: r.left, top: r.top - rise, width: r.width, height: r.height }
  }
  const at = rest()
  const top = at.top + window.scrollY
  const inView = top - leftAt > 90 && top + at.height - leftAt < window.innerHeight
  jumpTo(inView ? leftAt : Math.max(0, top + at.height / 2 - window.innerHeight / 2))

  img.style.visibility = "hidden"
  const { clone, from } = flight
  const state = { p: 0 }
  const started = performance.now()
  // aims at the card afresh every frame, so scrolling meanwhile doesn't throw it off
  const follow = () => {
    if (returning !== flight || !img.isConnected) return flight.finish()
    const to = rest()
    for (const k of ["left", "top", "width", "height"] as const)
      clone.style[k] = `${from[k] + (to[k] - from[k]) * state.p}px`
    // hand over once the card around it has faded in, or the picture would dip
    const shown = !card || Number(gsap.getProperty(card, "opacity")) > 0.99
    if (state.p === 1 && (shown || performance.now() - started > 4000)) flight.finish()
  }
  flight.finish = () => {
    gsap.ticker.remove(follow)
    gsap.killTweensOf(state)
    img.style.visibility = ""
    clone.remove()
    if (returning === flight) returning = null
  }
  gsap.to(state, { p: 1, duration: 1, ease: "power3.inOut" })
  gsap.ticker.add(follow)
  return true
}

/**
 * Link whose image flies to where the next page shows it while the page changes underneath.
 * The image is cloned above the page, so it keeps moving through the exit and the new page's
 * entrance; the next page picks it up with useMorphTarget.
 */
export function MorphLink({
  to,
  landAt,
  ...props
}: { to: string; landAt: () => Box } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const go = useGo()
  return (
    <a
      href={to}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        const img = e.currentTarget.querySelector("img")
        if (!go(to) || !img) return
        returning?.finish()
        if (window.location.pathname === LISTING) leftAt = window.scrollY
        const clone = floatingCopy(img, img.getBoundingClientRect())
        img.style.visibility = "hidden"
        const end = landAt()
        const done = new Promise<void>((resolve) =>
          gsap.to(clone, {
            left: end.left,
            top: end.top,
            width: end.width,
            height: end.height,
            duration: 1.1,
            ease: "expo.inOut",
            onComplete: resolve,
          }),
        )
        morph = { clone, done }
      }}
      {...props}
    />
  )
}

/**
 * The image a MorphLink flies to. If one is on its way it lands here and hands over; otherwise
 * (a direct visit, or the back button) the image simply fades in. Mark the image with
 * data-morph-slug, and its card's image on the listing with data-morph-card, for the way back.
 */
export function useMorphTarget() {
  const ref = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const img = ref.current
    if (!img) return
    const incoming = morph
    // the browser's back button skips the page transition: this is the last look at the image
    const liftOnBack = () => {
      if (window.location.pathname === LISTING) liftBack()
    }
    if (!incoming) {
      gsap.fromTo(
        img,
        { opacity: 0, scale: 1.06 },
        { opacity: 1, scale: 1, duration: 1.4, ease, delay: 0.1 },
      )
      return liftOnBack
    }
    img.style.opacity = "0"
    // React may run this twice in development: only the latest run hands over
    const token = {}
    incoming.owner = token
    incoming.done.then(() => {
      if (incoming.owner !== token) return
      morph = null
      // settle onto the real image's box in case the layout differs from the guess
      const r = img.getBoundingClientRect()
      gsap.to(incoming.clone, {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
        duration: 0.3,
        ease: "power2.out",
        onComplete: () => {
          img.style.opacity = "1"
          incoming.clone.remove()
        },
      })
    })
    return () => {
      liftOnBack()
      setTimeout(() => {
        // the page really went away before the image landed
        if (incoming.owner === token && !img.isConnected) {
          incoming.clone.remove()
          if (morph === incoming) morph = null
        }
      }, 100)
    }
  }, [])
  return ref
}

/* ---------- per-page motion: rises, reveals, counters, parallax ---------- */

export function useScrollToTopOnRoute() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (!landBack()) jumpTo(0)
  }, [pathname])
}

/**
 * Wire up every motion attribute inside the page root. Runs once per page mount.
 * - .rise > span       text lines rise from their baseline
 * - [data-reveal]      blocks fade and lift in
 * - [data-count]       numbers count up
 * - [data-parallax]    elements drift at a speed relative to scroll
 * - [data-parallax-in] elements rise by N px into place as their section arrives
 * - [data-stagger]     items marked [data-stagger-item] rise in turn; [data-line] rules draw in
 * Things that enter together are staggered in DOM order.
 */
export function usePageMotion() {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = root.current
    if (!el || editing) return
    const ctx = gsap.context(() => {
      const q = <T extends Element = HTMLElement>(s: string) =>
        Array.from(el.querySelectorAll<T & HTMLElement>(s))

      // parallax first so trigger positions account for it
      q("[data-parallax]").forEach((p) => {
        const speed = parseFloat(p.dataset.parallax || "0.15")
        gsap.fromTo(
          p,
          { yPercent: -speed * 50 },
          {
            yPercent: speed * 50,
            ease: "none",
            scrollTrigger: {
              trigger: p.parentElement ?? p,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        )
      })

      // a pinned section can't drift while held, so it rises into place as it arrives instead
      q("[data-parallax-in]").forEach((p) => {
        const by = parseFloat(p.dataset.parallaxIn || "80")
        gsap.fromTo(
          p,
          { y: by },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: p.parentElement ?? p,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          },
        )
      })

      const rises = q(".rise > span")
      const reveals = q("[data-reveal]")
      gsap.set(rises, { yPercent: 110 })
      gsap.set(reveals, { opacity: 0, y: 40 })
      gsap.set(q("[data-line]"), { scaleX: 0 })

      // lists whose items rise one after another, in order, once the list arrives
      q("[data-stagger]").forEach((box) => {
        const step = parseFloat(box.dataset.stagger || "0.06")
        const items = Array.from(box.querySelectorAll<HTMLElement>("[data-stagger-item]"))
        ScrollTrigger.create({
          trigger: box,
          start: "top 88%",
          once: true,
          onEnter: () =>
            items.forEach((it, i) => {
              // items past the first screenful are out of view in their scroller; bring them in together
              const delay = 0.2 + Math.min(i, 16) * step
              gsap.to(it.querySelectorAll(".rise > span"), {
                yPercent: 0,
                duration: 1,
                ease,
                delay,
                stagger: 0.04,
              })
              gsap.to(it.querySelectorAll("[data-line]"), { scaleX: 1, duration: 1.2, ease, delay })
            }),
        })
      })

      const inStagger = (t: Element) => !!t.parentElement?.closest("[data-stagger]")
      const targets = [...q(".rise"), ...reveals]
        .filter((t) => !inStagger(t))
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      ScrollTrigger.batch(targets, {
        // anything already on the first screen comes in on load, even right at its bottom edge
        start: (self) =>
          self.trigger!.getBoundingClientRect().top + window.scrollY < window.innerHeight
            ? "top 150%"
            : "top 88%",
        once: true,
        onEnter: (batch) => {
          batch.forEach((t, i) => {
            const delay = 0.15 + i * 0.09
            if (t.classList.contains("rise")) {
              gsap.to(t.firstElementChild, { yPercent: 0, duration: 1.1, ease, delay })
            } else {
              gsap.to(t, { opacity: 1, y: 0, duration: 1.1, ease, delay })
            }
          })
        },
      })

      q("[data-count]").forEach((n, i) => {
        const obj = { p: 0 }
        n.textContent = "0"
        gsap.to(obj, {
          p: 1,
          duration: 2,
          ease: "power3.out",
          delay: 0.2 + i * 0.12,
          scrollTrigger: { trigger: n, start: "top 88%", once: true },
          // read as it goes, since the wording can change under it; ends exactly as written
          onUpdate: () => {
            const end = n.dataset.count ?? "0"
            const v = parseFloat(end.replaceAll(",", "")) || 0
            const places = end.split(".")[1]?.length ?? 0
            n.textContent =
              obj.p === 1
                ? end
                : (v * obj.p).toLocaleString("en-US", {
                    minimumFractionDigits: places,
                    maximumFractionDigits: places,
                    useGrouping: end.includes(","),
                  })
          },
        })
      })
    }, el)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => ctx.revert()
  }, [])
  return root
}

/** One line of text that rises from its baseline. */
export function Rise({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`rise ${className}`}>
      <span>{children}</span>
    </span>
  )
}

/* what a title's faded copies fade towards: the background behind it */
const echoOn = {
  cream: "[--echo-on:var(--color-cream)]",
  red: "[--echo-on:var(--color-red-bright)]",
  minor: "[--echo-on:var(--color-red)]",
}

/**
 * A large title in capitals with faded copies fanned out above and below it. It rises in as one
 * word, the copies slide out from behind it, and hovering spreads them wider (see .echo). Each
 * line of `text` rises in turn. `on` is the background, which the copies fade into.
 */
export function EchoTitle({
  as: Tag = "h1",
  text,
  on = "cream",
  className = "",
  ...props
}: { as?: "h1" | "h2"; text: string; on?: keyof typeof echoOn } & ComponentProps<"h1">) {
  const title = useRef<HTMLHeadingElement>(null)
  const [fanned, setFanned] = useState(editing)
  useEffect(() => {
    if (editing) return
    let timer = 0
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        // once the title itself has risen into place
        timer = window.setTimeout(() => setFanned(true), 1000)
      },
      { rootMargin: "0px 0px -12% 0px" },
    )
    seen.observe(title.current!)
    return () => {
      seen.disconnect()
      clearTimeout(timer)
    }
  }, [])
  return (
    <Tag
      ref={title}
      data-fanned={fanned}
      className={`echo font-display uppercase ${echoOn[on]} ${className}`}
      {...props}
    >
      <span aria-hidden data-exit className="echo-copies">
        {[-2, 2, -1, 1].map((step) => (
          <span key={step} style={{ "--step": step } as CSSProperties}>
            {text}
          </span>
        ))}
      </span>
      {text.split("\n").map((line, i) => (
        <Rise key={i}>{line || "\u00a0"}</Rise>
      ))}
    </Tag>
  )
}
