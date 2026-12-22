import { useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { defaultArea, insideArea, PGH, ZoneMap, type Poly } from "./map"
import { Button } from "./shell"

type Contact = NonNullable<FunctionReturnType<typeof api.contacts.list>>["contacts"][number]
type Zone = "inside" | "outside" | "missing" | "looking" | "none"

const kinds = {
  inspection: "Inspection",
  emergency: "Emergency repair",
  general: "General question",
}
const PAGE = 50

/** Where a contact's job is against the service area as it is drawn right now. */
function zoneOf(c: Contact, area: Poly[] | undefined): Zone {
  if (!c.address && !c.zip) return "none"
  if (c.place === undefined || !area) return "looking"
  if (c.place === null) return "missing"
  return insideArea(area, c.place) ? "inside" : "outside"
}

const zoneText: Record<Zone, string> = {
  inside: "Inside area",
  outside: "Outside area",
  missing: "Address not found",
  looking: "Checking",
  none: "No address",
}

function ZoneBadge({ zone }: { zone: Zone }) {
  const known = zone === "inside" || zone === "outside"
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap text-sm ${
        zone === "inside"
          ? "border border-red bg-red px-2.5 py-1 text-cream"
          : zone === "outside"
            ? "border border-red px-2.5 py-1 text-red"
            : "opacity-70"
      }`}
    >
      {known && (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-3 w-3"
          aria-hidden
        >
          <path d={zone === "inside" ? "M1.5 6.5l3 3 6-7" : "M2 2l8 8M10 2l-8 8"} />
        </svg>
      )}
      {zoneText[zone]}
    </span>
  )
}

/** Shown in place of private data where the admin has not been opened up. */
export function Locked({ what }: { what: string }) {
  return (
    <p className="mt-10 max-w-xl border border-red-deep/25 p-5">
      {what} are locked here. This admin has no login yet, so customer details stay hidden until one
      is added.
    </p>
  )
}

const field = "mt-1.5 block h-11 w-full border border-red-deep/40 bg-transparent px-3"

const day = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
const time = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
/** The start of a picked day, or of the day `plus` days after it. */
const startOf = (date: string, plus = 0) => {
  if (!date) return undefined
  const [y, m, d] = date.split("-").map(Number)
  return new Date(y, m - 1, d + plus).getTime()
}

/** Everyone who has sent a form, with search and a details panel. */
export function Contacts() {
  const [q, setQ] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [only, setOnly] = useState<"all" | "inside" | "outside">("all")
  const [shown, setShown] = useState(PAGE)
  const [openId, setOpenId] = useState<string | null>(null)

  const live = useQuery(api.contacts.list, { from: startOf(from), to: startOf(to, 1) })
  // keep the last results up while a new date range loads
  const [data, setData] = useState(live)
  if (live !== undefined && live !== data) setData(live)

  const saved = useQuery(api.serviceArea.get)
  const area = saved === undefined ? undefined : (saved ?? defaultArea)

  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const found = (data?.contacts ?? [])
    .map((c) => ({ c, zone: zoneOf(c, area) }))
    .filter(
      ({ c, zone }) =>
        (only === "all" || zone === only) &&
        words.every((w) => c.name.toLowerCase().includes(w) || c.zip.startsWith(w)),
    )
  const open = data?.contacts.find((c) => c.id === openId)
  const filtered = !!(q || from || to || only !== "all")
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setShown(PAGE)
  }

  return (
    <div className="px-6 py-10 md:px-12">
      <h1 className="font-display text-[2.1rem] md:text-[4.4rem]">Contacts</h1>
      <p className="mt-3 max-w-xl opacity-80">
        Everyone who has sent a form, newest first. Each job is checked against your current service
        area.
      </p>

      {data === null ? (
        <Locked what="Contacts" />
      ) : (
        <>
          <div className="mt-10 grid grid-cols-2 items-end gap-4 md:grid-cols-[minmax(0,1fr)_11rem_11rem_12rem]">
            <label className="col-span-2 text-sm md:col-span-1">
              Name or zip code
              <input
                type="search"
                value={q}
                onChange={(e) => reset(setQ)(e.target.value)}
                className={field}
              />
            </label>
            <label className="text-sm">
              From
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => reset(setFrom)(e.target.value)}
                className={field}
              />
            </label>
            <label className="text-sm">
              To
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => reset(setTo)(e.target.value)}
                className={field}
              />
            </label>
            <label className="col-span-2 text-sm md:col-span-1">
              Service area
              <span className="relative block">
                <select
                  value={only}
                  onChange={(e) => reset(setOnly)(e.target.value as typeof only)}
                  className={`${field} appearance-none pr-9`}
                >
                  <option value="all">Inside and outside</option>
                  <option value="inside">Inside only</option>
                  <option value="outside">Outside only</option>
                </select>
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-4 h-3 w-3"
                >
                  <path d="M1.5 4l4.5 4.5L10.5 4" />
                </svg>
              </span>
            </label>
          </div>

          <div className="mt-6 flex min-h-6 items-center gap-5 text-sm">
            <p role="status">
              {data === undefined
                ? "Loading"
                : `${found.length} ${found.length === 1 ? "contact" : "contacts"}`}
            </p>
            {filtered && (
              <button
                className="underline"
                onClick={() => {
                  setQ("")
                  setFrom("")
                  setTo("")
                  setOnly("all")
                }}
              >
                Clear search
              </button>
            )}
          </div>
          {data?.capped && (
            <p className="mt-2 text-sm">
              Only the newest contacts are loaded. Pick dates to see older ones.
            </p>
          )}

          <ul
            className={`mt-3 border-t border-red-deep/25 transition-opacity ${live === undefined ? "opacity-60" : ""}`}
          >
            {found.slice(0, shown).map(({ c, zone }) => (
              <li key={c.id} className="border-b border-red-deep/25">
                <button
                  aria-haspopup="dialog"
                  onClick={() => setOpenId(c.id)}
                  className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 px-3 py-4 text-left transition-colors hover:bg-red/10 md:grid-cols-[8rem_minmax(0,1.2fr)_minmax(0,1fr)_4rem_11rem_1rem]"
                >
                  <span className="order-2 text-sm opacity-75 md:order-none">{day(c.at)}</span>
                  <span className="order-1 truncate font-semibold md:order-none">{c.name}</span>
                  <span className="order-4 truncate text-sm md:order-none">
                    {c.service || kinds[c.kind]}
                  </span>
                  <span className="order-3 text-right text-sm tabular-nums md:order-none md:text-left">
                    {c.zip}
                  </span>
                  <span className="order-5 col-span-2 mt-1 md:order-none md:col-span-1 md:mt-0">
                    <ZoneBadge zone={zone} />
                  </span>
                  <svg
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    aria-hidden
                    className="hidden h-3 w-3 transition-transform group-hover:translate-x-1 md:block"
                  >
                    <path d="M4 1.5L8.5 6 4 10.5" />
                  </svg>
                </button>
              </li>
            ))}
            {data && !found.length && (
              <li className="py-10">
                {filtered ? "No contacts match that search." : "No one has sent a form yet."}
              </li>
            )}
          </ul>
          {found.length > shown && (
            <div className="mt-8">
              <Button arrow={false} onClick={() => setShown(shown + PAGE)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}
      {open && (
        <Details
          key={open.id}
          contact={open}
          zone={zoneOf(open, area)}
          area={area ?? []}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  )
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-b border-red-deep/20 py-3">
      <dt className="text-sm opacity-75">{name}</dt>
      <dd className="whitespace-pre-wrap break-words">{children}</dd>
    </div>
  )
}

/** One contact in full, sliding in from the right. */
function Details({
  contact: c,
  zone,
  area,
  onClose,
}: {
  contact: Contact
  zone: Zone
  area: Poly[]
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
  }, [])
  // the map only reaches about 20 miles from downtown
  const onMap =
    c.place &&
    Math.hypot((c.place.lon - PGH[0]) * Math.cos((PGH[1] * Math.PI) / 180), c.place.lat - PGH[1]) <
      0.28

  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-name"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      data-lenis-prevent
      className="admin-panel fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-lg overflow-y-auto border-l border-red-deep/30 bg-cream text-red-deep backdrop:bg-dirt/50"
    >
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-6">
          <h2 id="contact-name" className="min-w-0 break-words text-2xl font-semibold">
            {c.name}
          </h2>
          <Button size="sm" arrow={false} onClick={() => ref.current?.close()}>
            Close
          </Button>
        </div>
        <div className="mt-4">
          <ZoneBadge zone={zone} />
          {c.place?.by === "zip" && (
            <p className="mt-2 text-sm opacity-80">
              Judged by the middle of the zip code, as the exact address was not found.
            </p>
          )}
        </div>

        <dl className="mt-6 border-t border-red-deep/20">
          <Row name="Received">
            {day(c.at)}, {time(c.at)}
          </Row>
          <Row name="Asked about">{kinds[c.kind]}</Row>
          {c.service && <Row name="Service">{c.service}</Row>}
          {c.phone && (
            <Row name="Phone">
              <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="underline">
                {c.phone}
              </a>
            </Row>
          )}
          {c.email && (
            <Row name="Email">
              <a href={`mailto:${encodeURIComponent(c.email)}`} className="underline">
                {c.email}
              </a>
            </Row>
          )}
          {c.address && <Row name="Address">{c.address}</Row>}
          {c.zip && <Row name="Zip code">{c.zip}</Row>}
          {c.message && <Row name="Message">{c.message}</Row>}
        </dl>

        {c.place && onMap && (
          <div className="relative mt-6 aspect-square overflow-hidden" data-theme="dark">
            <ZoneMap className="absolute inset-0" polygons={area} pin={c.place} still />
          </div>
        )}
      </div>
    </dialog>
  )
}
