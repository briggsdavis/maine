import { play } from "cuelume"
import { useMutation, useQuery } from "convex/react"
import { useDeferredValue, useEffect, useState } from "react"
import { api } from "../../convex/_generated/api"
import { defaultArea, isCircle, ZoneMap, type Poly, type Shape } from "../site/map"
import { useServed } from "../site/places"
import { FormDialog } from "./form-dialog"
import { Button, Card, Heading, inputClass, Star, useDirty } from "./ui"

/** The service area being edited, which reaches the site once it is saved. */
function useAreaDraft() {
  const saved = useQuery(api.serviceArea.get)
  const savedStars = useQuery(api.serviceArea.starred)
  const save = useMutation(api.serviceArea.save)
  const [shapes, setShapes] = useState<Shape[] | null>(null)
  const [stars, setStars] = useState<string[] | null>(null)
  const [placing, setPlacing] = useState(false)
  const [draft, setDraft] = useState<Poly | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)

  // load once from the server, then edit locally until Save
  useEffect(() => {
    if (saved !== undefined && shapes === null) setShapes(saved ?? defaultArea)
  }, [saved, shapes])
  useEffect(() => {
    if (savedStars && stars === null) setStars(savedStars)
  }, [savedStars, stars])

  const change = (p: Shape[]) => {
    setShapes(p)
    setDirty(true)
  }
  return {
    zones: shapes ?? [],
    loaded: !!shapes,
    change,
    stars,
    star: (names: string[]) => {
      setStars(names)
      setDirty(true)
    },
    placing,
    setPlacing,
    draft,
    setDraft,
    selected,
    setSelected,
    dirty,
    /** Still adding a circle or drawing a shape, which has to be finished first. */
    drawing: placing || !!draft,
    discard: () => {
      setShapes(saved ?? defaultArea)
      setStars(savedStars ?? null)
      setDraft(null)
      setPlacing(false)
      setSelected(null)
      setDirty(false)
    },
    save: async () => {
      await save({ polygons: shapes ?? [], starred: stars ?? undefined })
      setDirty(false)
    },
  }
}

/** Draw the service area. */
export function AreaEditor({ onDirty }: { onDirty: (dirty: boolean) => void }) {
  const area = useAreaDraft()
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle")
  useDirty(area.dirty, onDirty)
  return (
    <div>
      <Heading
        title="Service area editor"
        text="Draw the areas you work in. Clients see them on the map and get told if their address is inside. The towns and zip codes listed on the site fill in from here too."
      >
        <div className="flex items-center gap-3">
          {state === "saved" && !area.dirty && <span className="text-sm opacity-70">Saved</span>}
          {state === "error" && <span className="text-sm">Could not save. Please try again.</span>}
          <Button
            solid
            disabled={!area.dirty || area.drawing || state === "saving"}
            onClick={async () => {
              setState("saving")
              try {
                await area.save()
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
      </Heading>

      <div className="mt-8">
        <AreaFields area={area} />
      </div>
    </div>
  )
}

/** The same in a window, opened by clicking the map in the site editor. */
export function AreaForm({ onClose }: { onClose: () => void }) {
  const area = useAreaDraft()
  return (
    <FormDialog
      title="Edit service area"
      changed={area.dirty || !!area.draft?.length}
      missing={area.drawing && "Finish what you are drawing, or cancel it."}
      onSave={area.save}
      onClose={onClose}
    >
      <AreaFields area={area} mapClass="h-[60svh] lg:h-[max(28rem,calc(100svh-19rem))]" />
    </FormDialog>
  )
}

/** The drawing tools beside the map, with the areas it reaches under them. */
function AreaFields({
  area,
  mapClass = "h-[70svh] lg:h-[max(34rem,calc(100svh-10rem))]",
}: {
  area: ReturnType<typeof useAreaDraft>
  mapClass?: string
}) {
  const {
    zones,
    change,
    stars,
    star,
    placing,
    setPlacing,
    draft,
    setDraft,
    selected,
    setSelected,
  } = area
  // dragging a corner changes the shapes many times a second; the list may lag a little behind
  const served = useServed(useDeferredValue(area.loaded ? zones : undefined))

  const finishDraft = () => {
    if (!draft || draft.length < 3) return
    change([...zones, draft])
    setSelected(zones.length)
    setDraft(null)
  }

  const picked = selected === null ? undefined : zones[selected]

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <Card>
            <h2 className="font-semibold">Draw</h2>
            {placing ? (
              <>
                <p className="mt-2 text-sm opacity-75">
                  Click the map where the middle of the circle should be.
                </p>
                <div className="mt-4">
                  <Button small onClick={() => setPlacing(false)}>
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
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button small solid disabled={draft.length < 3} onClick={finishDraft}>
                    Finish
                  </Button>
                  <Button
                    small
                    disabled={!draft.length}
                    onClick={() => setDraft(draft.slice(0, -1))}
                  >
                    Undo corner
                  </Button>
                  <Button small onClick={() => setDraft(null)}>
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
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    small
                    onClick={() => {
                      setSelected(null)
                      setPlacing(true)
                    }}
                  >
                    Add circle
                  </Button>
                  <Button
                    small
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
          </Card>

          {picked && isCircle(picked) && (
            <Card>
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
            </Card>
          )}

          <Card>
            <h2 className="font-semibold">Zones</h2>
            <ul className="mt-3 space-y-1">
              {zones.map((z, i) => (
                <li key={i}>
                  <button
                    onClick={() => setSelected(i)}
                    className={`flex w-full justify-between rounded-lg px-4 py-2 text-left text-sm transition-colors duration-300 ${
                      selected === i ? "bg-g-blue text-white" : "hover:bg-black/5"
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
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                small
                disabled={selected === null}
                onClick={() => {
                  change(zones.filter((_, i) => i !== selected))
                  setSelected(null)
                }}
              >
                Delete zone
              </Button>
              <Button small disabled={!area.dirty} onClick={area.discard}>
                Discard changes
              </Button>
            </div>
          </Card>
        </aside>

        <div
          className={`relative min-h-96 w-full overflow-hidden rounded-2xl ${mapClass}`}
          data-theme="dark"
        >
          {area.loaded && (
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
        <h2 className="text-xl font-bold">Areas on the home page</h2>
        <p className="mt-3 max-w-2xl text-black/70">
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
                    onClick={() =>
                      star(on ? stars.filter((n) => n !== a.name) : [...stars, a.name])
                    }
                    className={`flex h-full w-full items-center gap-4 rounded-2xl border p-4 text-left transition-colors duration-300 ${
                      on ? "border-g-yellow bg-g-yellow/10" : "border-black/15 hover:bg-black/5"
                    }`}
                  >
                    <Star on={on} className="h-7 w-7 shrink-0" />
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
    </>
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
        className={`${inputClass} !w-24`}
      />
      miles
    </label>
  )
}
