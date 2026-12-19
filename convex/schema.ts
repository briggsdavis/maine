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
  messages: defineTable({
    kind: v.union(v.literal("emergency"), v.literal("general")),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    address: v.string(),
    message: v.string(),
  }),
})
