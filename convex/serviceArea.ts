import { ConvexError, v } from "convex/values"
import { action, mutation, query } from "./_generated/server"
import { AGENT, findAddress, findZip, withCity } from "./geocode"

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

    if (/^\d{5}$/.test(query)) {
      return await findZip(query).catch(() => null)
    }

    try {
      const m = (await findAddress(withCity(query))).find((m) => inBox(m.lon, m.lat))
      if (m) return { lon: m.lon, lat: m.lat, label: m.label }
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
    const res = await fetch(url, { headers: AGENT })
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
