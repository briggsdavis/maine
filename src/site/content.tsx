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
import { faqGroups, heroImage, metrics, type Faq } from "./data"
import { editing } from "./editing"
import { snapshot } from "./snapshot"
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
    "Storm repair, replacement and careful restoration of older homes across Allegheny County.",
  "home.hero.button1.label": "Our services",
  "home.hero.button1.to": "/services",
  "home.hero.button2.label": "See past work",
  "home.hero.button2.to": "/past-work",
  "home.form.title": "Book a free roof inspection",
  "home.form.text": "We get back to you in one day!",
  "home.form.button.label": "Request inspection",
  "home.metrics.title":
    "The crew your neighbors already called",
  "home.what.title": "Roofing, siding\nand gutters\nin Pittsburgh",
  "home.what.text":
    "Maine Storm Roofing and Restoration is a roofing contractor in Pittsburgh, Pennsylvania. We repair and replace roofs, restore storm damage, and install siding and gutters for homeowners across Allegheny County.\n\nMany houses here have steep gables, brick chimneys and slate that has lasted for generations. We work on asphalt shingle, slate and flat roofs, and when a repair will do, we repair it and match what is already there.\n\nEvery job starts with a free inspection. We photograph the roof, explain what we find and give you a written estimate that lists each item and its price. If a storm caused the damage, we document it for your insurance claim and meet your adjuster on the roof.",
  "home.process.title": "How it works",
  "home.process.text": "Four steps from your first call to a finished roof.",
  "home.process.button.label": "Get started",
  "home.process.button.to": "/contact",
  "home.materials.title": "Our trusted\nmaterials",
  "home.materials.text":
    "We roof with shingles from Owens Corning, an American maker of roofing and insulation based in Toledo, Ohio. Their architectural shingles are built on a fiberglass mat, coated in asphalt and covered in mineral granules, which is what helps them stand up to wind, snow and the freeze and thaw of a Pittsburgh winter.\n\nThey come in a wide range of colors. We help you choose one that suits your brick, your siding and your street.",
  "home.materials.button.label": "Ask about colors",
  "home.materials.button.to": "/contact",
  "home.layers.title": "Everything\nunderneath",
  "home.layers.text":
    "A roof is not just shingles. A full roof replacement is a set of layers that work together to keep water out of your home. We strip the old roof down to the wood, then rebuild it in this order.",
  "home.layers.button.label": "See roof replacement",
  "home.layers.button.to": "/services/roof-replacement",
  "home.services.title": "Fast, reliable solutions",
  "home.services.button.label": "View services",
  "home.services.button.to": "/services",
  "home.area.title": "Service area",
  "home.area.text":
    "We serve homes across Pittsburgh and the surrounding boroughs, from the North Hills to the South Hills.",
  "home.area.button.label": "See service area",
  "home.area.button.to": "/service-area",
  "home.area.check.title": "Check your address",
  "home.area.check.text": "Search by zip code or street address, or click your spot on the map.",
  "home.area.places.title": "Roofing locations we service around Pittsburgh",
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
const steps = [
  {
    title: "Schedule a free inspection",
    text: "Tell us where you are and what you have noticed. We will set a time that suits you.",
    button: ["Schedule now", "/contact"],
  },
  {
    title: "We find the problem",
    text: "We climb up, photograph the roof and give you a written estimate that lists every item.",
    button: ["Our services", "/services"],
  },
  {
    title: "We do the work",
    text: "Roofs, siding, gutters, storm repairs. We combine whichever services your home needs and do it all as one job.",
    button: ["Past projects", "/past-work"],
  },
  {
    title: "You rest easy",
    text: "Your home is dry and sound, the yard is clean and the problem is solved.",
    button: ["Read the FAQ", "/faq"],
  },
]
export const stepCount = steps.length
steps.forEach((s, i) => {
  defaults[`home.process.${i}.title`] = s.title
  defaults[`home.process.${i}.text`] = s.text
  defaults[`home.process.${i}.button.label`] = s.button[0]
  defaults[`home.process.${i}.button.to`] = s.button[1]
})
const layers = [
  [
    "Roof deck inspection and repair",
    "We check every board, renail the deck and replace any soft or rotted wood.",
  ],
  [
    "Ice and water barrier",
    "A waterproof sheet along the eaves, where melting snow and ice can push water back up.",
  ],
  [
    "Synthetic underlayment",
    "A tough sheet over the whole deck that sheds any water that gets past the shingles.",
  ],
  [
    "Starter shingles",
    "A first row along the edges that seals the shingles down and helps them hold in high wind.",
  ],
  [
    "Flashing and pipe boots",
    "Metal and rubber seals around edges, walls, chimneys and pipes, where most leaks begin.",
  ],
  ["Architectural shingles", "The layer you see, from Owens Corning, in the color you choose."],
  [
    "Ridge ventilation",
    "A vent along the peak lets hot, damp air out of the attic and helps the roof last.",
  ],
  ["Hip and ridge caps", "Thicker shingles that cover the peak and finish the roof."],
]
export const layerCount = layers.length
layers.forEach(([title, text], i) => {
  defaults[`home.layers.${i}.title`] = title
  defaults[`home.layers.${i}.text`] = text
})
metrics.forEach((m, i) => {
  defaults[`home.metrics.${i}.value`] = m.value.toLocaleString("en-US") + m.suffix
  defaults[`home.metrics.${i}.label`] = m.label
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
  if (snapshot) return snapshot.content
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
  const still = editing || !!snapshot || !/\d/.test(digits)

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
