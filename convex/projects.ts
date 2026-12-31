import { ConvexError, v } from "convex/values"
import type { Doc, Id } from "./_generated/dataModel"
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
import { projectFields } from "./schema"
import { photo } from "./services"

const MAX_PHOTOS = 5
const MAX_EXTRA = 10
const MAX_STARS = 10

export const shownProject = v.object({
  ...projectFields,
  id: v.id("projects"),
  slug: v.string(),
  photos: v.array(photo),
  /** The services by name, as they are called now. */
  serviceNames: v.array(v.string()),
  starred: v.boolean(),
})

/** `names` holds every service's name by id. */
export async function showProject(
  ctx: QueryCtx,
  p: Doc<"projects">,
  names: Map<Id<"services">, string>,
) {
  const { _id, _creationTime, order: _, ...rest } = p
  return {
    ...rest,
    id: _id,
    photos: await Promise.all(p.photos.map((x) => photoOf(ctx, x))),
    serviceNames: p.services.flatMap((s) => names.get(s) ?? []),
  }
}

export async function serviceNames(ctx: QueryCtx) {
  const rows = await ctx.db.query("services").withIndex("by_order").take(MAX_ROWS)
  return new Map(rows.map((s) => [s._id, s.name]))
}

/** Every project for the admin, live or not, in order. */
export const all = query({
  args: {},
  returns: v.array(shownProject),
  handler: async (ctx) => {
    requireEditor()
    const names = await serviceNames(ctx)
    const rows = await ctx.db.query("projects").withIndex("by_order").take(MAX_ROWS)
    return await Promise.all(rows.map((p) => showProject(ctx, p, names)))
  },
})

const input = v.object(projectFields)

async function check(ctx: MutationCtx, p: typeof input.type) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.date)) throw new ConvexError("The date is missing")
  if (!p.photos.length) throw new ConvexError("Add at least one photo")
  if (p.photos.length > MAX_PHOTOS) throw new ConvexError(`At most ${MAX_PHOTOS} photos`)
  const services = [...new Set(p.services)]
  if (!services.length) throw new ConvexError("Pick at least one service")
  for (const s of services)
    if (!(await ctx.db.get("services", s))) throw new ConvexError("That service was deleted")
  return {
    name: text(p.name, "The title", 80),
    services,
    location: text(p.location, "The location", 80),
    date: p.date,
    length: text(p.length, "The job length", 40),
    summary: text(p.summary, "The summary", 300),
    problem: text(p.problem, "The problem", 3000),
    solution: text(p.solution, "The solution", 3000),
    materials: text(p.materials, "Materials and color", 3000),
    extra: pairs(p.extra, MAX_EXTRA, 3000),
    photos: await Promise.all(p.photos.map((x) => checkPhoto(ctx, x))),
    live: p.live,
  }
}

/** Creates a project, or changes the one with the given id. */
export const save = mutation({
  args: { id: v.optional(v.id("projects")), project: input },
  returns: v.id("projects"),
  handler: async (ctx, { id, project }) => {
    requireEditor()
    const next = await check(ctx, project)
    if (!id) {
      await checkRoom(ctx, "projects")
      return await ctx.db.insert("projects", {
        ...next,
        slug: await newSlug(ctx, "projects", next.name),
        starred: false,
        order: await lastPlace(ctx, "projects"),
      })
    }
    const old = await ctx.db.get("projects", id)
    if (!old) throw new ConvexError("That project was deleted")
    await ctx.db.patch("projects", id, next)
    await dropPhotos(ctx, old.photos, next.photos)
    return id
  },
})

export const setLive = mutation({
  args: { id: v.id("projects"), live: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, live }) => {
    requireEditor()
    await ctx.db.patch("projects", id, { live })
    return null
  },
})

/** Stars a project for the home page. */
export const star = mutation({
  args: { id: v.id("projects"), starred: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, starred }) => {
    requireEditor()
    if (starred) {
      const rows = await ctx.db.query("projects").withIndex("by_order").take(MAX_ROWS)
      if (rows.filter((p) => p.starred && p._id !== id).length >= MAX_STARS)
        throw new ConvexError(`The home page has room for ${MAX_STARS} projects`)
    }
    await ctx.db.patch("projects", id, { starred })
    return null
  },
})

export const reorder = mutation({
  args: { ids: v.array(v.id("projects")) },
  returns: v.null(),
  handler: async (ctx, { ids }) => {
    requireEditor()
    await putInOrder(ctx, "projects", ids)
    return null
  },
})

export const remove = mutation({
  args: { id: v.id("projects") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireEditor()
    const old = await ctx.db.get("projects", id)
    if (!old) return null
    await ctx.db.delete("projects", id)
    await dropPhotos(ctx, old.photos)
    return null
  },
})
