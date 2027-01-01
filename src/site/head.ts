import { useEffect } from "react"
import { useLocation } from "react-router"
import { useCatalog, type Catalog } from "./catalog"
import { detailsIn, useDetails, type Details } from "./content"
import { siteUrl } from "./data"

const NAME = "Maine Storm Roofing and Restoration"
/** The name used after a page's own title, short enough for search results to show it whole. */
const SHORT = "Maine Storm Roofing"
const BUSINESS = `${siteUrl}/#business`
const INTRO =
  "Roofing contractor in Pittsburgh, PA. Roof repair and replacement, storm damage, siding and gutters across Allegheny County. Free inspections."

export type Head = { title: string; description: string; data: object[]; hidden?: boolean }

const areaServed = [
  { "@type": "City", name: "Pittsburgh" },
  { "@type": "AdministrativeArea", name: "Allegheny County, Pennsylvania" },
]
const usualHours = detailsIn({}).hours

const businessOf = ({ phone, email, address, hours }: Details) => ({
  "@type": "RoofingContractor",
  "@id": BUSINESS,
  name: NAME,
  alternateName: SHORT,
  url: `${siteUrl}/`,
  logo: `${siteUrl}/icon-512.png`,
  image: `${siteUrl}/images/share.jpg`,
  description: INTRO,
  telephone: phone,
  email,
  address: {
    "@type": "PostalAddress",
    streetAddress: address.split(",")[0],
    addressLocality: "Pittsburgh",
    addressRegion: "PA",
    postalCode: /\d{5}(?=\D*$)/.exec(address)?.[0],
    addressCountry: "US",
  },
  // spelled out for the usual hours only; others are left to the page's own words
  openingHoursSpecification:
    hours === usualHours
      ? {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "07:00",
          closes: "18:00",
        }
      : undefined,
  areaServed,
})

/** Where a page sits in the site, which search results show in place of its address. */
const trail = (...steps: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...steps].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: siteUrl + path,
  })),
})

/** The first sentences of a text that fit in a search result. */
function brief(text: string) {
  let out = ""
  for (const s of text.replace(/\s+/g, " ").match(/[^.]+\.(\s|$)/g) ?? [text]) {
    if (out && (out + s).trim().length > 165) break
    out += s
  }
  return out.trim()
}

/** Title, description and facts for search engines and AI assistants, for one page. */
export function headOf(
  path: string,
  { services, projects, faqs }: Catalog,
  details: Details,
): Head {
  const business = businessOf(details)
  const page = (title: string, description: string, ...data: object[]): Head => ({
    // search results cut titles off at around 65 letters, so a long one goes without the name
    title: title.length > 48 ? title : `${title} | ${SHORT}`,
    description,
    data,
  })
  const service = services.find((s) => path === `/services/${s.slug}`)
  if (service)
    return page(
      `${service.name} in Pittsburgh`,
      brief(service.description),
      {
        "@type": "Service",
        name: `${service.name} in Pittsburgh`,
        serviceType: service.name,
        url: siteUrl + path,
        image: new URL((service.after ?? service.photo).url, siteUrl).href,
        description: service.description,
        areaServed,
        provider: business,
      },
      trail(["Services", "/services"], [service.name, path]),
    )
  const project = projects.find((p) => path === `/past-work/${p.slug}`)
  if (project)
    return page(
      `${project.name}, ${project.serviceNames[0] ?? "Roofing"} in ${project.location}`,
      project.summary,
      trail(["Past work", "/past-work"], [project.name, path]),
    )
  switch (path) {
    case "/":
      return {
        title: "Roofing Contractor in Pittsburgh, PA | Maine Storm Roofing",
        description: INTRO,
        data: [
          business,
          {
            "@type": "WebSite",
            name: NAME,
            alternateName: SHORT,
            url: `${siteUrl}/`,
            publisher: { "@id": BUSINESS },
          },
        ],
      }
    case "/services":
      return page(
        "Roofing, Siding and Gutter Services in Pittsburgh",
        "Roof replacement and repair, free inspections, storm damage, siding and gutters for homes in Pittsburgh and Allegheny County.",
        trail(["Services", "/services"]),
      )
    case "/past-work":
      return page(
        "Past Roofing Projects in Pittsburgh",
        "Roof replacements, repairs and restorations we have finished on homes across Pittsburgh, with photos, dates and what was done.",
        trail(["Past work", "/past-work"]),
      )
    case "/service-area":
      return page(
        "Pittsburgh Roofing Service Area and Zip Codes",
        "Every neighborhood, town and zip code we serve around Pittsburgh. Check your address on the map.",
        trail(["Service area", "/service-area"]),
      )
    case "/contact":
      return page(
        "Book a Free Roof Inspection in Pittsburgh",
        "Book a free roof inspection or report storm damage in Pittsburgh. We get back to you within one day.",
        business,
      )
    case "/faq":
      return page(
        "Roofing Questions, Pittsburgh Costs and Insurance",
        "Straight answers on roof costs, insurance claims or paying privately, storm damage and roofing terms for Pittsburgh homeowners.",
        {
          "@type": "FAQPage",
          mainEntity: faqs
            .flatMap((g) => g.items)
            .map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
        },
      )
  }
  // About is not written yet, so search engines are asked to leave it out for now
  return { ...page(path === "/about" ? "About" : "Page not found", INTRO), hidden: true }
}

/** Every page saved as HTML and listed in the sitemap. */
export const listedPaths = ({ services, projects }: Catalog) => [
  "/",
  "/services",
  ...services.map((s) => `/services/${s.slug}`),
  "/past-work",
  ...projects.map((p) => `/past-work/${p.slug}`),
  "/service-area",
  "/contact",
  "/faq",
]

/** Keeps the tab's title and description in step while moving between pages. */
export function useHead() {
  const { pathname } = useLocation()
  const catalog = useCatalog()
  const details = useDetails()
  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, "$1")
    const head = headOf(path, catalog, details)
    document.title = head.title
    const meta = (name: string, content: string | null) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
      if (content === null) return el?.remove()
      if (!el) {
        el = document.createElement("meta")
        el.name = name
        document.head.append(el)
      }
      el.content = content
    }
    meta("description", head.description)
    meta("robots", head.hidden ? "noindex" : null)
    // the facts and address saved in the HTML belong to the page first opened
    const facts = document.head.querySelector("script[type='application/ld+json']")
    if (facts instanceof HTMLElement && facts.dataset.path !== path) facts.remove()
    const link = document.head.querySelector<HTMLLinkElement>("link[rel=canonical]")
    if (link) link.href = new URL(path, link.href).href
  }, [pathname, catalog, details])
}
