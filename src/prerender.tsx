import { ConvexHttpClient } from "convex/browser"
import { ConvexProvider, ConvexReactClient } from "convex/react"
import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router"
import { api } from "../convex/_generated/api"
import App from "./app.tsx"
import { headOf, listedPaths } from "./site/head.ts"
import regions from "./site/places.json"
import type { Region } from "./site/places.tsx"
import { setSnapshot } from "./site/snapshot.ts"

/*
 * Saves each page as HTML when the site is built, so search engines and AI assistants that do not
 * run scripts can read it. Visitors get the same file, and the app then takes over as usual.
 * Run by scripts/prerender.mjs.
 */

const url = import.meta.env.VITE_CONVEX_URL as string

const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")

/** `site` is the live address, such as https://example.com, if it is known yet. */
export async function renderAll(template: string, site?: string) {
  const http = new ConvexHttpClient(url)
  const late = new Promise<never>((_, no) => setTimeout(() => no(new Error("No answer")), 8000))
  // the wording and area saved in the admin; without them the pages use what they start with
  const [content, area] = await Promise.race([
    Promise.all([http.query(api.siteContent.get, {}), http.query(api.serviceArea.get, {})]),
    late,
  ]).catch((e: unknown) => {
    console.warn(`Saved wording not reachable, using the built in wording. ${String(e)}`)
    return [{}, null] as const
  })
  setSnapshot({ content, area, regions: regions as unknown as Region[] })

  const client = new ConvexReactClient(url)
  return listedPaths.map((path) => {
    const page = renderToString(
      <ConvexProvider client={client}>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </ConvexProvider>,
    )
    const head = headOf(path, content)
    const facts = JSON.stringify({ "@context": "https://schema.org", "@graph": head.data })
    const tags = [
      `<title>${esc(head.title)}</title>`,
      `<meta name="description" content="${esc(head.description)}" />`,
      `<meta property="og:title" content="${esc(head.title)}" />`,
      `<meta property="og:description" content="${esc(head.description)}" />`,
      `<meta property="og:type" content="website" />`,
      site && `<link rel="canonical" href="${site}${path}" />`,
      site && `<meta property="og:url" content="${site}${path}" />`,
      site && `<meta property="og:image" content="${site}/images/hero-aerial.jpg" />`,
      head.data.length &&
        `<script type="application/ld+json" data-path="${path}">${facts.replaceAll("<", "\\u003c")}</script>`,
      // with scripts on, the saved page waits out of sight for the app and its entrance, but
      // shows itself if the app has not arrived after a while
      `<script>{const c=document.documentElement.classList;c.add("js");setTimeout(()=>c.remove("js"),6000)}</script>`,
      `<style>.js [data-saved]{visibility:hidden}</style>`,
    ]
    const html = template
      .replace(/<title>.*?<\/title>/, () => tags.filter(Boolean).join("\n    "))
      .replace('<div id="root"></div>', () => `<div id="root"><div data-saved>${page}</div></div>`)
    return { path, html }
  })
}
