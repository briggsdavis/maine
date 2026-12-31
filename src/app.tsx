import { bind } from "cuelume"
import { lazy, Suspense, useEffect } from "react"
import { Route, Routes, useLocation } from "react-router"
import { AnnouncementBar } from "./site/announcement-bar.tsx"
import { CatalogProvider, useCatalog } from "./site/catalog.tsx"
import { ContentProvider, useContent } from "./site/content.tsx"
import { editing } from "./site/editing.ts"
import { Contact } from "./site/contact.tsx"
import { FaqPage } from "./site/faq.tsx"
import { Home } from "./site/home.tsx"
import { MissingShingle } from "./site/missing-shingle.tsx"
import { ServicePage, ServicesPage } from "./site/services.tsx"
import { ProjectPage, WorkPage } from "./site/work.tsx"
import { ServiceAreaPage } from "./site/service-area.tsx"
import {
  EchoTitle,
  TransitionProvider,
  usePageMotion,
  PageFade,
  useScrollToTopOnRoute,
} from "./site/motion.tsx"
import { Popup } from "./site/popup.tsx"
import { Footer } from "./site/footer.tsx"
import { useHead } from "./site/head.ts"
import { useTrackViews } from "./site/track.ts"
import { CallNow, Cursor, LinkButton, Nav, Rulers } from "./site/shell.tsx"

// only the owner opens these, so visitors do not download them
const Admin = lazy(() => import("./admin/admin.tsx").then((m) => ({ default: m.Admin })))
const EditLayer = lazy(() =>
  import("./admin/edit-layer.tsx").then((m) => ({ default: m.EditLayer })),
)

function App() {
  const admin = useLocation().pathname.startsWith("/admin")
  useEffect(() => {
    if (editing) return
    // sounds play on a click, never on hover: buttons, cards and rows marked data-cuelume-tap.
    // Chimes are kept for results (area check, form sent)
    document.body.dataset.cuelumeEmphasis = "subtle"
    document.body.dataset.cuelumeTheme = "mech"
    return bind()
  }, [])
  return (
    <TransitionProvider>
      {admin ? (
        <Suspense>
          <Admin />
        </Suspense>
      ) : (
        <CatalogProvider>
          <ContentProvider>
            <Rulers />
            {!editing && <Cursor />}
            <Nav />
            <CallNow />
            {!editing && <AnnouncementBar />}
            {!editing && <Popup />}
            <Pages />
            {editing && (
              <Suspense>
                <EditLayer />
              </Suspense>
            )}
          </ContentProvider>
        </CatalogProvider>
      )}
    </TransitionProvider>
  )
}

function Pages() {
  const { pathname } = useLocation()
  useScrollToTopOnRoute()
  useTrackViews()
  useHead()
  const wording = useContent()
  const lists = useCatalog()
  // wait a moment for what was edited rather than showing the old version and swapping it
  if (!wording.ready || !lists.ready) return <main className="min-h-svh" />
  return (
    <main key={pathname}>
      <PageFade />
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

function Placeholder() {
  return useLocation().pathname.startsWith("/about") ? <ComingSoon /> : <MissingShingle />
}

/* The about page, which is not written yet. */
function ComingSoon() {
  const root = usePageMotion()
  return (
    <div ref={root} className="overflow-clip">
      <div
        data-leave
        className="flex min-h-[80svh] flex-col items-start justify-end gap-8 px-6 pb-24 md:px-12"
      >
        <EchoTitle text="Coming soon" className="text-[2.625rem] md:text-[4.2rem]" />
        <div data-reveal>
          <LinkButton to="/">Back home</LinkButton>
        </div>
      </div>
    </div>
  )
}

export default App
