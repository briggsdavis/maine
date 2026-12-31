import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { adminOpen, requireAdmin } from "./access"

const LIMIT = 5000

/** An email address left in a pop-up. The same one twice is kept once, without saying so. */
export const join = mutation({
  args: { email: v.string(), popup: v.id("popups") },
  returns: v.null(),
  handler: async (ctx, a) => {
    const email = a.email.trim().toLowerCase()
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      throw new ConvexError("That does not look like an email address")
    const popup = await ctx.db.get("popups", a.popup)
    if (!popup?.active || !popup.email) throw new ConvexError("This pop-up has ended")
    const known = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first()
    if (!known) await ctx.db.insert("subscribers", { email, popup: a.popup, from: popup.title })
    return null
  },
})

/** Everyone on the list, newest first. Null when the admin is locked. */
export const list = query({
  args: {},
  returns: v.union(
    v.null(),
    v.array(
      v.object({ id: v.id("subscribers"), email: v.string(), from: v.string(), at: v.number() }),
    ),
  ),
  handler: async (ctx) => {
    if (!adminOpen()) return null
    const rows = await ctx.db.query("subscribers").order("desc").take(LIMIT)
    return rows.map((s) => ({ id: s._id, email: s.email, from: s.from, at: s._creationTime }))
  },
})

export const remove = mutation({
  args: { id: v.id("subscribers") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireAdmin()
    if (await ctx.db.get("subscribers", id)) await ctx.db.delete("subscribers", id)
    return null
  },
})
