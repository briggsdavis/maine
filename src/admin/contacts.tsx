import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { Button, Chevron, Heading, inputClass, Locked, Select } from "./ui"
import { defaultArea, insideArea, onMap, ZoneMap, type Shape } from "../site/map"

type Contact = NonNullable<FunctionReturnType<typeof api.contacts.list>>["contacts"][number]
type Zone = "inside" | "outside" | "missing" | "looking" | "none"

const kinds = {
  inspection: "Inspection",
  emergency: "Emergency repair",
  general: "General question",
}
const PAGE = 50

/** What they asked about: the service they picked, or else the kind of form. */
const reasonOf = (c: Contact) => c.service || kinds[c.kind]

const digits = (s: string) => s.replace(/\D/g, "")

/** Whether every word typed is somewhere in the contact. Phone numbers match however written. */
function matches(c: Contact, words: string[]) {
  const text = [c.name, kinds[c.kind], c.service, c.zip, c.email, c.address, c.message, c.phone]
    .join("\n")
    .toLowerCase()
  const phone = digits(c.phone)
  return words.every(
    (w) => text.includes(w) || (/^[\d()+.-]{3,}$/.test(w) && phone.includes(digits(w))),
  )
}

/** Where a contact's job is against the service area as it is drawn right now. */
function zoneOf(c: Contact, area: Shape[] | undefined): Zone {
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
          ? "rounded-full bg-g-green/15 px-3 py-1 font-semibold text-[#0d652d]"
          : zone === "outside"
            ? "rounded-full bg-g-red/12 px-3 py-1 font-semibold text-[#a50e0e]"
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

const none = { reason: "", zip: "", zone: "", status: "", from: "", to: "" }

/** Each different value once, in order. */
const unique = (values: string[]) => [...new Set(values.filter(Boolean))].sort()

/** Everyone who has sent a form, with search, filters and a details panel. */
export function Contacts() {
  const [q, setQ] = useState("")
  const [by, setBy] = useState(none)
  const [shown, setShown] = useState(PAGE)
  const [openId, setOpenId] = useState<string | null>(null)
  const markSeen = useMutation(api.contacts.markSeen)
  const markAllSeen = useMutation(api.contacts.markAllSeen)

  const live = useQuery(api.contacts.list, { from: startOf(by.from), to: startOf(by.to, 1) })
  // keep the last results up while a new date range loads
  const [data, setData] = useState(live)
  if (live !== undefined && live !== data) setData(live)

  const saved = useQuery(api.serviceArea.get)
  const area = saved === undefined ? undefined : (saved ?? defaultArea)

  const all = data?.contacts ?? []
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const found = all
    .map((c) => ({ c, zone: zoneOf(c, area) }))
    .filter(
      ({ c, zone }) =>
        (!by.reason || by.reason === c.kind || by.reason === c.service) &&
        (!by.zip || by.zip === c.zip) &&
        (!by.zone || by.zone === zone) &&
        (!by.status || (by.status === "new") === c.isNew) &&
        matches(c, words),
    )
  const open = all.find((c) => c.id === openId)
  const filtered = !!q || Object.values(by).some(Boolean)
  const filter = (key: keyof typeof none) => (v: string) => {
    setBy({ ...by, [key]: v })
    setShown(PAGE)
  }

  return (
    <div>
      <Heading title="Contacts" text="Everyone who has sent a form on your site, newest first.">
        {all.some((c) => c.isNew) && (
          <Button onClick={() => void markAllSeen({ before: all[0].at })}>Mark all as read</Button>
        )}
      </Heading>

      {data === null ? (
        <Locked what="Contacts" />
      ) : (
        <>
          <label className="mt-8 block text-sm font-semibold">
            Search
            <input
              type="search"
              value={q}
              placeholder="Name, reason, zip code, phone, email or address"
              onChange={(e) => {
                setQ(e.target.value)
                setShown(PAGE)
              }}
              className={`${inputClass} mt-1.5`}
            />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
            <Select label="Reason for inquiry" value={by.reason} onChange={filter("reason")}>
              <option value="">All reasons</option>
              <optgroup label="Type">
                {Object.entries(kinds).map(([kind, name]) => (
                  <option key={kind} value={kind}>
                    {name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Service needed">
                {unique(all.map((c) => c.service)).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </optgroup>
            </Select>
            <Select label="Zip code" value={by.zip} onChange={filter("zip")}>
              <option value="">All zip codes</option>
              {unique(all.map((c) => c.zip)).map((z) => (
                <option key={z}>{z}</option>
              ))}
            </Select>
            <Select label="Service area" value={by.zone} onChange={filter("zone")}>
              <option value="">Inside and outside</option>
              <option value="inside">Inside only</option>
              <option value="outside">Outside only</option>
            </Select>
            <Select label="Status" value={by.status} onChange={filter("status")}>
              <option value="">New and read</option>
              <option value="new">New only</option>
              <option value="read">Read only</option>
            </Select>
            <label className="min-w-0 text-sm font-semibold">
              From
              <input
                type="date"
                value={by.from}
                max={by.to || undefined}
                onChange={(e) => filter("from")(e.target.value)}
                className={`${inputClass} mt-1.5`}
              />
            </label>
            <label className="min-w-0 text-sm font-semibold">
              To
              <input
                type="date"
                value={by.to}
                min={by.from || undefined}
                onChange={(e) => filter("to")(e.target.value)}
                className={`${inputClass} mt-1.5`}
              />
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
                  setBy(none)
                  setShown(PAGE)
                }}
              >
                Clear search and filters
              </button>
            )}
          </div>
          {data?.capped && (
            <p className="mt-2 text-sm">
              Only the newest contacts are loaded. Pick dates to see older ones.
            </p>
          )}

          <ul
            className={`mt-3 divide-y divide-black/8 overflow-hidden rounded-2xl border border-black/12 transition-opacity ${live === undefined ? "opacity-60" : ""}`}
          >
            {found.slice(0, shown).map(({ c, zone }) => (
              <li key={c.id}>
                <button
                  aria-haspopup="dialog"
                  onClick={() => {
                    setOpenId(c.id)
                    if (c.isNew) void markSeen({ id: c.id })
                  }}
                  className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-black/4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_4rem_10rem_7rem_1rem]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={`truncate ${c.isNew ? "font-bold" : ""}`}>{c.name}</span>
                    {c.isNew && (
                      <span className="shrink-0 rounded-full bg-[#d93025] px-2 text-xs font-semibold leading-5 text-white">
                        New
                      </span>
                    )}
                  </span>
                  <span className="order-3 truncate text-sm lg:order-none">{reasonOf(c)}</span>
                  <span className="order-2 text-right text-sm tabular-nums lg:order-none lg:text-left">
                    {c.zip}
                  </span>
                  <span className="order-5 col-span-2 mt-1 lg:order-none lg:col-span-1 lg:mt-0">
                    <ZoneBadge zone={zone} />
                  </span>
                  <span className="order-4 text-right text-sm text-black/70 lg:order-none lg:text-left">
                    {day(c.at)}
                  </span>
                  <Chevron className="hidden -rotate-90 transition-transform group-hover:translate-x-1 lg:block" />
                </button>
              </li>
            ))}
            {data && !found.length && (
              <li className="px-5 py-10">
                {filtered ? "No contacts match that." : "No one has sent a form yet."}
              </li>
            )}
          </ul>
          {found.length > shown && (
            <div className="mt-8">
              <Button onClick={() => setShown(shown + PAGE)}>Show more</Button>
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
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-b border-black/12 py-3">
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
  area: Shape[]
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (!d.open) d.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-name"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="admin-panel fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-lg overflow-y-auto overscroll-contain bg-white text-[#111] shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-6">
          <h2 id="contact-name" className="min-w-0 break-words text-2xl font-bold">
            {c.name}
          </h2>
          <Button small onClick={() => ref.current?.close()}>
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

        <dl className="mt-6 border-t border-black/12">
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

        {c.place && onMap(c.place) && (
          <div
            className="relative mt-6 aspect-square overflow-hidden rounded-2xl"
            data-theme="dark"
          >
            <ZoneMap className="absolute inset-0" shapes={area} pin={c.place} still />
          </div>
        )}
      </div>
    </dialog>
  )
}
