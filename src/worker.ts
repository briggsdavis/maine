import type { FunctionReturnType } from "convex/server"
import type { api } from "../convex/_generated/api"
import { ADDED_PAGE } from "./added-page"

/*
 * Runs on Cloudflare for the addresses of single services and projects. Each is saved as a file
 * when the site is built, so one added in the admin since then has none yet: if the database knows
 * it, this sends the app to show it. Anything else stays a real 404.
 */

type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> } }
type Catalog = FunctionReturnType<typeof api.catalog.get>

const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;")

/** The name of a live service or project at an address, if there is one. */
async function nameAt(path: string) {
  const [, list, slug] = path.split("/")
  const res = await fetch(`${import.meta.env.VITE_CONVEX_URL}/api/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: "catalog:get", args: {}, format: "json" }),
    signal: AbortSignal.timeout(4000),
  })
  const { value } = (await res.json()) as { value?: Catalog }
  const items = list === "services" ? value?.services : value?.projects
  return items?.find((x) => x.slug === slug)?.name
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const saved = await env.ASSETS.fetch(request)
    if (saved.status !== 404) return saved
    const url = new URL(request.url)
    const name = await nameAt(url.pathname.replace(/\/$/, "")).catch(() => undefined)
    if (!name) return saved
    const page = await env.ASSETS.fetch(new Request(new URL(ADDED_PAGE, url)))
    const html = await page.text()
    return new Response(
      html.replace(
        /<title>.*?<\/title>/,
        () => `<title>${esc(name)} | Maine Storm Roofing</title>`,
      ),
      { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } },
    )
  },
}
