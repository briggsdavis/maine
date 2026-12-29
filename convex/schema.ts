import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

/** Where a contact's address is: its exact spot, the middle of its zip, or null if not found. */
export const place = v.union(
  v.null(),
  v.object({
    lon: v.number(),
    lat: v.number(),
    by: v.union(v.literal("address"), v.literal("zip")),
  }),
)

/** A zone: a drawn ring of [lon, lat] points, or a circle around one. */
export const shape = v.union(
  v.array(v.array(v.number())),
  v.object({ center: v.array(v.number()), miles: v.number() }),
)

export default defineSchema({
  users: defineTable({}),
  inspections: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    address: v.string(),
    zip: v.string(),
    service: v.string(),
    place: v.optional(place),
  }),
  /** The service area. One row holding every zone, drawn or circle. */
  serviceArea: defineTable({
    polygons: v.array(shape),
    /** Names of the big areas starred in the admin, which the home page shows first. */
    starred: v.optional(v.array(v.string())),
  }),
  /** Site editor changes: one row per edited field, holding either its text or its image. */
  siteContent: defineTable({
    key: v.string(),
    text: v.optional(v.string()),
    image: v.optional(v.id("_storage")),
  }).index("by_key", ["key"]),
  messages: defineTable({
    kind: v.union(v.literal("emergency"), v.literal("general")),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    address: v.string(),
    message: v.string(),
    place: v.optional(place),
  }),
  /** Visitor counts for the analytics tab: running totals per day, nothing about anyone. */
  stats: defineTable({
    day: v.string(),
    metric: v.string(),
    key: v.string(),
    n: v.number(),
  }).index("by_day_metric_key", ["day", "metric", "key"]),
})
