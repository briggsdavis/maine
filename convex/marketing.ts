import { v } from "convex/values"
import { query } from "./_generated/server"
import { showBar, shownBar } from "./bars"
import { showPopup, shownPopup } from "./popups"

/** The announcement bar and pop-up that are switched on, for visitors. */
export const active = query({
  args: {},
  returns: v.object({
    bar: v.union(v.null(), shownBar),
    popup: v.union(v.null(), shownPopup),
  }),
  handler: async (ctx) => {
    const bar = await ctx.db
      .query("bars")
      .withIndex("by_active", (q) => q.eq("active", true))
      .first()
    const popup = await ctx.db
      .query("popups")
      .withIndex("by_active", (q) => q.eq("active", true))
      .first()
    return { bar: bar && showBar(bar), popup: popup && (await showPopup(ctx, popup)) }
  },
})
