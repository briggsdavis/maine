import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { api } from "../../convex/_generated/api"
import { contact, heroImage, metrics } from "./data"
import { editing } from "./editing"
import { useSaved } from "./saved"
import { snapshot } from "./snapshot"
import { Rise } from "./motion"

/* ---------- what can be edited, and its wording until someone changes it ---------- */

const defaults: Record<string, string> = {
  "home.hero.image": heroImage,
  "home.hero.title": "Roofs built\nfor Pittsburgh\nweather",
  "home.hero.text":
    "Roof repair, roof replacement and storm damage restoration for homes in Pittsburgh and across Allegheny County.",
  "home.hero.button1.label": "Our services",
  "home.hero.button1.to": "/services",
  "home.hero.button2.label": "See past work",
  "home.hero.button2.to": "/past-work",
  "home.form.title": "Book a free roof inspection",
  "home.form.text": "We get back to you in one day!",
  "home.form.button.label": "Request inspection",
  "home.metrics.title": "The crew your neighbors already called",
  "home.what.title": "Your roofing\ncontractor\nin Pittsburgh",
  "home.what.text":
    "Maine Storm Roofing and Restoration is a roofing contractor in Pittsburgh, Pennsylvania. We repair and replace roofs, restore storm damage, and install siding and gutters for homeowners across Allegheny County.\n\nMany houses here have steep gables, brick chimneys and slate that has lasted for generations. We work on asphalt shingle, slate and flat roofs, and when a repair will do, we repair it and match what is already there.\n\nEvery job starts with a free inspection. We photograph the roof, explain what we find and give you a written estimate that lists each item and its price. A new roof here typically costs between $9,000 and $25,000 and takes one to three days. If a storm caused the damage, we document it for your insurance claim and meet your adjuster on the roof.",
  "home.process.title": "How it works",
  "home.process.text": "Four steps from your first call to a finished roof repair or replacement.",
  "home.process.button.label": "Get started",
  "home.process.button.to": "/contact",
  "home.materials.title": "Our trusted\nmaterials",
  "home.materials.text":
    "We roof with shingles from Owens Corning, an American maker of roofing and insulation based in Toledo, Ohio. Their architectural shingles are built on a fiberglass mat, coated in asphalt and covered in mineral granules, which is what helps them stand up to wind, snow and the freeze and thaw of a Pittsburgh winter.\n\nThey come in a wide range of colors. We help you choose one that suits your brick, your siding and your street.",
  "home.materials.choose": "Choose your roof",
  "home.materials.button.label": "Ask about colors",
  "home.materials.button.to": "/contact",
  "home.layers.title": "The layers of\na new roof",
  "home.layers.text": "A roof replacement is eight layers, built from the wood up in this order.",
  "home.layers.button.label": "See roof replacement",
  "home.layers.button.to": "/services/roof-replacement",
  "home.services.title": "Pittsburgh\nroofing services",
  "home.services.button.label": "View services",
  "home.services.button.to": "/services",
  "home.area.title": "Service area",
  "home.area.text":
    "We repair and replace roofs across Pittsburgh and the surrounding boroughs, from the North Hills to the South Hills.",
  "home.area.button.label": "See service area",
  "home.area.button.to": "/service-area",
  "home.area.check.title": "Check your address",
  "home.area.check.text": "Search by zip code or street address, or click your spot on the map.",
  "home.area.places.title": "Roofing locations we service around Pittsburgh",
  "home.work.title": "Past roofing\nprojects",
  "home.work.button.label": "See more projects",
  "home.work.button.to": "/past-work",
  "home.reviews.title": "Testimonials",
  "home.reviews.text":
    "We value the opinions of our clients. Every roof we finish is somebody's home, and how they feel about the work matters to us long after the crew has packed up.",
  "home.faq.title": "Roofing\nquestions",
  "home.faq.text":
    "Straight answers on roof cost, timing, insurance and repairs for Pittsburgh homeowners.",
  "home.faq.button.label": "More questions",
  "home.faq.button.to": "/faq",
  "area.title": "Pittsburgh roofing\nservice area",
  "area.button.label": "Contact",
  "area.button.to": "/contact",
  "area.check.title": "Check your address",
  "area.check.text": "Search by zip code or street address, or pick your house on the map.",
  "area.more.text": "Don't see your town or zip code? We often travel for larger jobs.",
  "area.more.button.label": "Get in touch",
  "area.more.button.to": "/contact",
  "services.title": "Pittsburgh\nroofing services",
  "services.text1":
    "Maine Storm Roofing and Restoration repairs and replaces roofs, restores storm damage, and installs siding and gutters for homes in Pittsburgh and across Allegheny County. We work on asphalt shingle, slate and flat roofs. If only part of a roof has failed, a repair is often enough. If shingles are curling or leaking all over, it is usually time for a replacement.",
  "services.text2":
    "The most common roof problems we see are leaks around chimneys, cracked or missing shingles, worn valleys, and ice along the eaves in winter. Wind and hail do damage that is hard to spot from the ground, and clogged gutters push water back under the roof edge. If you are not sure what is wrong, start with a free roof inspection.",
  "work.title": "Past roofing\nprojects",
  "work.text":
    "Roof replacements, repairs, siding and gutters we have finished on homes across Pittsburgh.",
  "faq.title": "Roofing\nquestions",
  "faq.text":
    "Straight answers to what Pittsburgh homeowners ask us most. If yours is not here, call us on",
  "faq.button.label": "Ask us directly",
  "faq.button.to": "/contact",
  "contact.title": "Contact",
  "contact.text":
    "Book a free roof inspection in Pittsburgh, report storm damage or ask us anything. A real person answers every message.",
}
// shown all over the site, and changed on the contact page
const details = ["phone", "hours", "email", "address"] as const
const detailNames = { phone: "Phone", hours: "Hours", email: "Email", address: "Office" }
for (const d of details) {
  defaults[`contact.${d}.label`] = detailNames[d]
  defaults[`contact.${d}.value`] = contact[d]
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
// each line stays within two lines on every screen
const layers = [
  ["Roof deck repair", "We renail loose boards and replace rotted wood."],
  ["Ice and water barrier", "Seals the eaves where ice pushes water back up."],
  ["Synthetic underlayment", "Sheds any water that gets past the shingles."],
  ["Starter shingles", "Seal the roof edges and hold in high wind."],
  ["Flashing and pipe boots", "Seal walls, chimneys and pipes, where leaks start."],
  ["Architectural shingles", "Owens Corning shingles in the color you choose."],
  ["Ridge ventilation", "Lets hot, damp attic air out along the peak."],
  ["Hip and ridge caps", "Thicker shingles that cover and finish the peak."],
]
export const layerCount = layers.length
layers.forEach(([title, text], i) => {
  defaults[`home.layers.${i}.title`] = title
  defaults[`home.layers.${i}.text`] = text
})
defaults["home.check.title"] = "Quick roof check"
metrics.forEach((m, i) => {
  defaults[`home.metrics.${i}.value`] = m.value.toLocaleString("en-US") + m.suffix
  defaults[`home.metrics.${i}.label`] = m.label
})
/** The home page's sections in order. Each can be switched off in the site editor. */
export const homeSections = [
  { id: "hero", name: "Hero" },
  { id: "metrics", name: "Team and towns" },
  { id: "what", name: "Your roofing contractor" },
  { id: "process", name: "How it works" },
  { id: "services", name: "Services" },
  { id: "area", name: "Service area map" },
  { id: "places", name: "Roofing locations" },
  { id: "materials", name: "Materials" },
  { id: "layers", name: "Layers of a new roof" },
  { id: "check", name: "Quick roof check" },
  { id: "work", name: "Past roofing projects" },
  { id: "reviews", name: "Testimonials" },
  { id: "faq", name: "Roofing questions" },
] as const
export type HomeSection = (typeof homeSections)[number]["id"]
const showKey = (id: HomeSection) => `home.show.${id}`
for (const s of homeSections) defaults[showKey(s.id)] = "on"

/** Stand-ins, worded so nobody takes them for real reviews. Swap in real ones before launch. */
export const reviewCount = 3
for (let i = 0; i < reviewCount; i++) {
  defaults[`home.reviews.${i}.quote`] =
    "A real customer review goes here. Two or three sentences about the roof, the crew and how the house was left works best."
  defaults[`home.reviews.${i}.name`] = "Customer name"
  defaults[`home.reviews.${i}.detail`] = "Neighborhood, type of job"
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

export type Details = Record<(typeof details)[number], string>
/** The business's phone number, hours, email and address, given the saved wording. */
export const detailsIn = (saved: Values): Details => {
  const of = (d: keyof Details) => saved[`contact.${d}.value`] || contact[d]
  return { phone: of("phone"), hours: of("hours"), email: of("email"), address: of("address") }
}
export function useDetails() {
  const { t } = useContent()
  return useMemo(
    () =>
      detailsIn(
        Object.fromEntries(details.map((d) => [`contact.${d}.value`, t(`contact.${d}.value`)])),
      ),
    [t],
  )
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const { saved, ready } = useSaved(api.siteContent.get, "site-content", snapshot?.content)
  const [drafts, setDrafts] = useState<Values>({})
  const [selected, select] = useState<string | null>(null)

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
      ready,
      drafts,
      set,
      drop,
      selected,
      select,
    }),
    [base, drafts, ready, set, drop, selected],
  )
  return <ContentCtx.Provider value={value}>{children}</ContentCtx.Provider>
}

/* ---------- showing it ---------- */

/** Whether each home page section is switched on, and how to switch it. */
export function useSections() {
  const { t, set } = useContent()
  return {
    isOn: (id: HomeSection) => t(showKey(id)) !== "off",
    turn: (id: HomeSection, on: boolean) => set(showKey(id), on ? "on" : "off"),
  }
}

/** A home page section: gone when switched off, but only faded in the editor. */
export function Section({ id, children }: { id: HomeSection; children: ReactNode }) {
  const on = useSections().isOn(id)
  if (!editing) return on ? children : null
  return (
    <div
      data-section={id}
      data-on={on}
      className={`transition-[opacity,filter] duration-500 ${on ? "" : "opacity-25 grayscale"}`}
    >
      {children}
    </div>
  )
}

/** A title, each of its lines rising in turn. */
export function Lines({ id }: { id: string }) {
  const { t } = useContent()
  return t(id)
    .split("\n")
    .map((line, i) => <Rise key={i}>{line || "\u00a0"}</Rise>)
}

/**
 * A figure such as "1,200+" or "24h": its number counts up (see usePageMotion), and whatever is
 * around it sits in the lighter body font. `text` stands in for the saved wording.
 */
export function Figure({ id, text }: { id: string; text?: string }) {
  const { t } = useContent()
  const [, before, digits, after] = (text ?? t(id)).match(/^(\D*)([\d,]*\.?\d*)([\s\S]*)$/)!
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
