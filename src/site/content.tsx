import { useQueries } from "convex/react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { api } from "../../convex/_generated/api"
import { areaPlaces, faqGroups, heroImage, metrics, type Faq } from "./data"
import { editing } from "./editing"
import { Rise } from "./motion"

/* ---------- what can be edited, and its wording until someone changes it ---------- */

/** A question's id comes from its original wording, so it stays put when the question is edited. */
export const faqId = (f: Faq) =>
  `faq.${f.q
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`

const defaults: Record<string, string> = {
  "home.hero.image": heroImage,
  "home.hero.title": "Roofs built\nfor Pittsburgh\nweather",
  "home.hero.text":
    "Storm repair, replacement and careful restoration of older homes across Allegheny County since 1990.",
  "home.hero.button1.label": "Our services",
  "home.hero.button1.to": "/services",
  "home.hero.button2.label": "See past work",
  "home.hero.button2.to": "/past-work",
  "home.form.title": "Book a free roof inspection",
  "home.form.text": "We get back to you in one day!",
  "home.form.button.label": "Request inspection",
  "home.metrics.title":
    "The crew your neighbors already called",
  "home.services.title": "Fast, reliable solutions",
  "home.services.button.label": "View services",
  "home.services.button.to": "/services",
  "home.area.title": "Service area",
  "home.area.text":
    "We serve homes across Pittsburgh and the surrounding boroughs, from the North Hills to the South Hills.",
  "home.area.button.label": "See service area",
  "home.area.button.to": "/service-area",
  "home.area.check.title": "Check your address",
  "home.area.check.text": "Search by zip code or street address to see if we cover your home.",
  "home.work.title": "Past work",
  "home.work.button.label": "See more projects",
  "home.work.button.to": "/past-work",
  "home.reviews.title": "Testimonials",
  "home.reviews.text":
    "We value the opinions of our clients. Every roof we finish is somebody's home, and how they feel about the work matters to us long after the crew has packed up.",
  "home.faq.title": "FAQ",
  "home.faq.text": "Straight answers to what homeowners ask us most.",
  "home.faq.button.label": "More questions",
  "home.faq.button.to": "/faq",
}
metrics.forEach((m, i) => {
  defaults[`home.metrics.${i}.value`] = m.value.toLocaleString("en-US") + m.suffix
  defaults[`home.metrics.${i}.label`] = m.label
})
areaPlaces.forEach((p, i) => {
  defaults[`home.area.places.${i}.title`] = p.title
  defaults[`home.area.places.${i}.text`] =
    `We serve homes in ${p.towns.slice(0, -1).join(", ")} and ${p.towns.at(-1)}.`
})
/** Stand-ins, worded so nobody takes them for real reviews. Swap in real ones before launch. */
export const reviewCount = 3
for (let i = 0; i < reviewCount; i++) {
  defaults[`home.reviews.${i}.quote`] =
    "A real customer review goes here. Two or three sentences about the roof, the crew and how the house was left works best."
  defaults[`home.reviews.${i}.name`] = "Customer name"
  defaults[`home.reviews.${i}.detail`] = "Neighborhood, type of job"
}
for (const f of faqGroups.flatMap((g) => g.items)) {
  defaults[`${faqId(f)}.q`] = f.q
  defaults[`${faqId(f)}.a`] = f.a
}

/* ---------- saved changes, plus unsaved ones while editing ---------- */

type Values = Record<string, string>
type Ctx = {
  t: (id: string) => string
  /** Saved wording has arrived (or is not coming), so the page can be shown without a swap. */
  ready: boolean
  drafts: Values
  set: (id: string, value: string) => void
  /** Drop drafts: the given ones where still unchanged since saving, or all of them. */
  drop: (saved?: Values) => void
  selected: string | null
  select: (id: string | null) => void
}
const ContentCtx = createContext<Ctx>(null!)
export const useContent = () => useContext(ContentCtx)

const CACHE = "site-content"
const QUERY = { content: { query: api.siteContent.get, args: {} } }
const readCache = (): Values | null => {
  try {
    return JSON.parse(localStorage.getItem(CACHE) ?? "null") as Values | null
  } catch {
    return null
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  // unlike useQuery, this hands back an error instead of throwing, so the site shows regardless
  const result = useQueries(QUERY).content as Values | Error | undefined
  const [cached] = useState(readCache)
  const [waited, setWaited] = useState(false)
  const [drafts, setDrafts] = useState<Values>({})
  const [selected, select] = useState<string | null>(null)
  const live = result instanceof Error ? undefined : result
  const saved = live ?? cached

  useEffect(() => {
    const id = setTimeout(() => setWaited(true), 2500)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!live) return
    try {
      localStorage.setItem(CACHE, JSON.stringify(live))
    } catch {
      // private browsing or full storage: only the head start is lost
    }
  }, [live])

  const base = useMemo<Values>(() => ({ ...defaults, ...saved }), [saved])
  const set = useCallback(
    (id: string, value: string) =>
      setDrafts((d) => {
        const { [id]: _, ...rest } = d
        return value === base[id] ? rest : { ...rest, [id]: value }
      }),
    [base],
  )
  const drop = useCallback(
    (done?: Values) =>
      setDrafts((d) =>
        done ? Object.fromEntries(Object.entries(d).filter(([k, v]) => done[k] !== v)) : {},
      ),
    [],
  )
  const value = useMemo<Ctx>(
    () => ({
      t: (id) => drafts[id] ?? base[id] ?? "",
      ready: !!saved || result instanceof Error || waited,
      drafts,
      set,
      drop,
      selected,
      select,
    }),
    [base, drafts, saved, result, waited, set, drop, selected],
  )
  return <ContentCtx.Provider value={value}>{children}</ContentCtx.Provider>
}

/* ---------- showing it ---------- */

/** A title, each of its lines rising in turn. */
export function Lines({ id }: { id: string }) {
  const { t } = useContent()
  return t(id)
    .split("\n")
    .map((line, i) => <Rise key={i}>{line || "\u00a0"}</Rise>)
}

/**
 * A figure such as "1,200+" or "24h": its number counts up (see usePageMotion), and whatever is
 * around it sits in the lighter body font.
 */
export function Figure({ id }: { id: string }) {
  const { t } = useContent()
  const [, before, digits, after] = t(id).match(/^(\D*)([\d,]*\.?\d*)([\s\S]*)$/)!
  const number = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  const still = editing || !/\d/.test(digits)

  // counting up owns the number at first; a later change to the wording shows straight away
  useLayoutEffect(() => {
    if (first.current) first.current = false
    else if (!still && number.current) number.current.textContent = digits
  }, [digits, still])

  return (
    <>
      {before && <span className="font-sans font-light">{before}</span>}
      {still ? (
        digits
      ) : (
        <span ref={number} data-count={digits}>
          0
        </span>
      )}
      <span className="font-sans font-light">{after}</span>
    </>
  )
}
