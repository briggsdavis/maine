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

/** A picture: one of the site's own files ("/images/...") or the id of an uploaded one. */
const photo = v.string()
const pair = { label: v.string(), value: v.string() }

export const serviceFields = {
  name: v.string(),
  blurb: v.string(),
  photo,
  /** Only with a before and after: the finished work, while `photo` is how it was. */
  after: v.optional(photo),
  facts: v.array(v.object(pair)),
  description: v.string(),
  live: v.boolean(),
}
export const projectFields = {
  name: v.string(),
  /** The main service first. */
  services: v.array(v.id("services")),
  location: v.string(),
  /** The year and month it was finished, such as "2026-10". */
  date: v.string(),
  length: v.string(),
  summary: v.string(),
  problem: v.string(),
  solution: v.string(),
  materials: v.string(),
  /** Parts added by hand, each with its own title. */
  extra: v.array(v.object(pair)),
  photos: v.array(photo),
  live: v.boolean(),
}
export const question = v.object({
  id: v.string(),
  q: v.string(),
  a: v.string(),
  starred: v.boolean(),
})
export const barFields = {
  text: v.string(),
  /** Words within the text to set in bold. */
  bold: v.string(),
  link: v.string(),
  textColor: v.string(),
  barColor: v.string(),
}
export const popupFields = {
  title: v.string(),
  text: v.string(),
  button: v.optional(v.object({ label: v.string(), link: v.string() })),
  /** Asks for an email address, then shows the thank you line. */
  email: v.optional(v.object({ label: v.string(), thanks: v.string() })),
  layout: v.union(v.literal("none"), v.literal("left"), v.literal("right"), v.literal("top")),
  photo: v.optional(photo),
  colors: v.object({
    background: v.string(),
    text: v.string(),
    button: v.string(),
    buttonText: v.string(),
  }),
}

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
    /** True once opened in the admin; missing while it is new. */
    seen: v.optional(v.boolean()),
  }).index("by_seen", ["seen"]),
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
  /** Lists the admin can reorder: `order` counts up from the top. */
  services: defineTable({ ...serviceFields, slug: v.string(), order: v.number() })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),
  projects: defineTable({
    ...projectFields,
    slug: v.string(),
    /** Shown on the home page. */
    starred: v.boolean(),
    order: v.number(),
  })
    .index("by_order", ["order"])
    .index("by_slug", ["slug"]),
  faqSections: defineTable({
    title: v.string(),
    items: v.array(question),
    order: v.number(),
  }).index("by_order", ["order"]),
  /** Things done only once, such as filling the lists above for the first time. */
  done: defineTable({ what: v.string() }).index("by_what", ["what"]),
  bars: defineTable({ ...barFields, active: v.boolean() }).index("by_active", ["active"]),
  popups: defineTable({ ...popupFields, active: v.boolean() }).index("by_active", ["active"]),
  /** Email addresses left in pop-ups, each once. */
  subscribers: defineTable({
    email: v.string(),
    popup: v.id("popups"),
    /** The pop-up's title at the time, as it may be deleted since. */
    from: v.string(),
  }).index("by_email", ["email"]),
  messages: defineTable({
    kind: v.union(v.literal("emergency"), v.literal("general")),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    address: v.string(),
    message: v.string(),
    place: v.optional(place),
    seen: v.optional(v.boolean()),
  }).index("by_seen", ["seen"]),
  /** Visitor counts for the analytics tab: running totals per day, nothing about anyone. */
  stats: defineTable({
    day: v.string(),
    metric: v.string(),
    key: v.string(),
    n: v.number(),
  }).index("by_day_metric_key", ["day", "metric", "key"]),
})
