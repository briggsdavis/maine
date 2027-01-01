import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { requireAdmin } from "./access"
import { MAX_ROWS } from "./checks"
import { shownSection, showSection } from "./faqs"
import { serviceNames, shownProject, showProject } from "./projects"
import { fillLists, isSeeded } from "./seed"
import { shownService, showService } from "./services"

/** Everything visitors see that the admin keeps in lists: what is live, in order. */
export const get = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      services: v.array(shownService),
      projects: v.array(shownProject),
      faqs: v.array(shownSection),
    }),
  ),
  handler: async (ctx) => {
    if (!(await isSeeded(ctx))) return null
    const [services, projects, faqs, names] = await Promise.all([
      ctx.db.query("services").withIndex("by_order").take(MAX_ROWS),
      ctx.db.query("projects").withIndex("by_order").take(MAX_ROWS),
      ctx.db.query("faqSections").withIndex("by_order").take(MAX_ROWS),
      serviceNames(ctx),
    ])
    return {
      services: await Promise.all(services.filter((s) => s.live).map((s) => showService(ctx, s))),
      projects: await Promise.all(
        projects.filter((p) => p.live).map((p) => showProject(ctx, p, names)),
      ),
      faqs: faqs.filter((s) => s.items.length).map(showSection),
    }
  },
})

/** Called when the admin opens, so its lists always start with what the site already shows. */
export const fill = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    requireAdmin()
    await fillLists(ctx)
    return null
  },
})
