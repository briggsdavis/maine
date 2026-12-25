import { useQuery } from "convex/react"
import { useEffect, useMemo, useState } from "react"
import { api } from "../../convex/_generated/api"
import { useContent } from "./content"
import { areaNotes } from "./data"
import { edit, locked } from "./editing"
import { defaultArea, insideArea, isCircle, type Shape } from "./map"
import { Button } from "./shell"
import { snapshot } from "./snapshot"

export type Spot = [name: string, lon: number, lat: number]
/** A big area, such as the South Hills or a county, with everything in it that the map can reach. */
export type Region = { name: string; towns: Spot[]; zips: Spot[] }
type Served = { name: string; towns: string[]; zips: string[] }

// built by scripts/places.py: areas nearest first, towns largest first
let loading: Promise<Region[]> | undefined
const load = () =>
  (loading ??= import("./places.json").then((m) => m.default as unknown as Region[]))

/** The middle of a zip code within the map's reach, from the site's own list. */
export async function localZip(zip: string) {
  const regions = await load()
  const hit = regions.flatMap((r) => r.zips).find((z) => z[0] === zip)
  return hit && { lon: hit[1], lat: hit[2], label: `Zip ${zip}` }
}

/** What of each big area lies inside the drawn service area. A place counts if its middle does. */
function servedBy(shapes: Shape[], regions: Region[]): Served[] {
  const hit = new Set<Spot>()
  const all = regions.flatMap((r) => r.towns)
  for (const s of shapes) {
    const inside = all.filter(([, lon, lat]) => insideArea([s], { lon, lat }))
    inside.forEach((t) => hit.add(t))
    if (inside.length) continue
    // a pocket too small to have the middle of any town in it: name the town it is closest to
    const pts = isCircle(s) ? [s.center] : s
    const [lon, lat] = [0, 1].map((i) => pts.reduce((sum, p) => sum + p[i], 0) / pts.length)
    const far = (t: Spot) => Math.hypot((t[1] - lon) * 0.76, t[2] - lat)
    hit.add(all.reduce((a, b) => (far(b) < far(a) ? b : a)))
  }
  return regions
    .map((r) => ({
      name: r.name,
      // a neighborhood in several parts is there once for each
      towns: [...new Set(r.towns.filter((t) => hit.has(t)).map((t) => t[0]))],
      zips: r.zips.filter(([, lon, lat]) => insideArea(shapes, { lon, lat })).map((z) => z[0]),
    }))
    .filter((r) => r.towns.length || r.zips.length)
}

function useServed() {
  const live = useQuery(api.serviceArea.get)
  const saved = snapshot ? snapshot.area : live
  const [regions, setRegions] = useState<Region[] | undefined>(snapshot?.regions)
  useEffect(() => {
    let here = true
    load().then(
      (r) => here && setRegions(r),
      () => (loading = undefined),
    )
    return () => void (here = false)
  }, [])
  return useMemo(
    () => (saved === undefined || !regions ? undefined : servedBy(saved ?? defaultArea, regions)),
    [saved, regions],
  )
}

const TOWNS = 14
const AREAS = 8

/**
 * Every place inside the service area drawn in the admin, by big area: a name, then its towns as
 * tags, with a rule between. With `zips`, each area's zip codes and common roof problems too.
 */
export function Places({ zips = false, className = "" }: { zips?: boolean; className?: string }) {
  const { t } = useContent()
  const served = useServed()?.filter((a) => zips || a.towns.length)
  // saved pages list everything, folded or not, for readers that cannot press the button
  const [all, setAll] = useState(!!snapshot)
  if (served && !served.length) return null
  return (
    <div className={className}>
      <h2
        data-reveal
        {...edit("home.area.places.title", "line")}
        className="font-display text-[1.7rem] leading-tight md:text-[2.625rem]"
      >
        {t("home.area.places.title")}
      </h2>
      <div
        data-reveal
        {...locked("This list comes from the map. Change the map under Service area.")}
        className="mt-6 min-h-60 border-b border-cream/25 md:mt-8"
      >
        {(all ? served : served?.slice(0, AREAS))?.map((a) => (
          <Area key={a.name} area={a} zips={zips} />
        ))}
      </div>
      {served && served.length > AREAS && (
        <div className="mt-8">
          <Button tone="cream" size="sm" arrow={false} onClick={() => setAll(!all)}>
            {all ? "Show fewer areas" : `Show all ${served.length} areas`}
          </Button>
        </div>
      )}
    </div>
  )
}

function Area({ area, zips }: { area: Served; zips: boolean }) {
  const [all, setAll] = useState(!!snapshot)
  // never a button that would only bring in one or two
  const folds = area.towns.length > TOWNS + 2
  return (
    <div className="grid gap-4 border-t border-cream/25 py-6 md:grid-cols-12 md:gap-8 md:py-7">
      <h3 className="font-display text-[1.4rem] leading-tight md:col-span-3">{area.name}</h3>
      <div className="md:col-span-9">
        {zips && areaNotes[area.name] && (
          <p className="mb-5 max-w-3xl leading-relaxed">{areaNotes[area.name]}</p>
        )}
        {area.towns.length > 0 && (
          <ul className="flex flex-wrap gap-2.5 pl-1">
            {(folds && !all ? area.towns.slice(0, TOWNS) : area.towns).map((town) => (
              <li key={town} className="-skew-x-[10deg] border border-cream/40 px-3.5 py-1.5">
                <span className="inline-block skew-x-[10deg] text-sm">{town}</span>
              </li>
            ))}
            {folds && (
              <li>
                <button
                  data-cuelume-tap=""
                  aria-expanded={all}
                  onClick={() => setAll(!all)}
                  className="-skew-x-[10deg] border border-cream bg-cream px-3.5 py-1.5 text-red-deep transition-colors duration-300 hover:bg-transparent hover:text-cream"
                >
                  <span className="inline-block skew-x-[10deg] text-sm font-semibold">
                    {all ? "Show fewer" : `${area.towns.length - TOWNS} more`}
                  </span>
                </button>
              </li>
            )}
          </ul>
        )}
        {zips && area.zips.length > 0 && (
          <p className={`leading-relaxed ${area.towns.length ? "mt-5" : ""}`}>
            <span className="font-semibold">Zip codes:</span>{" "}
            <span className="opacity-80">{area.zips.join(", ")}</span>
          </p>
        )}
      </div>
    </div>
  )
}
