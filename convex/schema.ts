import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  users: defineTable({}),
  inspections: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    address: v.string(),
    zip: v.string(),
    service: v.string(),
  }),
  /** The drawn service area. One row; each polygon is a ring of [lon, lat] points. */
  serviceArea: defineTable({
    polygons: v.array(v.array(v.array(v.number()))),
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
  }),
})
