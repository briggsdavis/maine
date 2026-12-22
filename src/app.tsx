import { bind, play } from "cuelume"
import { useEffect } from "react"
import { Route, Routes, useLocation } from "react-router"
import { Admin } from "./site/admin.tsx"
import { ContentProvider, useContent } from "./site/content.tsx"
import { EditLayer } from "./site/edit-layer.tsx"
import { editing } from "./site/editing.ts"
import { Contact } from "./site/contact.tsx"
import { FaqPage } from "./site/faq.tsx"
import { Home } from "./site/home.tsx"
import { ServicePage, ServicesPage } from "./site/services.tsx"
import { ProjectPage, WorkPage } from "./site/work.tsx"
import { ServiceAreaPage } from "./site/service-area.tsx"
import {
  EchoTitle,
  TransitionProvider,
  usePageMotion,
  useScrollToTopOnRoute,
  useSmoothScroll,
} from "./site/motion.tsx"
import { Footer } from "./site/footer.tsx"
import { useTrackViews } from "./site/track.ts"
import { CallNow, Cursor, LinkButton, Nav, Rulers } from "./site/shell.tsx"

function App() {
  useSmoothScroll()
  const admin = useLocation().pathname.startsWith("/admin")
  useEffect(() => {
    if (editing) return
    // only buttons click (data-cuelume-tap); chimes are kept for results (area check, form sent)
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
      {admin ? (
        <Admin />
      ) : (
        <ContentProvider>
          <Rulers />
          {!editing && <Cursor />}
          <Nav />
          <CallNow />
          <Pages />
          {editing && <EditLayer />}
        </ContentProvider>
      )}
    </TransitionProvider>
  )
}

function Pages() {
  const { pathname } = useLocation()
  useScrollToTopOnRoute()
  useTrackViews()
  const { ready } = useContent()
  // wait a moment for edited wording rather than showing the old words and swapping them
  if (!ready && ["/", "/faq", "/contact"].includes(pathname))
    return <main className="min-h-svh" />
  return (
    <main key={pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServicePage />} />
        <Route path="/past-work" element={<WorkPage />} />
        <Route path="/past-work/:slug" element={<ProjectPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/service-area" element={<ServiceAreaPage />} />
        <Route path="*" element={<Placeholder />} />
      </Routes>
      <Footer />
    </main>
  )
}

/* Pages outside this build (about, service area) land here for now. */
function Placeholder() {
  const root = usePageMotion()
  return (
    <div
      ref={root}
      className="flex min-h-[80svh] flex-col items-start justify-end gap-8 px-6 pb-24 md:px-12"
    >
      <EchoTitle text="Coming soon" className="text-[2.625rem] md:text-[4.2rem]" />
      <div data-reveal>
        <LinkButton to="/">Back home</LinkButton>
      </div>
    </div>
  )
}

export default App

/**
 * A tactile tick when the pointer moves onto something marked [data-hover-sound]: the
 * buttons, the map's controls and the past work rows (requested; cuelume's own guidance avoids
 * hover sounds, so it is kept to those and rate-limited).
 */
function bindHoverSounds() {
  const HOVERABLE = "[data-hover-sound]:not(:disabled)"
  let current: Element | null = null
  let last = 0
  const over = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    const el = (e.target as Element).closest?.(HOVERABLE) ?? null
    if (el === current) return
    current = el
    const now = performance.now()
    if (!el || now - last < 70) return
    last = now
    play("tap", { emphasis: "normal", theme: "mech", volume: 0.4 })
  }
  document.addEventListener("pointerover", over)
  return () => document.removeEventListener("pointerover", over)
}
