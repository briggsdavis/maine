import { ConvexError, v } from "convex/values"
import type { Doc } from "./_generated/dataModel"
import { mutation, query } from "./_generated/server"
import { requireEditor } from "./access"
import { checkRoom, color, link, MAX_ROWS, setActive, text } from "./checks"
import { barFields } from "./schema"

export const shownBar = v.object({ ...barFields, id: v.id("bars"), active: v.boolean() })
export const showBar = ({ _id, _creationTime, ...rest }: Doc<"bars">) => ({ ...rest, id: _id })

/** Every announcement bar, newest first. */
export const all = query({
  args: {},
  returns: v.array(shownBar),
  handler: async (ctx) => {
    requireEditor()
    return (await ctx.db.query("bars").order("desc").take(MAX_ROWS)).map(showBar)
  },
})

/** Creates a bar, switched off, or changes the one with the given id. */
export const save = mutation({
  args: { id: v.optional(v.id("bars")), bar: v.object(barFields) },
  returns: v.id("bars"),
  handler: async (ctx, { id, bar }) => {
    requireEditor()
    const next = {
      text: text(bar.text, "The text", 120),
      bold: text(bar.bold, "The bold part", 120, true),
      link: link(bar.link),
      textColor: color(bar.textColor),
      barColor: color(bar.barColor),
    }
    if (!next.text.includes(next.bold))
      throw new ConvexError("The bold part has to be words from the text")
    if (id) {
      if (!(await ctx.db.get("bars", id))) throw new ConvexError("That bar was deleted")
      await ctx.db.patch("bars", id, next)
      return id
    }
    await checkRoom(ctx, "bars")
    return await ctx.db.insert("bars", { ...next, active: false })
  },
})

export const activate = mutation({
  args: { id: v.id("bars"), active: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, active }) => {
    requireEditor()
    await setActive(ctx, "bars", id, active)
    return null
  },
})

export const remove = mutation({
  args: { id: v.id("bars") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireEditor()
    if (await ctx.db.get("bars", id)) await ctx.db.delete("bars", id)
    return null
  },
})
