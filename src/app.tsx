import { bind, play } from "cuelume"
import { useEffect } from "react"
import { Route, Routes, useLocation } from "react-router"
import { Admin } from "./site/admin.tsx"
import { Contact } from "./site/contact.tsx"
import { Home } from "./site/home.tsx"
import { Rise, TransitionProvider, usePageMotion, useScrollToTopOnRoute, useSmoothScroll } from "./site/motion.tsx"
import { Cursor, Footer, LinkButton, Nav, Rulers } from "./site/shell.tsx"

function App() {
  useSmoothScroll()
  useEffect(() => {
    // every click on the site is a soft tactile click; chimes are kept for results (area check, form sent)
    document.body.dataset.cuelumeEmphasis = "subtle"
    document.body.dataset.cuelumeTheme = "mech"
    const unbind = bind()
    const unhover = bindHoverSounds()
    return () => {
      unbind()
      unhover()
    }
  }, [])
  return (
    <TransitionProvider>
      <Rulers />
      <Cursor />
      <Nav />
      <Pages />
    </TransitionProvider>
  )
}

function Pages() {
  const { pathname } = useLocation()
  useScrollToTopOnRoute()
  return (
    <main key={pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Placeholder />} />
      </Routes>
      <Footer />
    </main>
  )
}

/* Pages outside this build (about, services, past work, FAQ) land here for now. */
function Placeholder() {
  const root = usePageMotion()
  return (
    <div ref={root} className="flex min-h-[80svh] flex-col items-start justify-end gap-8 px-6 pb-24 md:px-12">
      <h1 className="font-display text-[2.625rem] md:text-[4.2rem]">
        <Rise>Coming soon</Rise>
      </h1>
      <div data-reveal>
        <LinkButton to="/">Back home</LinkButton>
      </div>
    </div>
  )
}

export default App

/**
 * A quiet tick whenever the pointer moves onto something clickable (requested; cuelume's own
 * guidance avoids hover sounds, so this is kept soft and rate-limited).
 */
function bindHoverSounds() {
  const CLICKABLE = "a[href], button:not(:disabled), select, [role=button]"
  let current: Element | null = null
  let last = 0
  const over = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    const el = (e.target as Element).closest?.(CLICKABLE) ?? null
    if (el === current) return
    current = el
    const now = performance.now()
    if (!el || now - last < 70) return
    last = now
    play("tap", { emphasis: "subtle", theme: "mech", volume: 0.3 })
  }
  document.addEventListener("pointerover", over)
  return () => document.removeEventListener("pointerover", over)
}
