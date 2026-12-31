import { ConvexError, v } from "convex/values"
import type { Doc } from "./_generated/dataModel"
import { mutation, query } from "./_generated/server"
import { requireEditor } from "./access"
import { checkRoom, lastPlace, MAX_ROWS, putInOrder, text } from "./checks"
import { question } from "./schema"

const MAX_STARS = 5
const MAX_ITEMS = 50

export const shownSection = v.object({
  id: v.id("faqSections"),
  title: v.string(),
  items: v.array(question),
})
export const showSection = ({ _id, title, items }: Doc<"faqSections">) => ({
  id: _id,
  title,
  items,
})

export const all = query({
  args: {},
  returns: v.array(shownSection),
  handler: async (ctx) => {
    requireEditor()
    const rows = await ctx.db.query("faqSections").withIndex("by_order").take(MAX_ROWS)
    return rows.map(showSection)
  },
})

/** Creates a section, or changes the title and questions of the one with the given id. */
export const save = mutation({
  args: { id: v.optional(v.id("faqSections")), title: v.string(), items: v.array(question) },
  returns: v.id("faqSections"),
  handler: async (ctx, { id, ...a }) => {
    requireEditor()
    if (a.items.length > MAX_ITEMS) throw new ConvexError(`At most ${MAX_ITEMS} questions`)
    if (new Set(a.items.map((f) => f.id)).size !== a.items.length)
      throw new ConvexError("Two questions share an id")
    const section = {
      title: text(a.title, "The section's name", 80),
      items: a.items.map((f) => ({
        id: text(f.id, "The question's id", 200),
        q: text(f.q, "The question", 300),
        a: text(f.a, "The answer", 5000),
        starred: f.starred,
      })),
    }
    const others = await ctx.db.query("faqSections").withIndex("by_order").take(MAX_ROWS)
    const stars = [...others.filter((s) => s._id !== id), section]
      .flatMap((s) => s.items)
      .filter((f) => f.starred).length
    if (stars > MAX_STARS)
      throw new ConvexError(`The home page has room for ${MAX_STARS} questions`)
    if (id) {
      if (!others.some((s) => s._id === id)) throw new ConvexError("That section was deleted")
      await ctx.db.patch("faqSections", id, section)
      return id
    }
    await checkRoom(ctx, "faqSections")
    return await ctx.db.insert("faqSections", {
      ...section,
      order: await lastPlace(ctx, "faqSections"),
    })
  },
})

export const reorder = mutation({
  args: { ids: v.array(v.id("faqSections")) },
  returns: v.null(),
  handler: async (ctx, { ids }) => {
    requireEditor()
    await putInOrder(ctx, "faqSections", ids)
    return null
  },
})

export const remove = mutation({
  args: { id: v.id("faqSections") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireEditor()
    if (await ctx.db.get("faqSections", id)) await ctx.db.delete("faqSections", id)
    return null
  },
})
