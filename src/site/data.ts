export const heroImage = "/images/hero-aerial.jpg"

export type Service = {
  slug: string
  name: string
  blurb: string
  image: string
  /** The same view once the work is done, for the before and after slider. */
  after?: string
  /** Four short details for the boxed grid on the service page. */
  facts: { label: string; value: string }[]
  /** One plain, factual paragraph under the details: what the work covers, where, how long. */
  description: string
}

/* Each service page shows its name, four details and one paragraph. Draft copy: edit freely. */
export const services: Service[] = [
  {
    slug: "roofing",
    name: "Roofing",
    blurb: "Every roofing service",
    image: "/images/services/roofing.jpg",
    after: "/images/services/after/roofing.jpg",
    facts: [
      { label: "Timeline", value: "1 to 3 days" },
      { label: "Estimate", value: "Written, line by line" },
      { label: "Roof types", value: "Shingle, slate, flat" },
      { label: "Inspection", value: "Free" },
    ],
    description:
      "Maine Storm Roofing and Restoration installs, repairs and replaces asphalt shingle, slate and flat roofs on homes in Pittsburgh and Allegheny County. Work covers shingles and slate, chimney, skylight and vent flashing, decking, and attic ventilation. Each job starts with a free inspection on the roof, followed by photos of its condition and a recommendation to repair, replace or leave it as is. Most roofing jobs take one to three days.",
  },
  {
    slug: "roof-replacement",
    name: "Roof Replacement",
    blurb: "Full tear-off, new system",
    image: "/images/services/roof-replacement.jpg",
    after: "/images/services/after/roof-replacement.jpg",
    facts: [
      { label: "Timeline", value: "1 to 3 days" },
      { label: "Old roof", value: "Full tear-off" },
      { label: "Shingles", value: "Owens Corning" },
      { label: "Estimate", value: "Within 48 hours" },
    ],
    description:
      "A roof replacement removes every layer of the existing roof down to the decking. Soft or rotted decking is replaced, then ice and water shield goes on at the eaves and valleys, followed by synthetic underlayment, drip edge, flashing, Owens Corning architectural shingles, ridge cap and ridge vent. The manufacturer warranty covers the shingles. Most Pittsburgh homes take one to three days, and the yard is swept with a magnet for nails each day.",
  },
  {
    slug: "roof-repair",
    name: "Roof Repair",
    blurb: "Leaks, shingles, flashing",
    image: "/images/services/roof-repair.jpg",
    after: "/images/services/after/roof-repair.jpg",
    facts: [
      { label: "Timeline", value: "Same week" },
      { label: "Warranty", value: "5 yr on repairs" },
      { label: "Materials", value: "Matched to your roof" },
      { label: "Active leaks", value: "Covered in 24 hours" },
    ],
    description:
      "Roof repair covers leaks, missing or damaged shingles, slate replacement, flashing, vent boots and pipe collars. We trace a leak to the point where water enters, which is often a chimney, valley or vent boot rather than directly above the ceiling stain. Repairs are matched to the existing roof, whether architectural shingle, three-tab, slate or flat membrane, and rusted or loose step and counter flashing is replaced. Repairs in the Pittsburgh area are usually done the same week, active leaks are covered within 24 hours, and the work is warrantied for 5 years.",
  },
  {
    slug: "free-roof-inspection",
    name: "Free Roof Inspection",
    blurb: "On the roof, photo report",
    image: "/images/services/free-roof-inspection.jpg",
    facts: [
      { label: "Cost", value: "Free" },
      { label: "Time on site", value: "About 1 hour" },
      { label: "Report", value: "Photos the same day" },
      { label: "Obligation", value: "None" },
    ],
    description:
      "A free roof inspection checks the roof surface, flashing, chimney, vents and gutters, along with the attic, where leaks and poor ventilation often show first. It takes about one hour and is available anywhere in our Pittsburgh service area. You receive a photo report the same day. If work is needed, you also get a written estimate that lists each item and its price. There is no charge and no obligation to book.",
  },
  {
    slug: "roof-replacement-cost",
    name: "Roof Replacement Cost",
    blurb: "What drives the price",
    image: "/images/services/roof-replacement-cost.jpg",
    after: "/images/services/after/roof-replacement-cost.jpg",
    facts: [
      { label: "Estimate", value: "Written, line by line" },
      { label: "Typical range", value: "$9k to $25k" },
      { label: "Financing", value: "Available" },
      { label: "Price changes", value: "None after signing" },
    ],
    description:
      "A roof replacement in Pittsburgh typically costs between $9,000 and $25,000. The price depends on roof size and pitch, the number of old layers to tear off and dispose of, the condition of the decking, and the choice of shingles and ventilation. Steep roofs take longer and need more safety equipment, and slate or specialty materials cost more than asphalt. After a free inspection you receive a written estimate that lists each of these items. The price does not change after signing, and financing is available.",
  },
  {
    slug: "siding",
    name: "Siding",
    blurb: "Vinyl and fiber cement",
    image: "/images/services/siding.jpg",
    after: "/images/services/after/siding.jpg",
    facts: [
      { label: "Timeline", value: "3 to 7 days" },
      { label: "Also covers", value: "Trim, soffit, fascia" },
      { label: "Materials", value: "Vinyl, fiber cement" },
      { label: "Includes", value: "Wrap and flashing" },
    ],
    description:
      "Siding replacement includes removing the old siding, repairing damaged sheathing, wrapping the house, and flashing every window and door before the new siding is installed. We install vinyl and fiber cement lap siding, along with trim, soffit and fascia. Fiber cement is the more durable of the two and can be painted. Insulated vinyl costs less and needs little upkeep. Most Pittsburgh homes take three to seven days.",
  },
  {
    slug: "gutters",
    name: "Gutters",
    blurb: "Seamless, guards, repair",
    image: "/images/services/gutters.jpg",
    after: "/images/services/after/gutters.jpg",
    facts: [
      { label: "Timeline", value: "1 day" },
      { label: "Warranty", value: "20 yr seamless" },
      { label: "Sizes", value: "5 and 6 inch" },
      { label: "Guards", value: "Screen or micro mesh" },
    ],
    description:
      "We install seamless aluminum gutters in 5 and 6 inch sizes, formed on site so there are no joints along the run. Hangers are set every two feet to carry snow and ice, and downspouts are sized to the roof area they drain and directed away from the foundation. Screen and micro mesh leaf guards are available. We also clean, reseal and rehang existing gutters that are still sound. Most gutter installations in the Pittsburgh area take one day, and seamless gutters are warrantied for 20 years.",
  },
  {
    slug: "storm-damage",
    name: "Storm Damage",
    blurb: "Wind, hail, trees, ice",
    image: "/images/services/storm-damage.jpg",
    after: "/images/services/after/storm-damage.jpg",
    facts: [
      { label: "Response", value: "Within 24 hours" },
      { label: "Tarping", value: "Same day" },
      { label: "Insurance", value: "We meet your adjuster" },
      { label: "Covers", value: "Wind, hail, trees, ice" },
    ],
    description:
      "Storm damage repair covers roofs damaged by wind, hail, ice dams and fallen trees. We respond within 24 hours and tarp the damaged area to keep more water out, then photograph the damage for your insurance claim. We meet your adjuster on the roof to go over the scope of repair, then complete the work from tear-off to clean-up. The service is available to homeowners across Pittsburgh and Allegheny County.",
  },
]

export type Project = {
  slug: string
  name: string
  /** The main service, shown in the short lists. */
  service: string
  services: string[]
  location: string
  date: string
  /** How long the crew was on site. */
  length: string
  description: string
  image: string
}

/* Draft project details: edit freely. */
export const pastWork: Project[] = [
  {
    slug: "highland-park-victorian",
    name: "Highland Park Victorian",
    service: "Roof Replacement",
    services: ["Roof Replacement", "Gutters"],
    location: "Highland Park",
    date: "October 2026",
    length: "4 days",
    description:
      "A full tear-off of a turreted 1890s roof, rebuilt with new decking, copper turret flashing and Owens Corning shingles in slate grey.",
    image: "/images/work/highland-park-victorian.jpg",
  },
  {
    slug: "shadyside-rowhouse",
    name: "Shadyside Rowhouse",
    service: "Roof Repair",
    services: ["Roof Repair"],
    location: "Shadyside",
    date: "September 2026",
    length: "1 day",
    description:
      "A leak traced to a failed party wall flashing, fixed with new step and counter flashing in a single day.",
    image: "/images/work/shadyside-rowhouse.jpg",
  },
  {
    slug: "mount-washington-overlook",
    name: "Mount Washington Overlook",
    service: "Storm Damage",
    services: ["Storm Damage", "Roof Replacement"],
    location: "Mount Washington",
    date: "August 2026",
    length: "6 days",
    description:
      "Wind took half the shingles off this hillside house, so we tarped it the same night and replaced the roof the following week.",
    image: "/images/work/mount-washington.jpg",
  },
  {
    slug: "squirrel-hill-colonial",
    name: "Squirrel Hill Colonial",
    service: "Roof Replacement",
    services: ["Roof Replacement", "Free Roof Inspection"],
    location: "Squirrel Hill",
    date: "July 2026",
    length: "3 days",
    description:
      "Two layers of old shingles came off this brick colonial before a new Owens Corning roof and ridge vent went on.",
    image: "/images/work/squirrel-hill-colonial.jpg",
  },
  {
    slug: "lawrenceville-lofts",
    name: "Lawrenceville Lofts",
    service: "Siding",
    services: ["Siding"],
    location: "Lawrenceville",
    date: "June 2026",
    length: "9 days",
    description:
      "Fiber cement lap siding over a wrapped and flashed wall on a converted brick warehouse.",
    image: "/images/work/lawrenceville-lofts.jpg",
  },
  {
    slug: "fox-chapel-estate",
    name: "Fox Chapel Estate",
    service: "Gutters",
    services: ["Gutters", "Roof Repair"],
    location: "Fox Chapel",
    date: "May 2026",
    length: "2 days",
    description:
      "Seamless 6 inch gutters and leaf guards for a stone house under a canopy of oaks.",
    image: "/images/work/fox-chapel-estate.jpg",
  },
  {
    slug: "mt-lebanon-tudor",
    name: "Mt. Lebanon Tudor",
    service: "Storm Damage",
    services: ["Storm Damage", "Roof Replacement"],
    location: "Mt. Lebanon",
    date: "April 2026",
    length: "5 days",
    description:
      "Hail damage documented for the insurer, then a new roof across every steep Tudor gable.",
    image: "/images/work/mt-lebanon-tudor.jpg",
  },
  {
    slug: "point-breeze-foursquare",
    name: "Point Breeze Foursquare",
    service: "Free Roof Inspection",
    services: ["Free Roof Inspection", "Roof Repair"],
    location: "Point Breeze",
    date: "March 2026",
    length: "1 day",
    description:
      "An inspection before a sale turned up one tired valley, which we rebuilt instead of replacing the whole roof.",
    image: "/images/work/point-breeze.jpg",
  },
  {
    slug: "sewickley-carriage-house",
    name: "Sewickley Carriage House",
    service: "Roof Replacement",
    services: ["Roof Replacement"],
    location: "Sewickley",
    date: "November 2025",
    length: "3 days",
    description:
      "A new roof for a stone carriage house, with the old chimney rebuilt and reflashed.",
    image: "/images/work/sewickley.jpg",
  },
  {
    slug: "bloomfield-duplex",
    name: "Bloomfield Duplex",
    service: "Roof Replacement",
    services: ["Roof Replacement", "Gutters"],
    location: "Bloomfield",
    date: "October 2025",
    length: "3 days",
    description:
      "Both halves of a brick duplex re-roofed in one visit, with new gutters along the street side.",
    image: "/images/work/bloomfield.jpg",
  },
]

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
  { value: 1200, suffix: "+", label: "Roofs completed" },
  { value: 98, suffix: "%", label: "Claims approved" },
  { value: 24, suffix: "h", label: "Storm response time" },
]

export type Faq = { q: string; a: string }

/* Every question on the FAQ page, grouped. The home page shows a short pick of them (`faqs`). */
export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Inspections and estimates",
    items: [
      {
        q: "Is the inspection really free?",
        a: "It is. We inspect the roof, attic and gutters, photograph what we find and walk you through it with no obligation.",
      },
      {
        q: "What happens during an inspection?",
        a: "We get up on the roof and check the shingles or slate, flashing, chimney, vents and gutters, then look in the attic for leaks and poor ventilation. You get photos of everything and a written estimate if work is needed.",
      },
      {
        q: "How soon can you come out?",
        a: "Most inspections are booked within a few days. For storm damage or an active leak we aim to be there within 24 hours.",
      },
      {
        q: "Do I need to be home?",
        a: "Not for the roof itself. If you would like us to check the attic, someone needs to let us in, and we are happy to go over the photos with you on the spot.",
      },
    ],
  },
  {
    title: "Repair and replacement",
    items: [
      {
        q: "How long does a full roof replacement take?",
        a: "Most homes are finished in one to three days. Slate and historic work can take longer, and we give you a schedule before we start.",
      },
      {
        q: "Can you repair slate instead of replacing it?",
        a: "Often, yes. Slate can last a century or more, so we replace broken pieces and flashing before we ever recommend a new roof.",
      },
      {
        q: "How do I know whether to repair or replace?",
        a: "It comes down to the roof's age, how widespread the damage is and whether leaks keep coming back. A few failed shingles or a bad flashing is a repair. Curling, bald or brittle shingles across the whole roof usually mean it is time to replace.",
      },
      {
        q: "Do you tear off the old roof?",
        a: "Yes. We strip it down to the decking, replace any soft or rotted boards, and install new underlayment before the new roof goes on. Layering over an old roof hides problems and shortens the life of the new one.",
      },
      {
        q: "What materials do you install?",
        a: "Architectural asphalt shingles on most homes, slate for older and historic houses, and membrane roofing for flat and low-slope sections. We will show you samples and explain the differences.",
      },
    ],
  },
  {
    title: "Storms and insurance",
    items: [
      {
        q: "Do you work with insurance companies?",
        a: "Yes. We document the damage, meet the adjuster on site and handle the paperwork so your claim reflects the full scope of repair.",
      },
      {
        q: "What should I do right after a storm?",
        a: "Stay off the roof. Take photos of any damage you can see from the ground, move valuables away from leaks and call us. We will inspect, photograph the damage for your claim and protect the house until it is repaired.",
      },
      {
        q: "Can you cover an active leak right away?",
        a: "Yes. We tarp and seal damaged areas as an emergency repair so no more water gets in while the claim and permanent repair are sorted out.",
      },
    ],
  },
  {
    title: "Cost and the job itself",
    items: [
      {
        q: "How much does a new roof cost?",
        a: "It depends on the size and pitch of the roof, the material, how many layers come off and how much decking needs replacing. After the inspection you get a written, line by line estimate with no surprises later.",
      },
      {
        q: "What happens to my yard during the job?",
        a: "We cover plants and walkways with tarps, keep debris in a dumpster, and sweep the yard and driveway with magnets for nails before we leave each day.",
      },
      {
        q: "Are you licensed and insured?",
        a: "Yes. We are registered as a home improvement contractor in Pennsylvania and carry liability and workers compensation insurance. We are glad to send certificates before work starts.",
      },
    ],
  },
]

const pick = (q: string) => faqGroups.flatMap((g) => g.items).find((f) => f.q === q)!

export const faqs = [
  pick("How long does a full roof replacement take?"),
  pick("Do you work with insurance companies?"),
  pick("Is the inspection really free?"),
  pick("How much does a new roof cost?"),
  pick("Can you repair slate instead of replacing it?"),
]

export const contact = {
  phone: "(412) 555-0147",
  email: "hello@mainestormroofing.com",
  address: "2120 Penn Avenue, Pittsburgh, PA 15222",
  hours: "Mon to Fri, 7am to 6pm",
  license: "PA 123456",
}
