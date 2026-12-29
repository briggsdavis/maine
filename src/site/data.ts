export const heroImage = "/images/hero-aerial.jpg"

export type Service = {
  slug: string
  name: string
  /** One full sentence for the service's card, naming the work and the place for search engines. */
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
    blurb:
      "Shingle, slate and flat roof installation, repair and replacement for homes in Pittsburgh and across Allegheny County, starting with a free inspection.",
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
    blurb:
      "Full roof replacement in Pittsburgh, from tear-off and decking repair to Owens Corning shingles and a ridge vent, usually finished in one to three days.",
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
    blurb:
      "Roof leaks, missing shingles, cracked slate and worn flashing repaired and matched to your existing roof, usually the same week in the Pittsburgh area.",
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
    blurb:
      "A free roof inspection anywhere in our Pittsburgh service area, covering the roof, flashing, gutters and attic, with a photo report the same day.",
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
    blurb:
      "What a new roof costs in Pittsburgh, how size, pitch, decking and shingles affect the price, and how to get a written estimate that lists every item.",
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
    blurb:
      "Vinyl and fiber cement siding installation for Pittsburgh homes, including house wrap, window and door flashing, trim, soffit and fascia.",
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
    blurb:
      "Seamless gutter installation, leaf guards, cleaning and repair for Pittsburgh homes, sized to carry rain and snowmelt away from your foundation.",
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
    blurb:
      "Storm damage roof repair in Pittsburgh for wind, hail, ice and fallen trees, with a response within 24 hours and photos for your insurance claim.",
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
  /** One line for the list of projects and for search results. */
  description: string
  /* The project page tells the job in three short titled parts. */
  problem: string
  solution: string
  materials: string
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
    problem:
      "The original roof was past repair. Shingles were brittle across every slope, the metal around the turret had split, and water was reaching the third floor rooms.",
    solution:
      "We stripped the roof to the boards, replaced the decking that had gone soft, and fitted new flashing where the turret meets the main roof. The new roof went on over fresh underlayment, with new gutters to carry the water away from the porch.",
    materials:
      "Owens Corning architectural shingles in slate gray, copper flashing on the turret, new wood decking and aluminum gutters.",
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
    problem:
      "A stain kept coming back on a second floor ceiling after heavy rain. The shingles above it were sound, so the leak had to be coming from somewhere else.",
    solution:
      "We traced it to the wall shared with the house next door, where the old flashing had pulled away from the brick. We removed it, fitted new step and counter flashing, and sealed the joint in a single day. The rest of the roof stayed as it was.",
    materials:
      "Metal step and counter flashing set into the brick, with dark gray shingles matched to the existing roof.",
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
    problem:
      "A windstorm tore off about half the shingles on this hillside house and left bare decking open to the rain.",
    solution:
      "We tarped the roof the same night to keep the water out and photographed the damage for the insurance claim. The following week we removed what was left of the old roof and installed a new one.",
    materials:
      "Owens Corning architectural shingles in forest green to suit the painted siding, new underlayment, and ice and water shield along the eaves.",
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
    problem:
      "This brick colonial had two layers of old shingles, one laid over the other. The attic held heat and moisture, and the top layer was curling.",
    solution:
      "We tore off both layers, checked the decking underneath, and installed a full new roof. A vent along the ridge now lets hot, damp air out of the attic.",
    materials:
      "Owens Corning architectural shingles in charcoal, synthetic underlayment, a ridge vent, and new flashing around the dormers and chimney.",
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
    problem:
      "The street end of this converted brick warehouse had a worn wall covering that let wind and rain reach the framing behind it.",
    solution:
      "We took the wall back to its sheathing, wrapped it, and flashed every window before the new siding went on. The original brick on the other sides was left alone.",
    materials:
      "Fiber cement lap siding in blue gray, house wrap, and metal flashing at the windows and corners.",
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
    problem:
      "Oaks hang over this stone house, and the old gutters filled with leaves every fall. Water ran over the edge and down the stone.",
    solution:
      "We replaced the gutters with a larger seamless size, fitted leaf guards, and repaired the roof edge where water had been backing up.",
    materials:
      "Seamless 6 inch aluminum gutters with leaf guards, in a brown chosen to sit quietly against the stone.",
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
    problem:
      "Hail had bruised the shingles on every slope. It was hard to see from the ground, but the granules were coming loose and the shingles were wearing through.",
    solution:
      "We photographed each slope and gave the records to the owner's insurance company. Once the claim was settled, we replaced the roof across all of the steep gables.",
    materials:
      "Owens Corning architectural shingles in slate gray, with new flashing in the valleys and around the dormer.",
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
    problem:
      "The owners were getting ready to sell and wanted to know the state of the roof. Our inspection found one worn valley. Everything else was sound.",
    solution:
      "A whole new roof was not needed. We rebuilt the valley with new lining and shingles, and gave the owners photos to share with buyers.",
    materials: "New valley lining, with charcoal shingles matched to the existing roof.",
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
    problem:
      "The roof on this stone carriage house had reached the end of its life, and the chimney was letting water in where its mortar had crumbled.",
    solution:
      "We rebuilt the chimney above the roofline, fitted new flashing around it, and replaced the whole roof.",
    materials:
      "Owens Corning architectural shingles in charcoal, new chimney flashing, and brick and mortar chosen to match the original.",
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
    problem:
      "Two homes share this roof, and both sides were worn out. Replacing only one half would have left a weak seam down the middle.",
    solution:
      "We worked with both owners and replaced the two halves in one visit, so the roof runs unbroken from end to end. New gutters went on along the street.",
    materials:
      "Owens Corning architectural shingles in dark gray and seamless aluminum gutters along the street side.",
    image: "/images/work/bloomfield.jpg",
  },
]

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
    title: "Insurance or paying privately",
    items: [
      {
        q: "Should I use insurance or pay for the roof myself?",
        a: "It depends on what caused the damage. If a storm, hail or a fallen tree did it, insurance may cover the work. If the roof is simply old or worn, you will normally pay for it yourself. We can inspect the roof and show you what we find before you decide.",
      },
      {
        q: "What is the difference between an insurance job and a private job?",
        a: "On a private job you choose the work, agree a price with us and pay us directly. On an insurance job your insurer decides what is covered and how much it will pay, so there is more paperwork and it usually takes longer to start. The roofing work itself is the same.",
      },
      {
        q: "How does a storm damage claim work, step by step?",
        a: "1. We inspect the roof and photograph the damage.\n2. You report the damage to your insurance company and open a claim.\n3. The insurer sends an adjuster, and we can meet them on the roof.\n4. The insurer decides what it will cover and sends you a written breakdown.\n5. We agree the work and the schedule with you.\n6. We do the work and send you the final invoice and photos for your insurer.",
      },
      {
        q: "What does homeowners insurance usually cover on a roof?",
        a: "Most policies cover sudden damage, such as wind, hail or a fallen tree. They usually do not cover age, wear or a lack of upkeep. Every policy is different, so check yours or ask your agent.",
      },
      {
        q: "What will I pay if insurance covers my roof?",
        a: "You pay your deductible, plus anything your policy leaves out or any upgrades you choose. Some policies pay the full cost of a new roof. Others take off money for the age of the old one, so ask your agent which kind you have.",
      },
      {
        q: "Will a roof claim raise my insurance rate?",
        a: "It can. It depends on your insurer, your policy and your past claims. Ask your agent before you file, especially if the repair costs close to your deductible.",
      },
      {
        q: "What if my claim is denied or does not cover everything?",
        a: "You can ask your insurer to explain the decision and to look at the roof again. If you would rather not wait, or the claim stays denied, we can quote the work as a private job. Financing is available.",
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
  {
    title: "Roofing terms explained",
    items: [
      {
        q: "What is flashing?",
        a: "Flashing is thin metal that seals the joints on a roof, such as around a chimney, a skylight or a wall. Many leaks start where flashing has rusted or come loose.",
      },
      {
        q: "What is roof decking?",
        a: "Decking is the layer of wood boards or panels that the roof is fastened to. If water has softened it, it has to be replaced before new shingles go on.",
      },
      {
        q: "What is underlayment?",
        a: "Underlayment is a water resistant sheet laid over the decking and under the shingles. It is a second line of defense if water gets past the shingles.",
      },
      {
        q: "What is ice and water shield?",
        a: "It is a sticky, waterproof sheet used where leaks are most likely, such as the eaves and valleys. It helps protect the house when ice builds up along the roof edge in winter.",
      },
      {
        q: "What is a roof valley?",
        a: "A valley is the line where two slopes meet and water runs together. It carries more water than any other part of the roof, so it often wears out first.",
      },
      {
        q: "What is a ridge vent?",
        a: "A ridge vent runs along the peak of the roof and lets hot, damp air out of the attic. Good airflow helps shingles last and helps prevent ice dams.",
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
