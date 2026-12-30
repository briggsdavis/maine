import gsap from "gsap"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { useAction, useMutation, useQuery } from "convex/react"
import { play } from "cuelume"
import { api } from "../../convex/_generated/api"
import { useContent } from "./content"
import { edit, editing, locked } from "./editing"
import { defaultArea, insideArea, ZoneMap } from "./map"
import { setScrollLocked } from "./motion"
import { pickHouse, RisingHouse, type House } from "./houses"
import { DriveTime, localZip, nearestTown } from "./places"
import { Button, LinkButton } from "./shell"

type Tone = "light" | "dark"

/**
 * The service area checker shared by the home page and the service area page: a panel with a
 * zip code search and an address search, beside the zone map (which can also be clicked). With
 * `still` the map is a square showing the whole area, and only moves once it is expanded. The
 * expanded map has its own search along the top.
 */
export function AreaFinder({
  className = "",
  still = false,
  tone = "light",
  wording,
  intro,
}: {
  className?: string
  still?: boolean
  /** The background it sits on: cream, or one of the reds. */
  tone?: Tone
  /** Where the panel's title and text come from in the site editor; the standard ones if left out. */
  wording?: string
  /** A first paragraph for the panel, from the site editor. */
  intro?: string
}) {
  const finder = useAreaFinder()
  const { t } = useContent()
  // on the home page it sits under the section's own title
  const Title = wording ? "h3" : "h2"
  return (
    // the panel and the map come in as one piece, so their edges always line up
    <div
      data-reveal
      {...locked("The address search works by itself. Draw the map under Service area.")}
      className={`grid gap-8 ${
        still
          ? "md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_min(40%,560px)]"
          : "md:h-[600px] md:grid-cols-12"
      } ${className}`}
    >
      <div
        data-stagger="0.06"
        className={`flex min-w-0 flex-col border ${tone === "dark" ? "border-cream/30" : "border-red-deep/30"} p-6 md:p-8 ${still ? "" : "md:col-span-4"}`}
      >
        <Title
          data-stagger-item
          {...(wording && edit(`${wording}.title`, "line"))}
          className="font-display text-[1.6rem] leading-tight md:text-[2rem]"
        >
          {wording ? t(`${wording}.title`) : "Check your address"}
        </Title>
        {intro && (
          <p
            data-stagger-item
            {...edit(intro)}
            className="mt-3 max-w-lg whitespace-pre-line text-lg leading-snug"
          >
            {t(intro)}
          </p>
        )}
        <p
          data-stagger-item
          {...(wording && edit(`${wording}.text`))}
          className="mt-2 whitespace-pre-line text-sm opacity-75"
        >
          {wording
            ? t(`${wording}.text`)
            : "Search by zip code or street address, or pick your house on the map."}
        </p>
        <SearchField
          tone={tone}
          label="Zip code"
          placeholder="15222"
          inputMode="numeric"
          maxLength={5}
          busy={finder.status === "looking"}
          check={(v) => (/^\d{5}$/.test(v) ? "" : "Enter a 5 digit zip code.")}
          onSearch={(zip) => finder.search(zip, `Zip ${zip}`)}
        />
        <SearchField
          tone={tone}
          label="Street address"
          placeholder="2120 Penn Ave"
          busy={finder.status === "looking"}
          check={(v) => (v.trim().length > 4 ? "" : "Enter a street and number.")}
          onSearch={(address) => finder.search(address)}
        />
        <div data-stagger-item className="mt-auto pt-8 text-[17px] leading-snug" aria-live="polite">
          {(finder.status === "missing" || finder.status === "failed") && (
            <p>{missed[finder.status]}</p>
          )}
          {finder.found && (
            <p>
              {finder.found.inside ? (
                <>
                  <span className="block font-semibold">{covered(finder.found)}</span>
                  {finder.found.drive !== undefined && (
                    <DriveTime
                      minutes={finder.found.drive}
                      className={`mt-3 text-base ${tone === "dark" ? "bg-cream text-red-deep" : "bg-red text-cream"}`}
                    />
                  )}
                </>
              ) : (
                <>
                  <span className="font-semibold">{finder.found.label}</span> is outside our service
                  area, but call us anyway.
                </>
              )}
            </p>
          )}
          {/* the still map has no popup, so its button goes here */}
          {still && finder.found && (
            <div className="mt-4">
              <LinkButton to="/contact" size="md" tone={tone === "dark" ? "cream" : "red"}>
                {finder.found.inside ? "Book inspection" : "Contact us"}
              </LinkButton>
            </div>
          )}
        </div>
      </div>
      <div
        className={`relative min-w-0 ${
          still ? "aspect-square self-start" : "h-[520px] md:col-span-8 md:h-auto"
        }`}
      >
        <Expandable>
          {(ctl) => <AreaMap finder={finder} ctl={ctl} still={still && !ctl.expanded} />}
        </Expandable>
      </div>
    </div>
  )
}

function SearchField({
  tone,
  label,
  placeholder,
  inputMode,
  maxLength,
  busy,
  check,
  onSearch,
}: {
  tone: Tone
  label: string
  placeholder: string
  inputMode?: "numeric"
  maxLength?: number
  busy: boolean
  check: (v: string) => string
  onSearch: (v: string) => Promise<void>
}) {
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  return (
    <form
      data-stagger-item
      className="mt-7"
      onSubmit={(e) => {
        e.preventDefault()
        const problem = check(value)
        setError(problem)
        if (!problem) void onSearch(value.trim())
      }}
    >
      <label className="block">
        <span className="text-[11px] uppercase tracking-[0.22em] opacity-60">{label}</span>
        <span className="mt-2 flex gap-5">
          <input
            data-cuelume-type=""
            value={value}
            inputMode={inputMode}
            maxLength={maxLength}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            className={`min-w-0 flex-1 border px-4 py-2.5 text-base outline-none transition-colors ${
              tone === "dark"
                ? "border-cream/40 bg-cream/[0.06] placeholder:text-cream/55 focus:border-cream"
                : "border-red-deep/30 bg-red-deep/[0.04] placeholder:text-red-deep/40 focus:border-red"
            }`}
          />
          <Button size="sm" tone={tone === "dark" ? "cream" : "red"} arrow={false} disabled={busy}>
            Check
          </Button>
        </span>
      </label>
      {error && <p className="mt-2 text-xs">{error}</p>}
    </form>
  )
}

/** The search along the top of the expanded map: a zip code or an address in one box. */
function MapSearch({ finder }: { finder: ReturnType<typeof useAreaFinder> }) {
  const [value, setValue] = useState("")
  const [error, setError] = useState("")
  const q = value.trim()
  const note =
    error ||
    (finder.status === "missing" || finder.status === "failed" ? missed[finder.status] : "")
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const zip = /^\d+$/.test(q)
        const problem = zip
          ? q.length === 5
            ? ""
            : "Enter a 5 digit zip code."
          : q.length > 4
            ? ""
            : "Enter a zip code or street address."
        setError(problem)
        if (!problem) void finder.search(q, zip ? `Zip ${q}` : undefined)
      }}
      className="absolute left-4 right-[4.5rem] top-4 z-20 max-w-[480px] bg-cream text-red-deep shadow-lg"
    >
      <div className="flex h-11 items-stretch">
        <input
          data-cuelume-type=""
          aria-label="Zip code or street address"
          placeholder="Zip or address"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-red-deep/55"
        />
        <button
          data-cuelume-tap=""
          disabled={finder.status === "looking"}
          className="bg-red-bright px-4 text-xs font-semibold uppercase tracking-[0.16em] text-cream transition-colors duration-300 hover:bg-red disabled:opacity-60 md:px-6"
        >
          Check
        </button>
      </div>
      {note && (
        <p aria-live="polite" className="border-t border-red-deep/20 px-4 py-2 text-sm">
          {note}
        </p>
      )}
    </form>
  )
}

type ExpandCtl = { expanded: boolean; open: () => void; close: () => void }
type Box = { x: number; y: number; w: number; h: number }

/**
 * Holds its content in the page, and morphs it out to the middle of the screen and back. While
 * small it is an ordinary part of the page, so it scrolls exactly with what is around it. To
 * expand, its element is moved into <body>, because the section is transformed by parallax,
 * which would trap a fixed element. It is the same element throughout, so the map keeps its state.
 */
function Expandable({ children }: { children: (ctl: ExpandCtl) => ReactNode }) {
  const slot = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<"small" | "big" | "closing">("small")
  const mode = useRef<"small" | "anim" | "big">("small")
  const box = useRef<Box>({ x: 0, y: 0, w: 0, h: 0 })
  const [frame, setFrame] = useState<HTMLElement | null>(null)
  const lifted = phase !== "small"

  useEffect(() => {
    const el = document.createElement("div")
    el.dataset.theme = "dark"
    setFrame(el)
    return () => el.remove()
  }, [])

  const place = () => {
    if (!frame) return
    const b = box.current
    frame.style.transform = `translate(${b.x}px, ${b.y}px)`
    frame.style.width = `${b.w}px`
    frame.style.height = `${b.h}px`
  }

  useLayoutEffect(() => {
    if (!frame) return
    const focused = document.activeElement
    if (lifted) {
      frame.className = "fixed left-0 top-0 z-[70] overflow-hidden shadow-2xl"
      place()
      document.body.append(frame)
    } else {
      frame.className = "absolute inset-0 overflow-hidden"
      frame.removeAttribute("style")
      slot.current!.append(frame)
    }
    // moving an element drops the keyboard's place in it
    if (focused instanceof HTMLElement && frame.contains(focused))
      focused.focus({ preventScroll: true })
  }, [frame, lifted])

  const target = (): Box => {
    // a square like the map itself, so all of it can be seen at once; taller on phones
    const phone = window.innerWidth < 768
    const side = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.88)
    const w = phone ? window.innerWidth - 32 : side
    const h = phone ? window.innerHeight * 0.8 : side
    return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h }
  }
  const slotBox = (): Box => {
    const b = slot.current!.getBoundingClientRect()
    return { x: b.left, y: b.top, w: b.width, h: b.height }
  }

  // stay centered if the window changes size while expanded
  useEffect(() => {
    const onResize = () => {
      if (mode.current !== "big") return
      Object.assign(box.current, target())
      place()
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  })

  const open = () => {
    if (mode.current !== "small") return
    mode.current = "anim"
    Object.assign(box.current, slotBox())
    setPhase("big")
    setScrollLocked(true)
    gsap.to(box.current, {
      ...target(),
      duration: 0.9,
      ease: "expo.inOut",
      onUpdate: place,
      onComplete: () => void (mode.current = "big"),
    })
  }
  const close = () => {
    if (mode.current === "small") return
    mode.current = "anim"
    setPhase("closing")
    gsap.killTweensOf(box.current)
    gsap.to(box.current, {
      ...slotBox(),
      duration: 0.8,
      ease: "expo.inOut",
      onUpdate: place,
      onComplete: () => {
        mode.current = "small"
        setPhase("small")
        setScrollLocked(false)
      },
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      if (mode.current !== "small") setScrollLocked(false)
    }
  })

  return (
    <>
      <div ref={slot} className="absolute inset-0" />
      {frame &&
        createPortal(
          <div
            onClick={close}
            className={`fixed inset-0 z-[65] bg-black/55 backdrop-blur-[2px] transition-opacity duration-700 ${
              phase === "big" ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          />,
          document.body,
        )}
      {frame && createPortal(children({ expanded: phase === "big", open, close }), frame)}
    </>
  )
}

/** Longest a search waits before saying it did not get through; the connection itself never gives up. */
const PATIENCE = 12_000
const missed = {
  missing: "We could not find that. Try your street address with the town or zip.",
  failed: "The search did not go through. Please try again, or call us.",
}

type Found = {
  lon: number
  lat: number
  label: string
  inside: boolean
  /** Inside the area only: the place it is in, the drive there and the house that stands on it. */
  town?: string
  drive?: number
  house?: House
}
/** Such as "Yes, we cover Shadyside." */
const covered = ({ town }: Found) =>
  town ? `Yes, we cover ${town}.` : "Yes, we cover your address."

/** Shared state for the map: where the client is looking and whether it is inside the zone. */
function useAreaFinder() {
  const saved = useQuery(api.serviceArea.get)
  const shapes = saved ?? defaultArea
  const geocode = useAction(api.serviceArea.geocode)
  const checked = useMutation(api.analytics.checked)
  // counted for the analytics tab: the result and zip only, never the address
  const count = (result: "inside" | "outside" | "missing", zip?: string) => {
    if (!editing) void checked({ result, zip }).catch(() => {})
  }
  const [found, setFound] = useState<Found | null>(null)
  const [status, setStatus] = useState<"idle" | "looking" | "missing" | "failed">("idle")

  const latest = useRef(0)
  const settle = async (p: { lon: number; lat: number }, label: string, zip?: string) => {
    const inside = insideArea(shapes, p)
    const turn = ++latest.current
    const near = inside ? await nearestTown(p).catch(() => undefined) : undefined
    const house = inside ? await pickHouse(zip, near?.region) : undefined
    // another place was picked meanwhile
    if (turn !== latest.current) return
    setFound({ lon: p.lon, lat: p.lat, label, inside, house, town: near?.name, drive: near?.drive })
    play(inside ? "success" : "warning", { emphasis: "subtle" })
  }
  const search = async (q: string, label?: string) => {
    if (!q.trim()) return
    setStatus("looking")
    setFound(null)
    try {
      const zip = q.trim()
      // our own list answers for nearby zips at once, whatever the lookup service is doing
      const near = /^\d{5}$/.test(zip) ? await localZip(zip).catch(() => undefined) : undefined
      const hit =
        near ??
        (await Promise.race([
          geocode({ q }),
          new Promise<never>((_, no) => setTimeout(() => no(new Error("Too slow")), PATIENCE)),
        ]))
      if (!hit) {
        setStatus("missing")
        play("error", { emphasis: "subtle" })
        count("missing")
        return
      }
      setStatus("idle")
      const at = /\b\d{5}$/.exec(hit.label)?.[0]
      await settle(hit, label ?? hit.label, at)
      count(insideArea(shapes, hit) ? "inside" : "outside", at)
    } catch {
      setStatus("failed")
      play("error", { emphasis: "subtle" })
    }
  }
  const pick = (p: { lon: number; lat: number }) => {
    setStatus("idle")
    void settle(p, "Pinned location")
  }
  return { shapes, found, status, search, pick, clear: () => setFound(null) }
}

function AreaMap({
  finder,
  ctl,
  still,
}: {
  finder: ReturnType<typeof useAreaFinder>
  ctl: ExpandCtl
  still: boolean
}) {
  const { found } = finder
  return (
    <>
      <ZoneMap
        className="absolute inset-0"
        captureTouch={ctl.expanded}
        still={still}
        shapes={finder.shapes}
        pin={found}
        draws
        marker={
          found?.house && (
            <RisingHouse key={`${found.lon},${found.lat}`} house={found.house} small={still} />
          )
        }
        onPick={finder.pick}
        popup={
          found &&
          !still && (
            <div className="bg-cream p-4 text-red-deep shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs opacity-60">{found.label}</p>
                <button
                  data-cuelume-tap=""
                  aria-label="Close"
                  onClick={finder.clear}
                  className="-mr-1 -mt-1 px-1 text-lg leading-none opacity-60 hover:opacity-100"
                >
                  ×
                </button>
              </div>
              <p className="mt-1 text-base font-semibold">
                {found.inside ? covered(found) : "You are outside our service area"}
              </p>
              {found.inside && found.drive !== undefined ? (
                <DriveTime
                  minutes={found.drive}
                  className="mt-2 whitespace-nowrap bg-red text-[13px] text-cream"
                />
              ) : (
                <p className="mt-1 text-sm opacity-75">
                  {found.inside
                    ? "Book a free inspection and we will be in touch."
                    : "Give us a call anyway, we often travel for larger jobs."}
                </p>
              )}
              <div className="mt-3">
                <LinkButton to="/contact" size="sm">
                  {found.inside ? "Book inspection" : "Contact us"}
                </LinkButton>
              </div>
            </div>
          )
        }
      />
      {ctl.expanded && <MapSearch finder={finder} />}
      {/* on phones the panel with the answer is above the map, so a click on it answers here too */}
      {still && found && (
        <div className="absolute inset-x-0 bottom-0 bg-cream p-4 text-red-deep md:hidden">
          <p className="text-base font-semibold leading-snug">
            {found.inside
              ? covered(found)
              : "You are outside our service area, but call us anyway."}
          </p>
        </div>
      )}
      <button
        data-cuelume-tap=""
        aria-label={ctl.expanded ? "Close map" : "Expand map"}
        onClick={ctl.expanded ? ctl.close : ctl.open}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center bg-cream text-red shadow-lg transition-colors duration-500 hover:bg-red-bright hover:text-cream"
      >
        {ctl.expanded ? (
          <span className="relative h-4 w-4">
            <span className="absolute left-0 top-1/2 h-[3px] w-4 -translate-y-1/2 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-[3px] w-4 -translate-y-1/2 -rotate-45 bg-current" />
          </span>
        ) : (
          <svg
            viewBox="0 0 16 16"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path d="M8.5 2H14v5.5M7.5 14H2V8.5M14 2 9.2 6.8M2 14l4.8-4.8" />
          </svg>
        )}
      </button>
    </>
  )
}
