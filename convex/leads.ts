import { ConvexError, v } from "convex/values"
import { internal } from "./_generated/api"
import { mutation } from "./_generated/server"

const clean = (s: string, max = 200) => {
  const t = s.trim()
  if (t.length > max) throw new ConvexError("Field too long")
  return t
}

/** Free roof inspection request, from the hero card or the contact page. */
export const submitInspection = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    phone: v.string(),
    address: v.string(),
    zip: v.string(),
    service: v.string(),
  },
  returns: v.id("inspections"),
  handler: async (ctx, a) => {
    if (!a.firstName.trim() || !a.phone.trim() || !a.address.trim())
      throw new ConvexError("Missing fields")
    const id = await ctx.db.insert("inspections", {
      firstName: clean(a.firstName),
      lastName: clean(a.lastName),
      phone: clean(a.phone, 40),
      address: clean(a.address),
      zip: clean(a.zip, 12),
      service: clean(a.service),
    })
    await ctx.scheduler.runAfter(0, internal.contacts.locate, { id })
    return id
  },
})

/** Emergency repair or general question from the contact page. */
export const submitMessage = mutation({
  args: {
    kind: v.union(v.literal("emergency"), v.literal("general")),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    address: v.string(),
    message: v.string(),
  },
  returns: v.id("messages"),
  handler: async (ctx, a) => {
    if (!a.name.trim() || !a.email.trim() || !a.message.trim())
      throw new ConvexError("Missing fields")
    const id = await ctx.db.insert("messages", {
      kind: a.kind,
      name: clean(a.name),
      email: clean(a.email),
      phone: clean(a.phone, 40),
      address: clean(a.address),
      message: clean(a.message, 5000),
    })
    if (a.address.trim()) await ctx.scheduler.runAfter(0, internal.contacts.locate, { id })
    return id
  },
})
