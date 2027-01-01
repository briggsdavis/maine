import type { Id } from "./_generated/dataModel"
import { internalMutation, type MutationCtx, type QueryCtx } from "./_generated/server"
import { faqGroups, projects, services, STARRED_PROJECTS } from "./defaults"
import { v } from "convex/values"

const LISTS = "lists"

/** Whether the services, projects and questions have been filled in yet. */
export const isSeeded = async (ctx: QueryCtx) =>
  !!(await ctx.db
    .query("done")
    .withIndex("by_what", (q) => q.eq("what", LISTS))
    .first())

/**
 * Fills the services, projects and questions the first time, and does nothing after that, so
 * nothing deleted in the admin comes back.
 */
export async function fillLists(ctx: MutationCtx) {
  if (await isSeeded(ctx)) return
  const ids = new Map<string, Id<"services">>()
  for (const [i, s] of services.entries())
    ids.set(s.name, await ctx.db.insert("services", { ...s, live: true, order: i + 1 }))
  for (const [i, p] of projects.entries())
    await ctx.db.insert("projects", {
      ...p,
      services: p.services.map((name) => ids.get(name)!),
      extra: [],
      live: true,
      starred: i < STARRED_PROJECTS,
      order: i + 1,
    })

  // questions used to be edited along with the home page's wording: keep those edits
  const edited = async (key: string) =>
    (
      await ctx.db
        .query("siteContent")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique()
    )?.text
  for (const [i, g] of faqGroups.entries()) {
    const items = []
    for (const f of g.items) {
      const id = f.q
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
      items.push({
        id,
        q: (await edited(`faq.${id}.q`)) || f.q,
        a: (await edited(`faq.${id}.a`)) || f.a,
        starred: !!f.starred,
      })
    }
    await ctx.db.insert("faqSections", { title: g.title, items, order: i + 1 })
  }
  await ctx.db.insert("done", { what: LISTS })
}

/** Runs with `bun dev`. Elsewhere the lists are filled when the admin is first opened. */
export const run = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await fillLists(ctx)
    return null
  },
})
