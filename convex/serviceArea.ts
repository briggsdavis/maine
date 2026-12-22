import { ConvexError, v } from "convex/values"
import { action, mutation, query } from "./_generated/server"

const ring = v.array(v.array(v.number()))

export const get = query({
  args: {},
  returns: v.union(v.null(), v.array(ring)),
  handler: async (ctx) => {
    const row = await ctx.db.query("serviceArea").first()
    return row?.polygons ?? null
  },
})

/** Saved from /admin. There is no login on purpose (requested); anyone who finds /admin can edit. */
export const save = mutation({
  args: { polygons: v.array(ring) },
  returns: v.null(),
  handler: async (ctx, { polygons }) => {
    if (polygons.length > 50) throw new ConvexError("Too many zones")
    for (const p of polygons) {
      if (p.length < 3 || p.length > 500) throw new ConvexError("Each zone needs 3 to 500 points")
      for (const pt of p)
        if (pt.length !== 2 || !pt.every(Number.isFinite)) throw new ConvexError("Bad point")
    }
    const row = await ctx.db.query("serviceArea").first()
    if (row) await ctx.db.patch(row._id, { polygons })
    else await ctx.db.insert("serviceArea", { polygons })
    return null
  },
})

/** Pittsburgh box (about 20 miles around downtown) used to keep geocoder results local. */
const BOX = { west: -80.38, east: -79.62, south: 40.15, north: 40.73 }
const inBox = (lon: number, lat: number) =>
  lon > BOX.west && lon < BOX.east && lat > BOX.south && lat < BOX.north

/** Address or place to a point. US Census for street addresses, OpenStreetMap for everything else. */
export const geocode = action({
  args: { q: v.string() },
  returns: v.union(v.null(), v.object({ lon: v.number(), lat: v.number(), label: v.string() })),
  handler: async (_ctx, { q }) => {
    const query = q.trim().slice(0, 200)
    if (!query) return null

    // A bare zip is looked up as one and nothing else, wherever it is, so a far away zip is told
    // it is outside and a made up one is not found. As free text it would match any nearby
    // business with those digits.
    if (/^\d{5}$/.test(query)) {
      const url = new URL("https://nominatim.openstreetmap.org/search")
      url.searchParams.set("format", "json")
      url.searchParams.set("limit", "1")
      url.searchParams.set("countrycodes", "us")
      url.searchParams.set("postalcode", query)
      const res = await fetch(url, { headers: { "User-Agent": "service-area-map/1.0" } })
      if (!res.ok) return null
      const [hit] = (await res.json()) as { lat: string; lon: string; display_name: string }[]
      if (!hit?.display_name.startsWith(query)) return null
      return { lon: Number(hit.lon), lat: Number(hit.lat), label: `Zip ${query}` }
    }

    const withCity = /pittsburgh|, ?pa\b|\b15\d{3}\b/i.test(query)
      ? query
      : `${query}, Pittsburgh, PA`

    try {
      const url = new URL("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress")
      url.searchParams.set("address", withCity)
      url.searchParams.set("benchmark", "Public_AR_Current")
      url.searchParams.set("format", "json")
      const res = await fetch(url)
      if (res.ok) {
        const data = (await res.json()) as {
          result?: {
            addressMatches?: { matchedAddress: string; coordinates: { x: number; y: number } }[]
          }
        }
        const m = data.result?.addressMatches?.find((m) => inBox(m.coordinates.x, m.coordinates.y))
        if (m) return { lon: m.coordinates.x, lat: m.coordinates.y, label: m.matchedAddress }
      }
    } catch {
      // fall through to OpenStreetMap
    }

    const url = new URL("https://nominatim.openstreetmap.org/search")
    url.searchParams.set("format", "json")
    url.searchParams.set("limit", "1")
    url.searchParams.set("countrycodes", "us")
    url.searchParams.set("bounded", "1")
    url.searchParams.set("viewbox", `${BOX.west},${BOX.north},${BOX.east},${BOX.south}`)
    url.searchParams.set("q", query)
    const res = await fetch(url, { headers: { "User-Agent": "service-area-map/1.0" } })
    if (!res.ok) return null
    const hits = (await res.json()) as { lat: string; lon: string; display_name: string }[]
    const h = hits[0]
    if (!h) return null
    return {
      lon: Number(h.lon),
      lat: Number(h.lat),
      label: h.display_name.split(",").slice(0, 3).join(","),
    }
  },
})
