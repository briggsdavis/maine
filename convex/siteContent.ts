import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"

/*
 * Wording, button links and images changed in the site editor. Only what differs from the
 * defaults in src/site/content.tsx has a row here.
 */

const KEY = /^(home|faq)\.[a-z0-9.-]{1,120}$/i
const LINK = /^(\/(?!\/)|https:\/\/|tel:|mailto:)/
const MAX_ROWS = 500
const MAX_IMAGE = 10 * 1024 * 1024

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

/** Like the rest of /admin, open to anyone for now (requested). Needs a login before launch. */
export const uploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => await ctx.storage.generateUploadUrl(),
})

export const save = mutation({
  args: {
    texts: v.record(v.string(), v.string()),
    images: v.record(v.string(), v.id("_storage")),
  },
  returns: v.null(),
  handler: async (ctx, { texts, images }) => {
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
      if (key.endsWith(".to") && !LINK.test(text))
        throw new ConvexError("Links must start with /, https://, tel: or mailto:")
      const row = await find(key)
      if (row) await ctx.db.patch("siteContent", row._id, { text })
      else {
        await ctx.db.insert("siteContent", { key, text })
        added++
      }
    }
    for (const [key, image] of Object.entries(images)) {
      const file = await ctx.db.system.get("_storage", image)
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.contentType ?? ""))
        throw new ConvexError("Images must be JPG, PNG or WebP")
      if (file.size > MAX_IMAGE) throw new ConvexError("That image is too large")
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
