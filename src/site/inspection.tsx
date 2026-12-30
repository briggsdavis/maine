import { useEffect, useRef, useState } from "react"
import { editing } from "./editing"
import { snapshot } from "./snapshot"

/** What an inspection covers. `at` is the spot on the photo and `tag` where its label sits, in percent. */
const checks: { name: string; at: [number, number]; tag: [number, number] }[] = [
  { name: "Ridge caps", at: [58.5, 33.4], tag: [54, 25] },
  { name: "Chimney flashing", at: [70.6, 37], tag: [84, 24] },
  { name: "Attic vents", at: [80.2, 35.8], tag: [88, 31] },
  { name: "Roof vents", at: [39.4, 34.6], tag: [32, 26] },
  { name: "Soffits", at: [23, 34.6], tag: [12, 30] },
  { name: "Valleys", at: [49.2, 41], tag: [40, 46.5] },
  { name: "Skylight seals", at: [58.5, 43], tag: [76, 43] },
  { name: "Shingles", at: [55, 50.5], tag: [41, 53.5] },
  { name: "Fascia", at: [66, 46.8], tag: [82, 50] },
  { name: "Gutters", at: [25, 59], tag: [13, 53] },
  { name: "Downspouts", at: [41.3, 66], tag: [25, 65] },
  { name: "Siding", at: [71, 68], tag: [84, 63] },
]

/** The labels only build up once per visit; after that they are simply there, also in flight. */
let built = false

/**
 * A labelled dot on each part that gets checked, laid over the photo with the same crop: it covers
 * its box, centered. They come in one after another when first seen. Sized by the box, so the card
 * and the page look the same and the labels grow with the photo as it flies between them. On a
 * card, which is a link, they are hidden from screen readers.
 */
export function InspectionLabels({ card = false }: { card?: boolean }) {
  const list = useRef<HTMLUListElement>(null)
  const [seen, setSeen] = useState(built || !!snapshot || editing ? "done" : "no")
  useEffect(() => {
    if (seen !== "no") return
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        built = true
        setSeen("now")
      },
      { threshold: 0.4 },
    )
    watch.observe(list.current!)
    return () => watch.disconnect()
  }, [seen])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      <ul
        ref={list}
        aria-hidden={card}
        data-seen={seen}
        className="checks absolute left-1/2 top-1/2 aspect-[4/5] w-[max(100cqw,80cqh)] -translate-x-1/2 -translate-y-1/2"
      >
        {checks.map(({ name, at, tag }, i) => (
          <li key={name} style={{ "--nth": i } as React.CSSProperties}>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden
            >
              <line
                x1={at[0]}
                y1={at[1]}
                x2={tag[0]}
                y2={tag[1]}
                stroke="#e5d79a"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              className="absolute h-[1.1em] w-[1.1em] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.16em] border-dirt bg-cream"
              style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
            />
            <span
              className="absolute -translate-x-1/2 -translate-y-1/2 -skew-x-[10deg] whitespace-nowrap border-[max(1px,0.14em)] border-dirt bg-cream px-[0.6em] py-[0.25em] font-semibold leading-[1.3] text-dirt"
              style={{ left: `${tag[0]}%`, top: `${tag[1]}%` }}
            >
              <span className="inline-block skew-x-[10deg]">{name}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The same names in full size, for screens where the labels on the photo are small. */
export function InspectionList({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-6 gap-y-3 ${className}`}>
      {checks.map(({ name }) => (
        <li key={name} className="flex items-center gap-3">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-dirt bg-cream" />
          {name}
        </li>
      ))}
    </ul>
  )
}
