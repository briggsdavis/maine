
export const heroImage = "/images/hero-aerial.jpg"

export const services = [
  { slug: "roofing", name: "Roofing", blurb: "Every roofing service", image: "/images/services/roofing.jpg" },
  { slug: "roof-replacement", name: "Roof Replacement", blurb: "Full tear-off, GAF system", image: "/images/services/roof-replacement.jpg" },
  { slug: "roof-repair", name: "Roof Repair", blurb: "Leaks, shingles, flashing", image: "/images/services/roof-repair.jpg" },
  { slug: "free-roof-inspection", name: "Free Roof Inspection", blurb: "On the roof, photo report", image: "/images/services/free-roof-inspection.jpg" },
  { slug: "roof-replacement-cost", name: "Roof Replacement Cost", blurb: "What drives the price", image: "/images/services/roof-replacement-cost.jpg" },
  { slug: "siding", name: "Siding", blurb: "Vinyl and fiber cement", image: "/images/services/siding.jpg" },
  { slug: "gutters", name: "Gutters", blurb: "Seamless, guards, repair", image: "/images/services/gutters.jpg" },
  { slug: "storm-damage", name: "Storm Damage", blurb: "Wind, hail, trees, ice", image: "/images/services/storm-damage.jpg" },
]

export const pastWork = [
  { name: "Highland Park Victorian", service: "Roof Replacement", location: "Highland Park", image: "/images/work/highland-park-victorian.jpg" },
  { name: "Shadyside Rowhouse", service: "Roof Repair", location: "Shadyside", image: "/images/work/shadyside-rowhouse.jpg" },
  { name: "Mount Washington Overlook", service: "Storm Damage", location: "Mount Washington", image: "/images/work/mount-washington.jpg" },
  { name: "Squirrel Hill Colonial", service: "Roof Replacement", location: "Squirrel Hill", image: "/images/work/squirrel-hill-colonial.jpg" },
  { name: "Lawrenceville Lofts", service: "Siding", location: "Lawrenceville", image: "/images/work/lawrenceville-lofts.jpg" },
  { name: "Fox Chapel Estate", service: "Gutters", location: "Fox Chapel", image: "/images/work/fox-chapel-estate.jpg" },
  { name: "Mt. Lebanon Tudor", service: "Storm Damage", location: "Mt. Lebanon", image: "/images/work/mt-lebanon-tudor.jpg" },
  { name: "Point Breeze Foursquare", service: "Free Roof Inspection", location: "Point Breeze", image: "/images/work/point-breeze.jpg" },
  { name: "Sewickley Carriage House", service: "Roof Replacement", location: "Sewickley", image: "/images/work/sewickley.jpg" },
  { name: "Bloomfield Duplex", service: "Roof Replacement", location: "Bloomfield", image: "/images/work/bloomfield.jpg" },
]

export const metrics = [
  { value: 1200, suffix: "+", label: "Roofs completed" },
  { value: 35, suffix: "", label: "Years in Pittsburgh" },
  { value: 98, suffix: "%", label: "Claims approved" },
  { value: 24, suffix: "h", label: "Storm response time" },
]

export const neighborhoods = [
  "Allegheny West", "Banksville", "Bloomfield", "Brookline", "Carrick", "Central Lawrenceville",
  "Crafton Heights", "Dormont", "East Liberty", "Fox Chapel", "Friendship", "Garfield",
  "Greenfield", "Hazelwood", "Highland Park", "Lawrenceville", "Morningside", "Mt. Lebanon",
  "Mount Washington", "North Shore", "Oakland", "Point Breeze", "Polish Hill", "Regent Square",
  "Sewickley", "Shadyside", "South Side Flats", "South Side Slopes", "Squirrel Hill", "Stanton Heights",
  "Strip District", "Troy Hill", "Upper Lawrenceville", "Wilkinsburg",
]

export type Faq = { q: string; a: string }

/* Every question on the FAQ page, grouped. The home page shows a short pick of them (`faqs`). */
export const faqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "Inspections and estimates",
    items: [
      { q: "Is the inspection really free?", a: "It is. We inspect the roof, attic and gutters, photograph what we find and walk you through it with no obligation." },
      { q: "What happens during an inspection?", a: "We get up on the roof and check the shingles or slate, flashing, chimney, vents and gutters, then look in the attic for leaks and poor ventilation. You get photos of everything and a written estimate if work is needed." },
      { q: "How soon can you come out?", a: "Most inspections are booked within a few days. For storm damage or an active leak we aim to be there within 24 hours." },
      { q: "Do I need to be home?", a: "Not for the roof itself. If you would like us to check the attic, someone needs to let us in, and we are happy to go over the photos with you on the spot." },
    ],
  },
  {
    title: "Repair and replacement",
    items: [
      { q: "How long does a full roof replacement take?", a: "Most homes are finished in one to three days. Slate and historic work can take longer, and we give you a schedule before we start." },
      { q: "Can you repair slate instead of replacing it?", a: "Often, yes. Slate can last a century or more, so we replace broken pieces and flashing before we ever recommend a new roof." },
      { q: "How do I know whether to repair or replace?", a: "It comes down to the roof's age, how widespread the damage is and whether leaks keep coming back. A few failed shingles or a bad flashing is a repair. Curling, bald or brittle shingles across the whole roof usually mean it is time to replace." },
      { q: "Do you tear off the old roof?", a: "Yes. We strip it down to the decking, replace any soft or rotted boards, and install new underlayment before the new roof goes on. Layering over an old roof hides problems and shortens the life of the new one." },
      { q: "What materials do you install?", a: "Architectural asphalt shingles on most homes, slate for older and historic houses, and membrane roofing for flat and low-slope sections. We will show you samples and explain the differences." },
    ],
  },
  {
    title: "Storms and insurance",
    items: [
      { q: "Do you work with insurance companies?", a: "Yes. We document the damage, meet the adjuster on site and handle the paperwork so your claim reflects the full scope of repair." },
      { q: "What should I do right after a storm?", a: "Stay off the roof. Take photos of any damage you can see from the ground, move valuables away from leaks and call us. We will inspect, photograph the damage for your claim and protect the house until it is repaired." },
      { q: "Can you cover an active leak right away?", a: "Yes. We tarp and seal damaged areas as an emergency repair so no more water gets in while the claim and permanent repair are sorted out." },
    ],
  },
  {
    title: "Cost, warranty and the job itself",
    items: [
      { q: "How much does a new roof cost?", a: "It depends on the size and pitch of the roof, the material, how many layers come off and how much decking needs replacing. After the inspection you get a written, line by line estimate with no surprises later." },
      { q: "What warranty do you offer?", a: "Every installation carries our 25 year workmanship warranty on top of the manufacturer warranty for materials." },
      { q: "What happens to my yard during the job?", a: "We cover plants and walkways with tarps, keep debris in a dumpster, and sweep the yard and driveway with magnets for nails before we leave each day." },
      { q: "Are you licensed and insured?", a: "Yes. We are registered as a home improvement contractor in Pennsylvania and carry liability and workers compensation insurance. We are glad to send certificates before work starts." },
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
}
