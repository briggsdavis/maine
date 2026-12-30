import { useId, useState } from "react"
import { useContent } from "./content"
import { edit, locked } from "./editing"
import { SectionTitle } from "./section"
import { LinkButton } from "./shell"

/**
 * Rough years each material lasts, from the cautious half of the published ranges, how much of a
 * storm's and of shade's harm it takes, and what those two do to it.
 */
const shingleStorm =
  "Wind and hail can loosen shingles and start leaks you won't notice until a ceiling stains."
const shingleShade =
  "Shade keeps shingles damp, and moss lifts their edges, so they wear out years sooner."
const materials = [
  {
    name: "3-tab shingle",
    years: 18,
    storm: 1.15,
    shade: 1,
    stormy: shingleStorm,
    shady: shingleShade,
  },
  {
    name: "Architectural shingle",
    years: 27,
    storm: 1,
    shade: 1,
    stormy: shingleStorm,
    shady: shingleShade,
  },
  {
    name: "Flat or rubber",
    years: 18,
    storm: 1.1,
    shade: 1.6,
    stormy:
      "Wind can lift a flat roof's seams and start leaks you won't notice until a ceiling stains.",
    shady: "Leaves clog a flat roof's drains, and standing water finds its way into weak seams.",
  },
  {
    name: "Metal",
    years: 45,
    storm: 0.6,
    shade: 0.6,
    stormy:
      "Wind and hail can loosen its seams and start leaks you won't notice until a ceiling stains.",
    shady: "Damp leaves lying on metal wear through its finish, and that is where rust begins.",
  },
  {
    name: "Slate",
    years: 80,
    storm: 0.7,
    shade: 0.6,
    stormy:
      "Wind and hail can crack slates and start leaks you won't notice until a ceiling stains.",
    shady: "Leaves packed into the valleys hold water against the flashing until it gives way.",
  },
]
const storms = [
  { name: "Calm", harm: 0 },
  { name: "Windy days", harm: 8 },
  { name: "Strong wind or hail", harm: 26 },
  { name: "Major storm", harm: 42 },
]
const shade = [
  { name: "Open sky", harm: 0 },
  { name: "Some trees", harm: 5 },
  { name: "Heavy shade", harm: 12 },
]

export type Answers = { age: number; storm: number; material: number; trees: number }

/**
 * A rough score from 0 up, what it comes to, and what to say: its age, what could be going wrong,
 * and why to have it looked at. No answer ever says that nothing needs doing.
 */
export function judge({ age, storm, material, trees }: Answers) {
  const m = materials[material]
  const life = age / m.years
  const score = life * 75 + storms[storm].harm * m.storm + shade[trees].harm * m.shade
  const level = score >= 70 ? 2 : score >= 48 || storm === 3 ? 1 : 0
  const roof = `${m.name.startsWith("A") ? "an" : "a"} ${m.name.toLowerCase()} roof`
  const years = `At ${age} ${age === 1 ? "year" : "years"}, ${roof}`
  const why = [
    life >= 0.9
      ? `${years} is near or past its usual life.`
      : life >= 0.5
        ? `${years} is past the middle of its usual life.`
        : `${years} should have plenty of life left.`,
    storm >= 2
      ? m.stormy
      : trees === 2 || (trees && m.shade > 1)
        ? m.shady
        : life >= 0.5
          ? "Worn flashing around chimneys and vents is a common place for leaks to begin."
          : "Even a newer roof can leak where the flashing meets a chimney, wall or vent.",
    level === 2
      ? "A free inspection shows what to fix now, before water gets in."
      : level === 1
        ? "A small repair now costs far less than wet decking later, and finding out is free."
        : storm >= 2
          ? "However healthy it looks from the ground, a free inspection tells you for sure."
          : "However, one rough storm can change that, and a free inspection catches it early.",
  ]
  return { score, level, why }
}

const results = ["Looks healthy", "Worth a look", "Book an inspection soon"]
const ramp = (v: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (v - from) / (to - from)))

/** How serious it is at a glance: one to three marks. */
function Meter({ level, className = "" }: { level: number; className?: string }) {
  return (
    <span aria-hidden className={`flex gap-1.5 ${className}`}>
      {results.map((r, i) => (
        <span
          key={r}
          className={`h-3 flex-1 -skew-x-[10deg] border-2 border-current transition-colors duration-500 ${
            i <= level ? "bg-current" : ""
          }`}
        />
      ))}
    </span>
  )
}

/**
 * Four questions about a roof, and a rough verdict, which is the main thing. The house beside it
 * only weathers a little. The way to a real inspection sits on its lawn.
 */
export function RoofCheck() {
  const { t } = useContent()
  const [a, setA] = useState<Answers>({ age: 12, storm: 1, material: 1, trees: 1 })
  const { score, level, why } = judge(a)
  const set = (k: keyof Answers) => (v: number) => setA((now) => ({ ...now, [k]: v }))
  return (
    <section className="overflow-clip bg-cream px-6 pb-5 pt-2 text-red-deep md:px-12 md:pb-8 md:pt-3">
      {/* the whole section fits on one screen, so the title and its text share a row */}
      <div className="gap-x-12 lg:grid lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <SectionTitle id="home.check.title" on="cream" fit="line" />
        </div>
        <p
          data-reveal
          {...edit("home.check.text")}
          className="mt-1 max-w-2xl text-balance whitespace-pre-line leading-snug max-sm:text-sm lg:col-span-5 lg:mt-0 lg:text-lg lg:leading-snug"
        >
          {t("home.check.text")}
        </p>
      </div>
      <div
        data-reveal
        {...locked("The roof check works by itself. Its title and text can be edited.")}
        className="mt-2 grid select-none gap-x-12 gap-y-2 md:mt-4 md:gap-y-5 lg:grid-cols-12"
      >
        <div className="relative lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <div className="relative h-28 overflow-hidden bg-red-deep/10 sm:h-72 lg:h-full">
            <img
              src="/images/check/healthy.webp"
              alt="A brick and siding house with a shingle roof"
              width={1344}
              height={896}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%] lg:object-[40%_70%]"
            />
            <img
              src="/images/check/aging.webp"
              alt=""
              width={1344}
              height={896}
              loading="lazy"
              style={{ opacity: ramp(score, 20, 90) * 0.75 }}
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%] transition-opacity duration-700 lg:object-[40%_70%]"
            />
          </div>
          <div
            aria-hidden
            className="flex items-center gap-4 absolute inset-x-0 bottom-0 bg-dirt px-4 py-1.5 text-cream lg:hidden"
          >
            <span className="flex-1 font-display text-[min(1.35rem,4.9vw)] leading-tight whitespace-nowrap">
              {results[level]}
            </span>
            <Meter level={level} className="w-14 shrink-0 sm:w-20" />
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          {/* tall enough for the longest answer, so nothing under it moves */}
          <div
            aria-live="polite"
            className="min-h-[var(--answer)] [--answer:6.1rem] sm:[--answer:4.2rem] lg:[--answer:13.1rem] xl:[--answer:10rem] 2xl:[--answer:8.7rem]"
          >
            <Meter level={level} className="max-lg:hidden" />
            <h3 className="font-display text-[2rem] leading-[1.05] text-red max-lg:sr-only lg:mt-3 xl:text-[2.4rem]">
              {results[level]}
            </h3>
            <p className="leading-snug max-sm:text-sm max-sm:leading-snug lg:mt-2">
              {why.join(" ")}
            </p>
          </div>
          <div className="mt-1.5 flex flex-col border-t border-red-deep/25 pt-1.5 sm:mt-2 sm:gap-1.5 sm:pt-2.5">
            <Slider
              label="Roof age"
              max={40}
              value={a.age}
              onChange={set("age")}
              says={
                a.age === 40 ? "40 years or more" : `${a.age} ${a.age === 1 ? "year" : "years"}`
              }
            />
            <Slider
              label="Storms and wind lately"
              max={storms.length - 1}
              value={a.storm}
              onChange={set("storm")}
              says={storms[a.storm].name}
            />
            <Slider
              label="Trees and shade"
              max={shade.length - 1}
              value={a.trees}
              onChange={set("trees")}
              says={shade[a.trees].name}
            />
            {/* a list on phones, where the buttons would take up three rows */}
            <label className="flex items-center justify-between gap-4 sm:hidden">
              <span className="font-semibold">Roof material</span>
              <select
                value={a.material}
                onChange={(e) => set("material")(Number(e.target.value))}
                className="h-10 min-w-0 rounded-none border border-red-deep bg-cream px-2 text-base"
              >
                {materials.map((m, i) => (
                  <option key={m.name} value={i}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="max-sm:hidden">
              <legend className="font-semibold">Roof material</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {materials.map((m, i) => (
                  <button
                    key={m.name}
                    type="button"
                    data-cuelume-tap=""
                    aria-pressed={a.material === i}
                    onClick={() => set("material")(i)}
                    className={`touch-manipulation border border-red-deep px-2.5 py-1.5 text-sm transition-colors duration-300 pointer-coarse:min-h-11 ${
                      a.material === i ? "bg-red-deep text-cream" : "hover:bg-red-deep/10"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
        {/* on the house's lawn on wide screens, under the controls elsewhere */}
        <div className="flex flex-col gap-2 bg-cream sm:max-lg:flex-row sm:max-lg:items-center sm:max-lg:gap-6 lg:z-10 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:m-4 lg:gap-3 lg:self-end lg:p-4 lg:shadow-[0_14px_30px_-12px_rgba(0,0,0,0.6)] xl:flex-row xl:items-center xl:gap-7">
          <LinkButton to="/contact" className="shrink-0 self-start xl:self-center">
            Book a free inspection
          </LinkButton>
          <p className="text-xs leading-snug sm:text-sm">
            This is a rough guide from four answers, not an inspection.
            <span className="max-sm:hidden">
              {" "}
              Only a look at the roof itself can tell you its real condition.
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}

function Slider({
  label,
  max,
  value,
  says,
  onChange,
}: {
  label: string
  max: number
  value: number
  says: string
  onChange: (v: number) => void
}) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 max-sm:text-sm">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <span aria-hidden>{says}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={max}
        value={value}
        aria-valuetext={says}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider max-sm:-mt-1.5"
        style={{ "--at": `${(value / max) * 100}%` } as React.CSSProperties}
      />
    </div>
  )
}
