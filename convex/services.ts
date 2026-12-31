import { ConvexError, v } from "convex/values"
import type { Doc } from "./_generated/dataModel"
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server"
import { requireEditor } from "./access"
import {
  checkPhoto,
  checkRoom,
  dropPhotos,
  lastPlace,
  MAX_ROWS,
  newSlug,
  pairs,
  photoOf,
  putInOrder,
  text,
} from "./checks"
import { serviceFields } from "./schema"

const MAX_FACTS = 4

export const photo = v.object({ id: v.string(), url: v.string() })
export const shownService = v.object({
  ...serviceFields,
  id: v.id("services"),
  slug: v.string(),
  photo,
  after: v.optional(photo),
})

export async function showService(ctx: QueryCtx, s: Doc<"services">) {
  const { _id, _creationTime, order: _, after, ...rest } = s
  return {
    ...rest,
    id: _id,
    photo: await photoOf(ctx, s.photo),
    after: after ? await photoOf(ctx, after) : undefined,
  }
}

/** Every service for the admin, live or not, in order. */
export const all = query({
  args: {},
  returns: v.array(shownService),
  handler: async (ctx) => {
    requireEditor()
    const rows = await ctx.db.query("services").withIndex("by_order").take(MAX_ROWS)
    return await Promise.all(rows.map((s) => showService(ctx, s)))
  },
})

const input = v.object(serviceFields)

async function check(ctx: MutationCtx, s: typeof input.type) {
  return {
    name: text(s.name, "The title", 80),
    blurb: text(s.blurb, "The card sentence", 300),
    photo: await checkPhoto(ctx, s.photo),
    after: s.after ? await checkPhoto(ctx, s.after) : undefined,
    facts: pairs(s.facts, MAX_FACTS, 60),
    description: text(s.description, "The description", 5000),
    live: s.live,
  }
}

/** Creates a service, or changes the one with the given id. */
export const save = mutation({
  args: { id: v.optional(v.id("services")), service: input },
  returns: v.id("services"),
  handler: async (ctx, { id, service }) => {
    requireEditor()
    const next = await check(ctx, service)
    const same = await ctx.db.query("services").withIndex("by_order").take(MAX_ROWS)
    // the contact form and its answers go by the name, so no two may share one
    if (same.some((s) => s._id !== id && s.name.toLowerCase() === next.name.toLowerCase()))
      throw new ConvexError("Another service already has that title")
    if (!id) {
      await checkRoom(ctx, "services")
      return await ctx.db.insert("services", {
        ...next,
        slug: await newSlug(ctx, "services", next.name),
        order: await lastPlace(ctx, "services"),
      })
    }
    const old = await ctx.db.get("services", id)
    if (!old) throw new ConvexError("That service was deleted")
    await ctx.db.patch("services", id, next)
    await dropPhotos(ctx, [old.photo, old.after], [next.photo, next.after])
    return id
  },
})

export const setLive = mutation({
  args: { id: v.id("services"), live: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, live }) => {
    requireEditor()
    await ctx.db.patch("services", id, { live })
    return null
  },
})

export const reorder = mutation({
  args: { ids: v.array(v.id("services")) },
  returns: v.null(),
  handler: async (ctx, { ids }) => {
    requireEditor()
    await putInOrder(ctx, "services", ids)
    return null
  },
})

/** Deletes a service and takes it off any project that lists it. */
export const remove = mutation({
  args: { id: v.id("services") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireEditor()
    const old = await ctx.db.get("services", id)
    if (!old) return null
    for (const p of await ctx.db.query("projects").withIndex("by_order").take(MAX_ROWS))
      if (p.services.includes(id))
        await ctx.db.patch("projects", p._id, { services: p.services.filter((s) => s !== id) })
    await ctx.db.delete("services", id)
    await dropPhotos(ctx, [old.photo, old.after])
    return null
  },
})
