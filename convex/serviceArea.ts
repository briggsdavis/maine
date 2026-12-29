import { ConvexError, v } from "convex/values"
import { action, mutation, query } from "./_generated/server"
import { AGENT, findAddress, findZip, withCity } from "./geocode"
import { shape } from "./schema"

const isPoint = (pt: number[]) => pt.length === 2 && pt.every(Number.isFinite)

export const get = query({
  args: {},
  returns: v.union(v.null(), v.array(shape)),
  handler: async (ctx) => {
    const row = await ctx.db.query("serviceArea").first()
    return row?.polygons ?? null
  },
})

/** The big areas starred in the admin, by name. */
export const starred = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    const row = await ctx.db.query("serviceArea").first()
    return row?.starred ?? []
  },
})

/** Saved from /admin. There is no login on purpose (requested); anyone who finds /admin can edit. */
export const save = mutation({
  args: { polygons: v.array(shape), starred: v.optional(v.array(v.string())) },
  returns: v.null(),
  handler: async (ctx, { polygons, starred }) => {
    if (polygons.length > 50) throw new ConvexError("Too many zones")
    for (const p of polygons) {
      if (!Array.isArray(p)) {
        if (!isPoint(p.center)) throw new ConvexError("Bad point")
        if (!(p.miles >= 0.5 && p.miles <= 150)) throw new ConvexError("Bad circle size")
        continue
      }
      if (p.length < 3 || p.length > 500) throw new ConvexError("Each zone needs 3 to 500 points")
      if (!p.every(isPoint)) throw new ConvexError("Bad point")
    }
    if (starred && (starred.length > 200 || starred.some((name) => name.length > 100)))
      throw new ConvexError("Too many starred areas")
    // left out, the stars stay as they are
    const change = starred ? { polygons, starred: [...new Set(starred)] } : { polygons }
    const row = await ctx.db.query("serviceArea").first()
    if (row) await ctx.db.patch("serviceArea", row._id, change)
    else await ctx.db.insert("serviceArea", change)
    return null
  },
})

/** What the map covers, 150 miles each way from downtown; geocoder results stay inside it. */
const BOX = { west: -82.85, east: -77.14, south: 38.27, north: 42.61 }
const fromDowntown = (h: { lon: string; lat: string }) =>
  Math.hypot((Number(h.lon) + 79.9959) * 0.76, Number(h.lat) - 40.4406)
const inBox = (lon: number, lat: number) =>
  lon > BOX.west && lon < BOX.east && lat > BOX.south && lat < BOX.north

/** Address or place to a point; null if there is no such place, an error if the lookup itself fails. US Census for street addresses, OpenStreetMap for everything else. */
export const geocode = action({
  args: { q: v.string() },
  returns: v.union(v.null(), v.object({ lon: v.number(), lat: v.number(), label: v.string() })),
  handler: async (_ctx, { q }) => {
    const query = q.trim().slice(0, 200)
    if (!query) return null

    if (/^\d{5}$/.test(query)) {
      return await findZip(query)
    }

    try {
      const m = (await findAddress(withCity(query))).find((m) => inBox(m.lon, m.lat))
      if (m) return { lon: m.lon, lat: m.lat, label: m.label }
    } catch {
      // fall through to OpenStreetMap
    }

    const url = new URL("https://nominatim.openstreetmap.org/search")
    url.searchParams.set("format", "json")
    url.searchParams.set("limit", "10")
    url.searchParams.set("countrycodes", "us")
    url.searchParams.set("bounded", "1")
    url.searchParams.set("viewbox", `${BOX.west},${BOX.north},${BOX.east},${BOX.south}`)
    url.searchParams.set("q", query)
    const res = await fetch(url, { headers: AGENT })
    if (!res.ok) throw new Error(`Place lookup failed: ${res.status}`)
    const hits = (await res.json()) as { lat: string; lon: string; display_name: string }[]
    // the same street name turns up in many towns: an address means the nearest one to downtown
    if (/^\d/.test(query)) hits.sort((a, b) => fromDowntown(a) - fromDowntown(b))
    const h = hits[0]
    if (!h) return null
    return {
      lon: Number(h.lon),
      lat: Number(h.lat),
      label: h.display_name.split(",").slice(0, 3).join(","),
    }
  },
})
