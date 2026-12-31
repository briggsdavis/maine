/** The site's address, for the sitemap, canonical links and shared previews. Change it here when the
    site moves to its own domain. */
export const siteUrl = "https://maine.puddle.workers.dev"

export const heroImage = "/images/hero-aerial.jpg"

/** The homes in each big area and what tends to go wrong with their roofs, for the Service Area
    page. Keyed by the area names in places.json; areas not listed simply show no text. */
export const areaNotes: Record<string, string> = {
  "City of Pittsburgh":
    "Many city homes are brick rowhouses and older houses with slate or flat roofs. We often see worn flashing where neighboring roofs and party walls meet, cracked slate, and flat sections at the back that hold water.",
  "North Hills":
    "Homes here range from postwar houses to newer developments, mostly with asphalt shingles. Common problems are shingles lifted by wind, worn rubber seals around vent pipes, and attics without enough airflow.",
  "South Hills":
    "Brick colonials and Tudors with steep gables are common here. Leaks often start in the valleys between gables, around dormers, and at chimneys where the mortar has worn.",
  "Eastern Suburbs":
    "Many of these homes were built in the decades after the war and have had more than one roof since. We often find old shingles layered over older ones, soft decking, and gutters that no longer drain well.",
  "Western Suburbs":
    "This side has a mix of older river towns and newer subdivisions. Wind on open, hilly ground loosens shingles, and builder grade roofs of a similar age tend to wear out around the same time.",
  "Mon Valley":
    "Older frame and brick houses on steep hillsides are typical. We often see aging shingles, rusted flashing, and gutters that send water toward the foundation instead of away from it.",
  "Allegheny Valley":
    "River towns here have many older homes under mature trees. Shade and fallen leaves keep roofs damp, which leads to moss, clogged gutters and ice along the eaves in winter.",
}

/** Shingle colors in the home page's deck, left to right. Plain names, not product names. */
export const shingles = [
  { slug: "black", name: "Black" },
  { slug: "charcoal", name: "Charcoal" },
  { slug: "silver-gray", name: "Silver gray" },
  { slug: "slate-blue", name: "Slate blue" },
  { slug: "forest-green", name: "Forest green" },
  { slug: "weathered-brown", name: "Weathered brown" },
  { slug: "dark-brown", name: "Dark brown" },
  { slug: "brick-red", name: "Brick red" },
  { slug: "copper", name: "Copper" },
  { slug: "tan", name: "Tan" },
]

export const metrics = [
  { value: 15, suffix: "+", label: "Team members" },
  // counted from the service area map on the page itself: see Metrics in home.tsx
  { value: 260, suffix: "+", label: "Neighborhoods and towns served" },
  { value: 24, suffix: "h", label: "Storm response time" },
]

export const contact = {
  phone: "(412) 555-0147",
  email: "dustin@mainestormroofing.com",
  address: "2120 Penn Avenue, Pittsburgh, PA 15222",
  hours: "Mon to Fri, 7am to 6pm",
  license: "PA 123456",
}
