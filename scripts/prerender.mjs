/* Last step of the build: saves every page as HTML beside the built site. See src/prerender.tsx.
   Set SITE_URL to the live address to also get canonical links and a sitemap. */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { renderAll } from "../node_modules/.prerender/prerender.js"

const out = ".cloudflare/output/v1/workers/default/assets"
const site = process.env.SITE_URL?.replace(/\/+$/, "")
const template = await readFile(join(out, "index.html"), "utf8")
if (!template.includes('<div id="root"></div>')) throw new Error("Run the site build first")

const pages = await renderAll(template, site)
for (const { path, html } of pages) {
  const file = join(out, path === "/" ? "index.html" : `${path}.html`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
if (site) {
  const urls = pages.map((p) => `  <url><loc>${site}${p.path}</loc></url>`).join("\n")
  await writeFile(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  )
}
await writeFile(
  join(out, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /admin\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ""}`,
)
console.log(`Saved ${pages.length} pages${site ? "" : " (no SITE_URL, so no sitemap)"}`)
process.exit(0) // the database client would otherwise keep running
