import { play } from "cuelume"
import { useMutation, useQuery } from "convex/react"
import { useEffect, useState } from "react"
import { api } from "../../convex/_generated/api"
import { defaultArea, ZoneMap, type Poly } from "./map"
import { Rise, usePageMotion } from "./motion"
import { Button } from "./shell"

/** /admin: draw the service area. No login, as requested. */
export function Admin() {
  const root = usePageMotion()
  const saved = useQuery(api.serviceArea.get)
  const save = useMutation(api.serviceArea.save)
  const [polygons, setPolygons] = useState<Poly[] | null>(null)
  const [draft, setDraft] = useState<Poly | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [dirty, setDirty] = useState(false)
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle")

  // load once from the server, then edit locally until Save
  useEffect(() => {
    if (saved !== undefined && polygons === null) setPolygons(saved ?? defaultArea)
  }, [saved, polygons])

  const change = (p: Poly[]) => {
    setPolygons(p)
    setDirty(true)
    setState("idle")
  }
  const zones = polygons ?? []

  const finishDraft = () => {
    if (!draft || draft.length < 3) return
    change([...zones, draft])
    setSelected(zones.length)
    setDraft(null)
  }

  return (
    <div ref={root} className="px-6 pb-4 pt-32 md:px-12 md:pb-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[2.1rem] md:text-[4.4rem]">
            <Rise>Service area editor</Rise>
          </h1>
          <p data-reveal className="mt-3 max-w-xl opacity-80">
            Draw the areas you work in. Clients see them on the home page map and get told if their
            address is inside.
          </p>
        </div>
        <div data-reveal className="flex items-center gap-5">
          {state === "saved" && <span className="text-sm opacity-70">Saved</span>}
          {state === "error" && (
            <span className="text-sm">Could not save. Check each zone has at least 3 corners.</span>
          )}
          <Button
            disabled={!dirty || !!draft || state === "saving"}
            onClick={async () => {
              setState("saving")
              try {
                await save({ polygons: zones })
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
        <aside data-reveal className="space-y-6 md:col-span-3">
          <div className="border border-red-deep/25 p-5">
            <h2 className="font-semibold">Draw</h2>
            {draft ? (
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
                  Start a new zone, then click the map to place its corners. Drag any corner to
                  adjust it.
                </p>
                <div className="mt-4">
                  <Button
                    className="px-4 py-2"
                    onClick={() => {
                      setSelected(null)
                      setDraft([])
                    }}
                  >
                    New zone
                  </Button>
                </div>
              </>
            )}
          </div>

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
                    Zone {i + 1}
                    <span className="opacity-70">{z.length} corners</span>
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
                  setPolygons(saved ?? defaultArea)
                  setDraft(null)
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
          data-reveal
          className="relative h-[72vh] overflow-hidden md:col-span-9"
          data-theme="dark"
        >
          {polygons && (
            <ZoneMap
              className="absolute inset-0"
              polygons={zones}
              edit={{
                draft,
                selected,
                onDraft: setDraft,
                onPolygons: change,
                onSelect: setSelected,
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
