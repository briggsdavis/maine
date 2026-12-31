import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { requireEditor } from "./access"
import { checkPhoto, link } from "./checks"

/*
 * Wording, button links and images changed in the site editor. Only what differs from the
 * defaults in src/site/content.tsx has a row here.
 */

const KEY = /^(home|area|contact)\.[a-z0-9.-]{1,120}$/i
const MAX_ROWS = 500

export const get = query({
  args: {},
  returns: v.record(v.string(), v.string()),
  handler: async (ctx) => {
    const rows = await ctx.db.query("siteContent").take(MAX_ROWS)
    const out: Record<string, string> = {}
    for (const r of rows) {
      const value = r.image ? await ctx.storage.getUrl(r.image) : r.text
      if (value !== null && value !== undefined) out[r.key] = value
    }
    return out
  },
})

/** Where to send a photo picked in the admin. */
export const uploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    requireEditor()
    return await ctx.storage.generateUploadUrl()
  },
})

export const save = mutation({
  args: {
    texts: v.record(v.string(), v.string()),
    images: v.record(v.string(), v.id("_storage")),
  },
  returns: v.null(),
  handler: async (ctx, { texts, images }) => {
    requireEditor()
    const keys = [...Object.keys(texts), ...Object.keys(images)]
    if (keys.length > 200) throw new ConvexError("Too many changes at once")
    if (keys.some((k) => !KEY.test(k))) throw new ConvexError("Unknown field")

    const find = (key: string) =>
      ctx.db
        .query("siteContent")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique()

    let added = 0
    for (const [key, text] of Object.entries(texts)) {
      if (text.length > 5000) throw new ConvexError("That text is too long")
      if (key.endsWith(".to")) link(text)
      const row = await find(key)
      if (row) await ctx.db.patch("siteContent", row._id, { text })
      else {
        await ctx.db.insert("siteContent", { key, text })
        added++
      }
    }
    for (const [key, image] of Object.entries(images)) {
      await checkPhoto(ctx, image)
      const row = await find(key)
      if (row) {
        await ctx.db.patch("siteContent", row._id, { image })
        if (row.image && row.image !== image) await ctx.storage.delete(row.image)
      } else {
        await ctx.db.insert("siteContent", { key, image })
        added++
      }
    }
    if (added && (await ctx.db.query("siteContent").take(MAX_ROWS + 1)).length > MAX_ROWS)
      throw new ConvexError("Too many saved fields")
    return null
  },
})
