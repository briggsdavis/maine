import { v } from "convex/values"
import { mutation, query, type MutationCtx } from "./_generated/server"
import { adminOpen } from "./access"
import { place } from "./schema"

/*
 * The site's own visitor counts. Nothing about a person is kept, only running totals per day: one
 * row for each day, metric and key, such as "2026-05-01, page, /services: 14".
 */

const PAGE = /^\/(about|services|past-work|service-area|contact|faq)?(\/[a-z0-9-]{1,60})?$/
const SOURCE = /^[\w .-]{1,60}$/
/** Most different keys kept for one metric in a day; the rest are counted together. */
const MAX_KEYS = 100
const LEADS = 2000

const clock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
})
/** The day and hour in Pittsburgh. */
function local(ms: number) {
  const p = Object.fromEntries(clock.formatToParts(ms).map((x) => [x.type, x.value]))
  return { day: `${p.year}-${p.month}-${p.day}`, hour: p.hour }
}
const addDays = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)

async function bump(ctx: MutationCtx, day: string, metric: string, key: string) {
  const find = (k: string) =>
    ctx.db
      .query("stats")
      .withIndex("by_day_metric_key", (q) => q.eq("day", day).eq("metric", metric).eq("key", k))
      .unique()
  let row = await find(key)
  if (!row) {
    const keys = await ctx.db
      .query("stats")
      .withIndex("by_day_metric_key", (q) => q.eq("day", day).eq("metric", metric))
      .take(MAX_KEYS)
    if (keys.length === MAX_KEYS) {
      key = "Other"
      row = await find(key)
    }
  }
  if (row) await ctx.db.patch("stats", row._id, { n: row.n + 1 })
  else await ctx.db.insert("stats", { day, metric, key, n: 1 })
}

/** A page was opened. `visit` marks the first of a sitting, `visitor` the first of the day. */
export const viewed = mutation({
  args: {
    path: v.string(),
    visit: v.boolean(),
    visitor: v.boolean(),
    source: v.string(),
    device: v.union(v.literal("Phone"), v.literal("Tablet"), v.literal("Computer")),
  },
  returns: v.null(),
  handler: async (ctx, a) => {
    const { day, hour } = local(Date.now())
    await bump(ctx, day, "page", PAGE.test(a.path) ? a.path : "Other")
    if (a.visitor) await bump(ctx, day, "visitor", "all")
    if (a.visit) {
      await bump(ctx, day, "source", SOURCE.test(a.source) ? a.source : "Other")
      await bump(ctx, day, "device", a.device)
      await bump(ctx, day, "hour", hour)
    }
    return null
  },
})

/** Someone used the address check. Only a zip is ever noted, never a street address. */
export const checked = mutation({
  args: {
    result: v.union(v.literal("inside"), v.literal("outside"), v.literal("missing")),
    zip: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { result, zip }) => {
    const { day } = local(Date.now())
    await bump(ctx, day, "check", result)
    if (zip && result !== "missing" && /^\d{5}$/.test(zip)) await bump(ctx, day, "zip", zip)
    return null
  },
})

/** Something a visitor did, sent once per visit. Contact forms are counted from what was sent. */
export const did = mutation({
  args: { what: v.union(v.literal("services"), v.literal("roof-check")) },
  returns: v.null(),
  handler: async (ctx, { what }) => {
    await bump(ctx, local(Date.now()).day, "activity", what)
    return null
  },
})

const promo = v.union(v.literal("popup"), v.literal("bar"))
const promoEvent = v.union(
  v.literal("view"),
  v.literal("click"),
  v.literal("close"),
  v.literal("email"),
)

/** A pop-up or announcement bar was seen, clicked or closed, or an email was left in it. */
export const promoted = mutation({
  args: { kind: promo, id: v.string(), event: promoEvent },
  returns: v.null(),
  handler: async (ctx, { kind, id, event }) => {
    const known =
      kind === "popup" ? ctx.db.normalizeId("popups", id) : ctx.db.normalizeId("bars", id)
    if (!known || !(await ctx.db.get(known))) return null
    await bump(ctx, local(Date.now()).day, `${kind}-${event}`, id)
    return null
  },
})

const promoRow = v.object({
  id: v.string(),
  name: v.string(),
  views: v.number(),
  clicks: v.number(),
  closed: v.number(),
  emails: v.number(),
})

const totals = v.object({
  visitors: v.number(),
  views: v.number(),
  contacts: v.number(),
})
const counts = v.array(v.object({ key: v.string(), n: v.number() }))

/** Everything on the analytics tab for the last `days` days. Null when the admin is locked. */
export const report = query({
  args: { days: v.union(v.literal(7), v.literal(30), v.literal(90)), today: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      now: totals,
      before: totals,
      daily: v.array(
        v.object({
          day: v.string(),
          views: v.number(),
          visitors: v.number(),
          contacts: v.number(),
        }),
      ),
      /** How many visits did each thing. */
      activity: v.object({
        services: v.number(),
        roofCheck: v.number(),
        contact: v.number(),
      }),
      /** Each pop-up and bar seen in these dates, best click rate first. */
      popups: v.array(promoRow),
      bars: v.array(promoRow),
      pages: counts,
      sources: counts,
      devices: counts,
      hours: counts,
      checks: counts,
      zips: counts,
      services: counts,
      /** Where each job in the period is, to be checked against the service area. */
      jobs: v.array(place),
      capped: v.boolean(),
    }),
  ),
  handler: async (ctx, { days, today }) => {
    if (!adminOpen() || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null
    const start = addDays(today, 1 - days)
    const prior = addDays(start, -days)

    const daily = new Map(
      Array.from({ length: days }, (_, i) => [
        addDays(start, i),
        { views: 0, visitors: 0, contacts: 0 },
      ]),
    )
    const blank = () => ({ visitors: 0, views: 0, contacts: 0 })
    const now = blank()
    const before = blank()
    const by: Record<string, Map<string, number>> = {}
    const add = (metric: string, key: string, n: number) => {
      const m = (by[metric] ??= new Map())
      m.set(key, (m.get(key) ?? 0) + n)
    }

    const rows = await ctx.db
      .query("stats")
      .withIndex("by_day_metric_key", (q) => q.gte("day", prior).lte("day", today))
      .take(20_000)
    for (const { day, metric, key, n } of rows) {
      const total = day >= start ? now : before
      if (metric === "page") total.views += n
      if (metric === "visitor") total.visitors += n
      if (day < start) continue
      add(metric, key, n)
      if (metric === "page") daily.get(day)!.views += n
      if (metric === "visitor") daily.get(day)!.visitors += n
    }

    // contacts are counted from the contacts themselves; a few hours early covers the time zone
    const since = Date.parse(`${prior}T00:00:00Z`)
    const [inspections, messages] = await Promise.all([
      ctx.db
        .query("inspections")
        .withIndex("by_creation_time", (q) => q.gte("_creationTime", since))
        .order("desc")
        .take(LEADS),
      ctx.db
        .query("messages")
        .withIndex("by_creation_time", (q) => q.gte("_creationTime", since))
        .order("desc")
        .take(LEADS),
    ])
    const jobs = []
    for (const lead of [...inspections, ...messages]) {
      const { day } = local(lead._creationTime)
      if (day < prior || day > today) continue
      if (day < start) {
        before.contacts++
        continue
      }
      now.contacts++
      daily.get(day)!.contacts++
      add(
        "service",
        "service" in lead
          ? lead.service || "Not given"
          : lead.kind === "emergency"
            ? "Emergency repair"
            : "General question",
        1,
      )
      if (lead.address) jobs.push(lead.place ?? null)
    }

    const top = (metric: string, max = 8) =>
      [...(by[metric] ?? [])]
        .map(([key, n]) => ({ key, n }))
        .sort((a, b) => b.n - a.n || a.key.localeCompare(b.key))
        .slice(0, max)
    const promos = async (kind: "popup" | "bar") => {
      const n = (event: string, id: string) => by[`${kind}-${event}`]?.get(id) ?? 0
      const ids = new Set(
        ["view", "click", "close", "email"].flatMap((e) => [...(by[`${kind}-${e}`]?.keys() ?? [])]),
      )
      const rows = await Promise.all(
        [...ids].map(async (id) => {
          let name = kind === "popup" ? "Deleted pop-up" : "Deleted bar"
          if (kind === "popup") {
            const known = ctx.db.normalizeId("popups", id)
            name = (known && (await ctx.db.get("popups", known))?.title) || name
          } else {
            const known = ctx.db.normalizeId("bars", id)
            name = (known && (await ctx.db.get("bars", known))?.text) || name
          }
          return {
            id,
            name,
            views: n("view", id),
            // leaving an email address is a click too
            clicks: n("click", id) + n("email", id),
            closed: n("close", id),
            emails: n("email", id),
          }
        }),
      )
      const rate = (r: { views: number; clicks: number }) => (r.views ? r.clicks / r.views : 0)
      return rows.sort((a, b) => rate(b) - rate(a) || b.views - a.views)
    }

    return {
      now,
      before,
      daily: [...daily].map(([day, d]) => ({ day, ...d })),
      activity: {
        services: by.activity?.get("services") ?? 0,
        roofCheck: by.activity?.get("roof-check") ?? 0,
        contact: now.contacts,
      },
      popups: await promos("popup"),
      bars: await promos("bar"),
      pages: top("page", 200),
      sources: top("source"),
      devices: top("device"),
      hours: top("hour", 24),
      checks: top("check"),
      zips: top("zip"),
      services: top("service", 12),
      jobs,
      capped: inspections.length === LEADS || messages.length === LEADS || rows.length === 20_000,
    }
  },
})
