export const heroImage = "/images/hero-aerial.jpg"

export type Service = {
  slug: string
  name: string
  blurb: string
  image: string
  /** The same view once the work is done, for the before and after slider. */
  after?: string
  /** One sentence under the title on the service page. */
  intro: string
  body: string[]
  includes: string[]
  /** Four short facts for the boxed grid on the service page. */
  facts: { label: string; value: string }[]
}

/* Draft copy for each service page: edit freely. */
export const services: Service[] = [
  {
    slug: "roofing",
    name: "Roofing",
    blurb: "Every roofing service",
    image: "/images/services/roofing.jpg",
    after: "/images/services/after/roofing.jpg",
    intro: "One crew for the whole roof, from a single missing shingle to a full replacement.",
    body: [
      "Pittsburgh roofs take a beating: freeze and thaw, heavy snow, summer storms and a century of patches on older houses. We work on all of them, from brick foursquares and hillside rowhouses to slate Victorians and flat-roof additions.",
      "Every job starts with a free inspection on the roof itself, not from the driveway. You get photos of what we find and a plain answer about whether it needs a repair, a replacement or nothing at all.",
    ],
    includes: [
      "Asphalt shingle, slate and flat roofs",
      "Chimney, skylight and vent flashing",
      "Attic ventilation and insulation checks",
      "25 year workmanship warranty",
    ],
    facts: [
      { label: "Timeline", value: "1 to 3 days" },
      { label: "Warranty", value: "25 yr workmanship" },
      { label: "Roof types", value: "Shingle, slate, flat" },
      { label: "Inspection", value: "Free, within 3 days" },
    ],
  },
  {
    slug: "roof-replacement",
    name: "Roof Replacement",
    blurb: "Full tear-off, GAF system",
    image: "/images/services/roof-replacement.jpg",
    after: "/images/services/after/roof-replacement.jpg",
    intro:
      "A full tear-off down to the decking and a complete GAF roof system, usually in one to three days.",
    body: [
      "We strip every layer, replace soft or rotted decking, and install ice and water shield at the eaves and valleys before synthetic underlayment, new drip edge and flashing go down.",
      "As a GAF certified installer we fit the whole system, shingles, starter, ridge cap and ventilation, so the manufacturer warranty covers all of it, not just the shingles.",
    ],
    includes: [
      "Complete tear-off and decking repair",
      "Ice and water shield in every valley",
      "GAF architectural shingles and ridge vent",
      "Magnetic sweep of the yard every day",
    ],
    facts: [
      { label: "Timeline", value: "1 to 3 days" },
      { label: "Warranty", value: "GAF system plus 25 yr" },
      { label: "Shingles", value: "GAF Timberline HDZ" },
      { label: "Estimate", value: "Within 48 hours" },
    ],
  },
  {
    slug: "roof-repair",
    name: "Roof Repair",
    blurb: "Leaks, shingles, flashing",
    image: "/images/services/roof-repair.jpg",
    after: "/images/services/after/roof-repair.jpg",
    intro:
      "Most leaks come down to a few shingles or a failed flashing, and we fix that before we ever talk about a new roof.",
    body: [
      "We trace the leak back to where water actually gets in, which is often a chimney, a valley or a vent boot rather than the spot on your ceiling.",
      "Repairs are matched to the roof you have: architectural shingles, three-tab, slate or flat membrane, with new step and counter flashing where the old has rusted or pulled away.",
    ],
    includes: [
      "Leak tracing and same week repairs",
      "Shingle and slate replacement",
      "Chimney and wall flashing",
      "Vent boots and pipe collars",
    ],
    facts: [
      { label: "Timeline", value: "Same week" },
      { label: "Warranty", value: "5 yr on repairs" },
      { label: "Materials", value: "Matched to your roof" },
      { label: "Active leaks", value: "Covered in 24 hours" },
    ],
  },
  {
    slug: "free-roof-inspection",
    name: "Free Roof Inspection",
    blurb: "On the roof, photo report",
    image: "/images/services/free-roof-inspection.jpg",
    intro:
      "We get up on the roof and into the attic, then walk you through photos of everything we find, at no cost.",
    body: [
      "An inspection covers the roof surface, flashing, chimney, vents, gutters and the attic underneath, where leaks and poor ventilation usually show first.",
      "You get a photo report the same day and, if work is needed, a written line by line estimate. There is no obligation and no pressure to book.",
    ],
    includes: [
      "Roof surface, flashing and chimney",
      "Attic check for leaks and ventilation",
      "Same day photo report",
      "Written estimate if work is needed",
    ],
    facts: [
      { label: "Cost", value: "Free" },
      { label: "Time on site", value: "About 1 hour" },
      { label: "Report", value: "Photos the same day" },
      { label: "Booking", value: "Within 3 days" },
    ],
  },
  {
    slug: "roof-replacement-cost",
    name: "Roof Replacement Cost",
    blurb: "What drives the price",
    image: "/images/services/roof-replacement-cost.jpg",
    after: "/images/services/after/roof-replacement-cost.jpg",
    intro:
      "What a new roof costs comes down to size, pitch, material and what we find under the old one.",
    body: [
      "Steep roofs need more safety setup and time. Each extra layer of old shingles means more labour and disposal. Rotted decking has to be replaced before anything new goes on, and slate or specialty materials cost more than asphalt.",
      "After the inspection you get a written estimate that lists every one of those items, so the price you agree to is the price you pay.",
    ],
    includes: [
      "Roof size and pitch",
      "Layers to tear off and disposal",
      "Decking replacement, if any",
      "Material and ventilation choices",
    ],
    facts: [
      { label: "Estimate", value: "Written, line by line" },
      { label: "Typical range", value: "$9k to $25k" },
      { label: "Financing", value: "Available" },
      { label: "Price changes", value: "None after signing" },
    ],
  },
  {
    slug: "siding",
    name: "Siding",
    blurb: "Vinyl and fiber cement",
    image: "/images/services/siding.jpg",
    after: "/images/services/after/siding.jpg",
    intro: "New vinyl or fiber cement siding over a properly wrapped and flashed wall.",
    body: [
      "We remove the old siding, repair any damaged sheathing, and wrap the house before new siding goes up, with flashing around every window and door so water stays out of the wall.",
      "Fiber cement holds up best to Pittsburgh weather and takes paint well. Insulated vinyl costs less and needs almost no upkeep. We will show you both on your house.",
    ],
    includes: [
      "Tear-off and sheathing repair",
      "House wrap and window flashing",
      "Vinyl and fiber cement lap siding",
      "Trim, soffit and fascia",
    ],
    facts: [
      { label: "Timeline", value: "3 to 7 days" },
      { label: "Warranty", value: "25 yr workmanship" },
      { label: "Materials", value: "Vinyl, fiber cement" },
      { label: "Includes", value: "Wrap and flashing" },
    ],
  },
  {
    slug: "gutters",
    name: "Gutters",
    blurb: "Seamless, guards, repair",
    image: "/images/services/gutters.jpg",
    after: "/images/services/after/gutters.jpg",
    intro:
      "Seamless gutters formed on site to fit your house, with guards that keep the leaves out.",
    body: [
      "We roll seamless aluminium gutters from a coil on the truck, so there are no joints along the run to leak. Hangers go in every two feet to carry snow and ice.",
      "Downspouts are sized for the roof area they drain and carried away from the foundation. We also clean, reseal and rehang existing gutters when they are still sound.",
    ],
    includes: [
      "Seamless 5 and 6 inch gutters",
      "Leaf guards and screens",
      "Downspouts and extensions",
      "Repairs, resealing and cleaning",
    ],
    facts: [
      { label: "Timeline", value: "1 day" },
      { label: "Warranty", value: "20 yr seamless" },
      { label: "Sizes", value: "5 and 6 inch" },
      { label: "Guards", value: "Screen or micro mesh" },
    ],
  },
  {
    slug: "storm-damage",
    name: "Storm Damage",
    blurb: "Wind, hail, trees, ice",
    image: "/images/services/storm-damage.jpg",
    after: "/images/services/after/storm-damage.jpg",
    intro:
      "Emergency tarping within 24 hours, then a full repair and help with your insurance claim.",
    body: [
      "After wind, hail, ice or a fallen tree we cover the damage first so no more water gets in, then photograph everything for your claim.",
      "We meet your adjuster on the roof, make sure the estimate covers the full scope of repair, and handle the work from tear-off to clean-up.",
    ],
    includes: [
      "24 hour emergency tarping",
      "Photo documentation for claims",
      "Meeting your insurance adjuster",
      "Tree, hail and ice dam repairs",
    ],
    facts: [
      { label: "Response", value: "Within 24 hours" },
      { label: "Tarping", value: "Same day" },
      { label: "Insurance", value: "We meet your adjuster" },
      { label: "Covers", value: "Wind, hail, trees, ice" },
    ],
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
      "A full tear-off of a turreted 1890s roof, rebuilt with new decking, copper turret flashing and GAF shingles in slate grey.",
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
      "Two layers of old shingles came off this brick colonial before a new GAF roof and ridge vent went on.",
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

export const metrics = [
  { value: 1200, suffix: "+", label: "Roofs completed" },
  { value: 35, suffix: "", label: "Years in Pittsburgh" },
  { value: 98, suffix: "%", label: "Claims approved" },
  { value: 24, suffix: "h", label: "Storm response time" },
]

/* Zip codes listed on the service area page (also there for search engines). Draft list:
   check it against the zones drawn in /admin. */
export const zipCodes: { zip: string; area: string }[] = [
  { zip: "15201", area: "Lawrenceville" },
  { zip: "15203", area: "South Side" },
  { zip: "15204", area: "Sheraden" },
  { zip: "15205", area: "Crafton" },
  { zip: "15206", area: "East Liberty" },
  { zip: "15207", area: "Hazelwood" },
  { zip: "15208", area: "Point Breeze" },
  { zip: "15210", area: "Carrick" },
  { zip: "15211", area: "Mount Washington" },
  { zip: "15212", area: "North Side" },
  { zip: "15213", area: "Oakland" },
  { zip: "15214", area: "Perry North" },
  { zip: "15215", area: "Sharpsburg" },
  { zip: "15216", area: "Dormont" },
  { zip: "15217", area: "Squirrel Hill" },
  { zip: "15218", area: "Swissvale" },
  { zip: "15219", area: "Hill District" },
  { zip: "15220", area: "Green Tree" },
  { zip: "15221", area: "Wilkinsburg" },
  { zip: "15222", area: "Downtown" },
  { zip: "15223", area: "Etna" },
  { zip: "15224", area: "Bloomfield" },
  { zip: "15226", area: "Brookline" },
  { zip: "15227", area: "Brentwood" },
  { zip: "15228", area: "Mt. Lebanon" },
  { zip: "15229", area: "West View" },
  { zip: "15232", area: "Shadyside" },
  { zip: "15233", area: "Manchester" },
  { zip: "15234", area: "Baldwin" },
  { zip: "15235", area: "Penn Hills" },
  { zip: "15236", area: "Pleasant Hills" },
  { zip: "15237", area: "Ross" },
  { zip: "15238", area: "Fox Chapel" },
  { zip: "15239", area: "Plum" },
  { zip: "15241", area: "Upper St. Clair" },
  { zip: "15243", area: "Scott" },
  { zip: "15017", area: "Bridgeville" },
  { zip: "15101", area: "Allison Park" },
  { zip: "15102", area: "Bethel Park" },
  { zip: "15106", area: "Carnegie" },
  { zip: "15108", area: "Coraopolis" },
  { zip: "15116", area: "Glenshaw" },
  { zip: "15120", area: "Homestead" },
  { zip: "15122", area: "West Mifflin" },
  { zip: "15136", area: "McKees Rocks" },
  { zip: "15139", area: "Oakmont" },
  { zip: "15143", area: "Sewickley" },
  { zip: "15146", area: "Monroeville" },
  { zip: "15090", area: "Wexford" },
  { zip: "15147", area: "Verona" },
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
    title: "Cost, warranty and the job itself",
    items: [
      {
        q: "How much does a new roof cost?",
        a: "It depends on the size and pitch of the roof, the material, how many layers come off and how much decking needs replacing. After the inspection you get a written, line by line estimate with no surprises later.",
      },
      {
        q: "What warranty do you offer?",
        a: "Every installation carries our 25 year workmanship warranty on top of the manufacturer warranty for materials.",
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
  pick("What warranty do you offer?"),
  pick("Can you repair slate instead of replacing it?"),
]

export const contact = {
  phone: "(412) 555-0147",
  email: "hello@mainestormroofing.com",
  address: "2120 Penn Avenue, Pittsburgh, PA 15222",
  hours: "Mon to Fri, 7am to 6pm",
  license: "PA 123456",
}
