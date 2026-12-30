/* Last step of the build: saves every page as HTML beside the built site. See src/prerender.tsx.
   The live address used for the sitemap is siteUrl in src/site/data.ts. */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { renderAll } from "../node_modules/.prerender/prerender.js"

const out = ".cloudflare/output/v1/workers/default/assets"
const template = await readFile(join(out, "index.html"), "utf8")
if (!template.includes('<div id="root"></div>')) throw new Error("Run the site build first")

const { pages, listed, siteUrl } = await renderAll(template)
for (const { path, html } of pages) {
  const file = join(out, path === "/" ? "index.html" : `${path}.html`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
const urls = listed.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join("\n")
await writeFile(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
// the admin is kept out of search by its noindex tag, which search engines must be able to read
await writeFile(
  join(out, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
)
console.log(`Saved ${pages.length} pages, ${listed.length} of them in the sitemap`)
process.exit(0) // the database client would otherwise keep running
