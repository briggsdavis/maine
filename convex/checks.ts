import { ConvexError } from "convex/values"
import type { Id } from "./_generated/dataModel"
import type { MutationCtx, QueryCtx } from "./_generated/server"

/* Checks and small jobs shared by everything edited in the admin. */

const LINK = /^(\/(?!\/)|https:\/\/|tel:|mailto:)/
const COLOR = /^#[0-9a-f]{6}$/i
const PATH = /^\/images\/[\w./-]{1,200}$/
const MAX_IMAGE = 10 * 1024 * 1024

/** Trimmed text, turned away when it is empty (unless `optional`) or too long. */
export function text(value: string, name: string, max = 200, optional = false) {
  const t = value.trim()
  if (!t && !optional) throw new ConvexError(`${name} is missing`)
  if (t.length > max) throw new ConvexError(`${name} is too long`)
  return t
}

export function link(value: string) {
  const t = value.trim()
  if (t.length > 500 || !LINK.test(t))
    throw new ConvexError("Links must start with /, https://, tel: or mailto:")
  return t
}

export function color(value: string) {
  if (!COLOR.test(value)) throw new ConvexError("That is not a color")
  return value.toLowerCase()
}

/** Labels and values that come in pairs, such as "Timeline, 1 to 3 days". */
export function pairs(list: { label: string; value: string }[], max: number, long: number) {
  if (list.length > max) throw new ConvexError(`There can be at most ${max}`)
  return list.map((p) => ({
    label: text(p.label, "A label", 80),
    value: text(p.value, p.label, long),
  }))
}

const isFile = (photo: string) => !photo.startsWith("/")

export async function checkPhoto(ctx: MutationCtx, photo: string) {
  if (!isFile(photo)) {
    if (!PATH.test(photo) || photo.includes("..")) throw new ConvexError("Unknown photo")
    return photo
  }
  const id = ctx.db.system.normalizeId("_storage", photo)
  const file = id && (await ctx.db.system.get("_storage", id))
  if (!file || !/^image\/(jpeg|png|webp)$/.test(file.contentType ?? ""))
    throw new ConvexError("Photos must be JPG, PNG or WebP")
  if (file.size > MAX_IMAGE) throw new ConvexError("That photo is too large")
  return photo
}

/** Deletes uploaded photos that were in use before and no longer are. */
export async function dropPhotos(
  ctx: MutationCtx,
  before: (string | undefined)[],
  after: (string | undefined)[] = [],
) {
  for (const photo of before)
    if (photo && isFile(photo) && !after.includes(photo))
      await ctx.storage.delete(photo as Id<"_storage">)
}

/** A stored photo along with the address to show it from. */
export async function photoOf(ctx: QueryCtx, photo: string) {
  const url = isFile(photo) ? await ctx.storage.getUrl(photo as Id<"_storage">) : photo
  return { id: photo, url: url ?? "" }
}

type Listed = "services" | "projects" | "faqSections"

/** Where a new row goes to be last in its list. */
export async function lastPlace(ctx: MutationCtx, table: Listed) {
  const last = await ctx.db.query(table).withIndex("by_order").order("desc").first()
  return (last?.order ?? 0) + 1
}

/** Puts a list in the order given. Anything added meanwhile keeps its place at the end. */
export async function putInOrder<T extends Listed>(ctx: MutationCtx, table: T, ids: Id<T>[]) {
  if (ids.length > MAX_ROWS) throw new ConvexError("Too many to reorder")
  const rows = await ctx.db.query(table).withIndex("by_order").take(MAX_ROWS)
  const place = new Map<string, number>(ids.map((id, i) => [id, i]))
  const sorted = rows
    .map((row, i) => ({ row, at: place.get(row._id) ?? ids.length + i }))
    .sort((a, b) => a.at - b.at)
  for (const [i, { row }] of sorted.entries())
    if (row.order !== i + 1)
      await ctx.db.patch(table as "projects", row._id as Id<"projects">, { order: i + 1 })
}

/** The most rows any of these lists can hold. */
export const MAX_ROWS = 200

export async function checkRoom(ctx: MutationCtx, table: Listed | "popups" | "bars") {
  if ((await ctx.db.query(table).take(MAX_ROWS)).length === MAX_ROWS)
    throw new ConvexError(`There is only room for ${MAX_ROWS}`)
}

/** A page address made from a name, unlike any already taken. It never changes afterwards. */
export async function newSlug(ctx: MutationCtx, table: "services" | "projects", name: string) {
  const base =
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50)
      .replace(/-+$/, "") || "page"
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const taken = await ctx.db
      .query(table)
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first()
    if (!taken) return slug
  }
}

/** Turns one pop-up or bar on or off. Turning one on turns off whichever was on. */
export async function setActive<T extends "popups" | "bars">(
  ctx: MutationCtx,
  table: T,
  id: Id<T>,
  active: boolean,
) {
  if (active) {
    const on = await ctx.db
      .query(table as "popups" | "bars")
      .withIndex("by_active", (q) => q.eq("active", true))
      .collect()
    for (const row of on) if (row._id !== id) await ctx.db.patch(row._id, { active: false })
  }
  await ctx.db.patch(id as Id<"popups" | "bars">, { active })
}
