import { play } from "cuelume"
import { useMutation, useQuery } from "convex/react"
import { useCallback, useDeferredValue, useEffect, useRef, useState, type ReactNode } from "react"
import { Link, Navigate, useLocation } from "react-router"
import { api } from "../../convex/_generated/api"
import { Analytics } from "./admin-analytics"
import { Contacts } from "./admin-contacts"
import { defaultArea, isCircle, ZoneMap, type Poly, type Shape } from "./map"
import { useServed } from "./places"
import { Button, Logo } from "./shell"
import { SiteEditor } from "./site-editor"

/* Every page of the site. Those with a path can be edited; the rest are still to come. */
const editable = [
  { label: "Home", to: "/admin/site/home" },
  { label: "About" },
  { label: "Services" },
  { label: "Past Work" },
  { label: "Service Area" },
  { label: "Contact" },
  { label: "FAQ" },
]

/** /admin: a side panel on the left and the chosen tool on the right. No login, as requested. */
export function Admin() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(pathname.startsWith("/admin/site"))
  const dirty = useRef(false)
  const onDirty = useCallback((d: boolean) => void (dirty.current = d), [])

  const item = (to: string, children: ReactNode, className = "") => (
    <Link
      to={to}
      aria-current={pathname === to ? "page" : undefined}
      onClick={(e) => {
        if (pathname === to) e.preventDefault()
        else if (dirty.current && !window.confirm("Leave without saving your changes?"))
          e.preventDefault()
      }}
      className={`block px-4 py-2.5 ${pathname === to ? "bg-red-bright text-cream" : "hover:bg-red/10"} ${className}`}
    >
      {children}
    </Link>
  )

  return (
    <div className="text-red-deep md:pl-60">
      <nav
        aria-label="Admin"
        className="flex flex-col border-b border-red-deep/20 bg-cream md:fixed md:inset-y-0 md:left-0 md:w-60 md:overflow-y-auto md:border-b-0 md:border-r"
      >
        <Logo className="mx-4 mb-8 mt-6 w-40 text-red" />
        <ul>
          <li>{item("/admin/contacts", "Contacts")}</li>
          <li>{item("/admin/analytics", "Analytics")}</li>
          <li>{item("/admin", "Service area")}</li>
          <li>
            <button
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-red/10"
            >
              Site editor
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden
                className={`h-3 w-3 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              >
                <path d="M1.5 4l4.5 4.5L10.5 4" />
              </svg>
            </button>
            {open && (
              <ul className="pb-2 text-sm">
                {editable.map((p) => (
                  <li key={p.label}>
                    {p.to ? (
                      item(p.to, p.label, "!pl-8")
                    ) : (
                      <span className="flex justify-between py-2.5 pl-8 pr-4 opacity-50">
                        {p.label}
                        <span>Coming later</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        </ul>
        <a href="/" target="_blank" className="px-4 py-5 text-sm underline md:mt-auto">
          View site
        </a>
      </nav>
      {pathname === "/admin" ? (
        <AreaEditor />
      ) : pathname === "/admin/contacts" ? (
        <Contacts />
      ) : pathname === "/admin/analytics" ? (
        <Analytics />
      ) : pathname === "/admin/site/home" ? (
        <SiteEditor onDirty={onDirty} />
      ) : (
        <Navigate to="/admin" replace />
      )}
    </div>
  )
}

/** Draw the service area. */
function AreaEditor() {
  const saved = useQuery(api.serviceArea.get)
  const savedStars = useQuery(api.serviceArea.starred)
  const save = useMutation(api.serviceArea.save)
  const [shapes, setShapes] = useState<Shape[] | null>(null)
  const [stars, setStars] = useState<string[] | null>(null)
  const [placing, setPlacing] = useState(false)
  const [draft, setDraft] = useState<Poly | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle")

  // load once from the server, then edit locally until Save
  useEffect(() => {
    if (saved !== undefined && shapes === null) setShapes(saved ?? defaultArea)
  }, [saved, shapes])
  useEffect(() => {
    if (savedStars && stars === null) setStars(savedStars)
  }, [savedStars, stars])
  // dragging a corner changes the shapes many times a second; the list may lag a little behind
  const served = useServed(useDeferredValue(shapes) ?? undefined)

  const change = (p: Shape[]) => {
    setShapes(p)
    setDirty(true)
    setState("idle")
  }
  const zones = shapes ?? []

  const finishDraft = () => {
    if (!draft || draft.length < 3) return
    change([...zones, draft])
    setSelected(zones.length)
    setDraft(null)
  }

  const picked = selected === null ? undefined : zones[selected]

  return (
    <div className="px-6 py-10 md:px-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[2.1rem] md:text-[4.4rem]">Service area editor</h1>
          <p className="mt-3 max-w-xl opacity-80">
            Draw the areas you work in. Clients see them on the map and get told if their address is
            inside. The towns and zip codes listed on the site fill in from here too.
          </p>
        </div>
        <div className="flex items-center gap-5">
          {state === "saved" && <span className="text-sm opacity-70">Saved</span>}
          {state === "error" && <span className="text-sm">Could not save. Please try again.</span>}
          <Button
            disabled={!dirty || !!draft || placing || state === "saving"}
            onClick={async () => {
              setState("saving")
              try {
                await save({ polygons: zones, starred: stars ?? undefined })
                setDirty(false)
                setState("saved")
                play("success")
              } catch {
                setState("error")
                play("error")
              }
            }}
          >
            {state === "saving" ? "Saving" : "Save area"}
          </Button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-12">
        <aside className="space-y-6 md:col-span-3">
          <div className="border border-red-deep/25 p-5">
            <h2 className="font-semibold">Draw</h2>
            {placing ? (
              <>
                <p className="mt-2 text-sm opacity-75">
                  Click the map where the middle of the circle should be.
                </p>
                <div className="mt-4">
                  <Button tone="ghost" size="sm" arrow={false} onClick={() => setPlacing(false)}>
                    Cancel
                  </Button>
                </div>
              </>
            ) : draft ? (
              <>
                <p className="mt-2 text-sm opacity-75">
                  Click the map to add corners ({draft.length} so far). Click the first corner, or
                  Finish, to close the shape.
                </p>
                <div className="mt-4 flex flex-wrap gap-5">
                  <Button size="sm" arrow={false} disabled={draft.length < 3} onClick={finishDraft}>
                    Finish
                  </Button>
                  <Button
                    tone="ghost"
                    size="sm"
                    arrow={false}
                    disabled={!draft.length}
                    onClick={() => setDraft(draft.slice(0, -1))}
                  >
                    Undo corner
                  </Button>
                  <Button tone="ghost" size="sm" arrow={false} onClick={() => setDraft(null)}>
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm opacity-75">
                  Add a circle for a big area, or draw a shape corner by corner for a pocket. Use as
                  many of each as you need.
                </p>
                <div className="mt-4 flex flex-wrap gap-5">
                  <Button
                    size="sm"
                    arrow={false}
                    onClick={() => {
                      setSelected(null)
                      setPlacing(true)
                    }}
                  >
                    Add circle
                  </Button>
                  <Button
                    size="sm"
                    arrow={false}
                    onClick={() => {
                      setSelected(null)
                      setDraft([])
                    }}
                  >
                    Draw shape
                  </Button>
                </div>
              </>
            )}
          </div>

          {picked && isCircle(picked) && (
            <div className="border border-red-deep/25 p-5">
              <h2 className="font-semibold">Circle size</h2>
              <MilesField
                key={selected}
                miles={picked.miles}
                onChange={(miles) =>
                  change(zones.map((z, i) => (i === selected ? { ...picked, miles } : z)))
                }
              />
              <p className="mt-3 text-sm opacity-75">
                Or drag the edge of the circle. Drag its middle dot to move it.
              </p>
            </div>
          )}

          <div className="border border-red-deep/25 p-5">
            <h2 className="font-semibold">Zones</h2>
            <ul className="mt-3 space-y-1">
              {zones.map((z, i) => (
                <li key={i}>
                  <button
                    onClick={() => setSelected(i)}
                    className={`flex w-full justify-between px-4 py-2 text-left text-sm transition-colors duration-300 ${
                      selected === i ? "bg-red-bright text-cream" : "hover:bg-red/10"
                    }`}
                  >
                    {isCircle(z) ? "Circle" : "Shape"} {i + 1}
                    <span className="opacity-70">
                      {isCircle(z) ? `${z.miles} mile radius` : `${z.length} corners`}
                    </span>
                  </button>
                </li>
              ))}
              {!zones.length && <li className="text-sm opacity-60">No zones yet.</li>}
            </ul>
            <div className="mt-4 flex flex-wrap gap-5">
              <Button
                tone="ghost"
                size="sm"
                arrow={false}
                disabled={selected === null}
                onClick={() => {
                  change(zones.filter((_, i) => i !== selected))
                  setSelected(null)
                }}
              >
                Delete zone
              </Button>
              <Button
                tone="ghost"
                size="sm"
                arrow={false}
                disabled={!dirty}
                onClick={() => {
                  setShapes(saved ?? defaultArea)
                  setStars(savedStars ?? null)
                  setDraft(null)
                  setPlacing(false)
                  setSelected(null)
                  setDirty(false)
                }}
              >
                Discard changes
              </Button>
            </div>
          </div>
        </aside>

        <div
          className="relative aspect-square w-full max-w-[84vh] self-start overflow-hidden md:col-span-9"
          data-theme="dark"
        >
          {shapes && (
            <ZoneMap
              className="absolute inset-0"
              shapes={zones}
              edit={{
                placing,
                onPlace: (c) => {
                  change([...zones, c])
                  setSelected(zones.length)
                  setPlacing(false)
                },
                draft,
                selected,
                onDraft: setDraft,
                onShapes: change,
                onSelect: setSelected,
              }}
            />
          )}
        </div>
      </div>

      <section className="mt-14">
        <h2 className="font-display text-[1.7rem] leading-tight md:text-[2.625rem]">
          Areas on the home page
        </h2>
        <p className="mt-3 max-w-xl opacity-80">
          These are the areas your zones reach. Star the ones to show on the home page. The rest
          open with the button under them. With no stars, the home page shows the first four.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {stars &&
            served?.map((a) => {
              const on = stars.includes(a.name)
              return (
                <li key={a.name}>
                  <button
                    data-cuelume-tap=""
                    aria-pressed={on}
                    aria-label={`Show ${a.name} on the home page`}
                    onClick={() => {
                      setStars(on ? stars.filter((n) => n !== a.name) : [...stars, a.name])
                      setDirty(true)
                      setState("idle")
                    }}
                    className={`flex h-full w-full items-center gap-4 border p-4 text-left transition-colors duration-300 ${
                      on ? "border-red-bright bg-red/10" : "border-red-deep/25 hover:bg-red/10"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={on ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                      className="h-7 w-7 shrink-0 text-red-bright"
                      aria-hidden
                    >
                      <path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5l-4.7-4.6 6.5-.9z" />
                    </svg>
                    <span>
                      <span className="block font-semibold">{a.name}</span>
                      <span className="block text-sm opacity-70">
                        {a.towns.length} {a.towns.length === 1 ? "town" : "towns"}, {a.zips.length}{" "}
                        zip {a.zips.length === 1 ? "code" : "codes"}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
        </ul>
        {served && !served.length && <p className="mt-6 text-sm opacity-60">No zones yet.</p>}
      </section>
    </div>
  )
}

/** The radius of a circle, typed in miles. */
function MilesField({ miles, onChange }: { miles: number; onChange: (miles: number) => void }) {
  // what is being typed, which may be empty or half a number; otherwise it follows the map
  const [typing, setTyping] = useState<string | null>(null)
  return (
    <label className="mt-3 flex items-center gap-3 text-sm">
      Radius
      <input
        type="number"
        min={0.5}
        max={150}
        step="any"
        value={typing ?? miles}
        onChange={(e) => {
          setTyping(e.target.value)
          const n = Number(e.target.value)
          if (n >= 0.5 && n <= 150) onChange(n)
        }}
        onBlur={() => setTyping(null)}
        className="w-24 border border-red-deep/30 bg-red-deep/[0.04] px-3 py-2 text-base outline-none focus:border-red"
      />
      miles
    </label>
  )
}
