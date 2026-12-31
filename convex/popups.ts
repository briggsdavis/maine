import { ConvexError, v } from "convex/values"
import type { Doc } from "./_generated/dataModel"
import { mutation, query, type QueryCtx } from "./_generated/server"
import { requireEditor } from "./access"
import {
  checkPhoto,
  checkRoom,
  color,
  dropPhotos,
  link,
  MAX_ROWS,
  photoOf,
  setActive,
  text,
} from "./checks"
import { popupFields } from "./schema"
import { photo } from "./services"

export const shownPopup = v.object({
  ...popupFields,
  id: v.id("popups"),
  photo: v.optional(photo),
  active: v.boolean(),
})
export async function showPopup(ctx: QueryCtx, p: Doc<"popups">) {
  const { _id, _creationTime, ...rest } = p
  return { ...rest, id: _id, photo: p.photo ? await photoOf(ctx, p.photo) : undefined }
}

/** Every pop-up, newest first. */
export const all = query({
  args: {},
  returns: v.array(shownPopup),
  handler: async (ctx) => {
    requireEditor()
    const rows = await ctx.db.query("popups").order("desc").take(MAX_ROWS)
    return await Promise.all(rows.map((p) => showPopup(ctx, p)))
  },
})

/** Creates a pop-up, switched off, or changes the one with the given id. */
export const save = mutation({
  args: { id: v.optional(v.id("popups")), popup: v.object(popupFields) },
  returns: v.id("popups"),
  handler: async (ctx, { id, popup: p }) => {
    requireEditor()
    if (p.layout !== "none" && !p.photo) throw new ConvexError("Choose a photo")
    const next = {
      title: text(p.title, "The title", 100),
      text: text(p.text, "The text", 600),
      button: p.button && {
        label: text(p.button.label, "The button's text", 40),
        link: link(p.button.link),
      },
      email: p.email && {
        label: text(p.email.label, "The email button's text", 40),
        thanks: text(p.email.thanks, "The thank you message", 200),
      },
      layout: p.layout,
      photo: p.layout !== "none" && p.photo ? await checkPhoto(ctx, p.photo) : undefined,
      colors: {
        background: color(p.colors.background),
        text: color(p.colors.text),
        button: color(p.colors.button),
        buttonText: color(p.colors.buttonText),
      },
    }
    if (id) {
      const old = await ctx.db.get("popups", id)
      if (!old) throw new ConvexError("That pop-up was deleted")
      await ctx.db.patch("popups", id, next)
      await dropPhotos(ctx, [old.photo], [next.photo])
      return id
    }
    await checkRoom(ctx, "popups")
    return await ctx.db.insert("popups", { ...next, active: false })
  },
})

export const activate = mutation({
  args: { id: v.id("popups"), active: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, active }) => {
    requireEditor()
    await setActive(ctx, "popups", id, active)
    return null
  },
})

/** Deletes a pop-up. Emails it collected are kept. */
export const remove = mutation({
  args: { id: v.id("popups") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    requireEditor()
    const old = await ctx.db.get("popups", id)
    if (!old) return null
    await ctx.db.delete("popups", id)
    await dropPhotos(ctx, [old.photo])
    return null
  },
})
