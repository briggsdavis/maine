import { ConvexHttpClient } from "convex/browser"
import { ConvexProvider, ConvexReactClient } from "convex/react"
import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router"
import { api } from "../convex/_generated/api"
import { adminPaths } from "./admin/paths.ts"
import App from "./app.tsx"
import { ADDED_PAGE } from "./added-page.ts"
import { detailsIn } from "./site/content.tsx"
import { headOf, listedPaths } from "./site/head.ts"
import { heroImage, siteUrl } from "./site/data.ts"
import regions from "./site/places.json"
import type { Region } from "./site/places.tsx"
import { startingCatalog } from "./site/catalog.tsx"
import { setSnapshot } from "./site/snapshot.ts"

/*
 * Saves each page as HTML when the site is built, so search engines and AI assistants that do not
 * run scripts can read it. Visitors get the same file, and the app then takes over as usual.
 * Run by scripts/prerender.mjs.
 */

const url = import.meta.env.VITE_CONVEX_URL as string

const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")

export async function renderAll(template: string) {
  const http = new ConvexHttpClient(url)
  const late = new Promise<never>((_, no) => setTimeout(() => no(new Error("No answer")), 8000))
  // the wording and area saved in the admin; without them the pages use what they start with
  const [content, area, saved] = await Promise.race([
    Promise.all([
      http.query(api.siteContent.get, {}),
      http.query(api.serviceArea.get, {}),
      http.query(api.catalog.get, {}),
    ]),
    late,
  ]).catch((e: unknown) => {
    console.warn(`Saved wording not reachable, using the built in wording. ${String(e)}`)
    return [{} as Record<string, string>, null, null] as const
  })
  const catalog = saved ?? startingCatalog
  const listed = listedPaths(catalog)
  const details = detailsIn(content)
  setSnapshot({ content, catalog, area, regions: regions as unknown as Region[] })

  const client = new ConvexReactClient(url)
  const pages = [...listed, "/about", "/404"].map((path) => {
    const page = renderToString(
      <ConvexProvider client={client}>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </ConvexProvider>,
    )
    const head = headOf(path, catalog, details)
    const facts = JSON.stringify({ "@context": "https://schema.org", "@graph": head.data })
    const tags = [
      `<title>${esc(head.title)}</title>`,
      `<meta name="description" content="${esc(head.description)}" />`,
      `<meta property="og:title" content="${esc(head.title)}" />`,
      `<meta property="og:description" content="${esc(head.description)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="Maine Storm Roofing and Restoration" />`,
      `<meta property="og:image" content="${siteUrl}/images/share.jpg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="A crew replacing the shingles on a house roof, seen from above" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      head.hidden && `<meta name="robots" content="noindex" />`,
      !head.hidden && `<link rel="canonical" href="${siteUrl}${path}" />`,
      !head.hidden && `<meta property="og:url" content="${siteUrl}${path}" />`,
      path === "/" &&
        content["home.show.hero"] !== "off" &&
        `<link rel="preload" as="image" fetchpriority="high" href="${esc(content["home.hero.image"] || heroImage)}" />`,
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
  // the admin is built in the browser, so its addresses only need the bare page
  const admin = adminPaths.map((path) => ({
    path,
    html: template.replace(
      /<title>.*?<\/title>/,
      `<title>Admin</title>\n    <meta name="robots" content="noindex" />`,
    ),
  }))
  // what the worker sends for a project or service added since this build
  const added = { path: ADDED_PAGE, html: template }
  return { pages: [...pages, ...admin, added], listed, siteUrl }
}
