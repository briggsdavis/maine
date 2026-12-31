import { v } from "convex/values"
import type { Doc } from "./_generated/dataModel"
import { internal } from "./_generated/api"
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
} from "./_generated/server"
import { adminOpen, requireAdmin } from "./access"
import { findAddress, findZip, withCity } from "./geocode"
import { place } from "./schema"

const LIMIT = 1000
const leadId = v.union(v.id("inspections"), v.id("messages"))

/** The zip an address ends with, for the forms that have no zip field of their own. */
const zipIn = (address: string) => /\b(\d{5})(?:-\d{4})?\s*$/.exec(address)?.[1] ?? ""

const contact = v.object({
  id: leadId,
  at: v.number(),
  kind: v.union(v.literal("inspection"), v.literal("emergency"), v.literal("general")),
  name: v.string(),
  phone: v.string(),
  email: v.string(),
  address: v.string(),
  zip: v.string(),
  service: v.string(),
  message: v.string(),
  /** Missing while it is being looked up; null when it could not be found. */
  place: v.optional(place),
  /** Nobody has opened it in the admin yet. */
  isNew: v.boolean(),
})

const fromInspection = (d: Doc<"inspections">) => ({
  id: d._id,
  at: d._creationTime,
  kind: "inspection" as const,
  name: `${d.firstName} ${d.lastName}`.trim(),
  phone: d.phone,
  email: "",
  address: d.address,
  zip: d.zip,
  service: d.service,
  message: "",
  place: d.place,
  isNew: !d.seen,
})
const fromMessage = (d: Doc<"messages">) => ({
  id: d._id,
  at: d._creationTime,
  kind: d.kind,
  name: d.name,
  phone: d.phone,
  email: d.email,
  address: d.address,
  zip: zipIn(d.address),
  service: "",
  message: d.message,
  place: d.place,
  isNew: !d.seen,
})

/** Everyone who got in touch between two moments, newest first. Null when the admin is locked. */
export const list = query({
  args: { from: v.optional(v.number()), to: v.optional(v.number()) },
  returns: v.union(v.null(), v.object({ capped: v.boolean(), contacts: v.array(contact) })),
  handler: async (ctx, { from = 0, to = Number.MAX_SAFE_INTEGER }) => {
    if (!adminOpen()) return null
    const [inspections, messages] = await Promise.all([
      ctx.db
        .query("inspections")
        .withIndex("by_creation_time", (q) => q.gte("_creationTime", from).lt("_creationTime", to))
        .order("desc")
        .take(LIMIT),
      ctx.db
        .query("messages")
        .withIndex("by_creation_time", (q) => q.gte("_creationTime", from).lt("_creationTime", to))
        .order("desc")
        .take(LIMIT),
    ])
    return {
      capped: inspections.length === LIMIT || messages.length === LIMIT,
      contacts: [...inspections.map(fromInspection), ...messages.map(fromMessage)].sort(
        (a, b) => b.at - a.at,
      ),
    }
  },
})

/* ---------- new contacts ---------- */

/** How many contacts nobody has opened, up to 100. Null when the admin is locked. */
export const unread = query({
  args: {},
  returns: v.union(v.null(), v.number()),
  handler: async (ctx) => {
    if (!adminOpen()) return null
    const [inspections, messages] = await Promise.all([
      ctx.db
        .query("inspections")
        .withIndex("by_seen", (q) => q.eq("seen", undefined))
        .take(100),
      ctx.db
        .query("messages")
        .withIndex("by_seen", (q) => q.eq("seen", undefined))
        .take(100),
    ])
    return Math.min(100, inspections.length + messages.length)
  },
})

export const markSeen = mutation({
  args: { id: leadId },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireAdmin()
    if (await ctx.db.get(id)) await ctx.db.patch(id, { seen: true })
    return null
  },
})

/** Marks everything sent up to a moment as seen, a batch at a time. */
async function seeUpTo(ctx: MutationCtx, before: number) {
  const batch = 500
  const rows = [
    ...(await ctx.db
      .query("inspections")
      .withIndex("by_seen", (q) => q.eq("seen", undefined).lte("_creationTime", before))
      .take(batch)),
    ...(await ctx.db
      .query("messages")
      .withIndex("by_seen", (q) => q.eq("seen", undefined).lte("_creationTime", before))
      .take(batch)),
  ]
  for (const d of rows) await ctx.db.patch(d._id, { seen: true })
  if (rows.length >= batch) await ctx.scheduler.runAfter(0, internal.contacts.seeRest, { before })
}

/** `before` is the newest contact on screen, so one arriving at that moment stays new. */
export const markAllSeen = mutation({
  args: { before: v.number() },
  returns: v.null(),
  handler: async (ctx, { before }) => {
    requireAdmin()
    await seeUpTo(ctx, before)
    return null
  },
})

export const seeRest = internalMutation({
  args: { before: v.number() },
  returns: v.null(),
  handler: async (ctx, { before }) => {
    await seeUpTo(ctx, before)
    return null
  },
})

/* ---------- putting each job on the map, so it can be checked against the service area ---------- */

export const whereabouts = internalQuery({
  args: { id: leadId },
  returns: v.union(v.null(), v.object({ address: v.string(), zip: v.string() })),
  handler: async (ctx, { id }) => {
    const d = await ctx.db.get(id)
    if (!d) return null
    return { address: d.address, zip: "zip" in d ? d.zip : zipIn(d.address) }
  },
})

export const setPlace = internalMutation({
  args: { id: leadId, place },
  returns: v.null(),
  handler: async (ctx, a) => {
    if (await ctx.db.get(a.id)) await ctx.db.patch(a.id, { place: a.place })
    return null
  },
})

/**
 * Finds a contact's address, or failing that the middle of their zip. Only the address is sent to
 * the lookup services, never the name or phone. Tried again a little later if a service is down.
 */
export const locate = internalAction({
  args: { id: leadId, attempt: v.optional(v.number()) },
  returns: v.null(),
  handler: async (ctx, { id, attempt = 1 }) => {
    const lead = await ctx.runQuery(internal.contacts.whereabouts, { id })
    if (!lead) return null
    const zip = /^\d{5}/.exec(lead.zip.trim())?.[0] ?? ""
    let failed = false
    const attemptTo = async <T>(fn: () => Promise<T>) => {
      try {
        return await fn()
      } catch {
        failed = true
        return null
      }
    }

    const query = zip && !lead.address.includes(zip) ? `${lead.address}, ${zip}` : lead.address
    const matches = await attemptTo(() => findAddress(withCity(query)))
    const exact = matches?.find((m) => !zip || m.zip === zip)
    let found: { lon: number; lat: number; by: "address" | "zip" } | null = null
    if (exact) found = { lon: exact.lon, lat: exact.lat, by: "address" }
    else if (zip) {
      const middle = await attemptTo(() => findZip(zip))
      if (middle) found = { lon: middle.lon, lat: middle.lat, by: "zip" }
    }

    // a rough answer is worth showing while a better one is still being tried for
    if (found || !failed || attempt >= 4)
      await ctx.runMutation(internal.contacts.setPlace, { id, place: found })
    if (failed && attempt < 4)
      await ctx.scheduler.runAfter(attempt * 10 * 60_000, internal.contacts.locate, {
        id,
        attempt: attempt + 1,
      })
    return null
  },
})

/** Looks up contacts from before this existed: npx convex run contacts:locateMissing */
export const locateMissing = internalMutation({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const rows = [
      ...(await ctx.db.query("inspections").order("desc").take(LIMIT)),
      ...(await ctx.db.query("messages").order("desc").take(LIMIT)),
    ].filter((d) => d.place === undefined && d.address)
    // spaced out, as the lookup services ask for no more than about one a second
    for (const [i, d] of rows.entries())
      await ctx.scheduler.runAfter(i * 1500, internal.contacts.locate, { id: d._id })
    return rows.length
  },
})
