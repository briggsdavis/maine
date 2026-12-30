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

/**
 * A dot on each part that gets checked, laid over the photo with the same crop: it covers its box,
 * centered. They come in one after another once they are on screen. On a service card they are
 * plain dots; on the page itself wide screens have a label beside each, and elsewhere the dots are
 * numbered, and InspectionList names them.
 */
export function InspectionDots({ card = false }: { card?: boolean }) {
  const list = useRef<HTMLUListElement>(null)
  const [seen, setSeen] = useState(!!snapshot || editing)
  useEffect(() => {
    if (seen) return
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), {
      threshold: 0.4,
    })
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
            {!card && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 hidden h-full w-full xl:block"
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
            )}
            <span
              className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-dirt bg-cream text-[11px] font-semibold text-dirt ${
                card ? "h-4 w-4 shadow-[0_2px_6px_rgba(0,0,0,0.5)]" : "h-6 w-6 xl:h-3.5 xl:w-3.5"
              }`}
              style={{ left: `${at[0]}%`, top: `${at[1]}%` }}
            >
              {!card && (
                <span aria-hidden className="xl:hidden">
                  {i + 1}
                </span>
              )}
            </span>
            {!card && (
              <span
                className="absolute hidden -translate-x-1/2 -translate-y-1/2 -skew-x-[10deg] whitespace-nowrap border-2 border-dirt bg-cream px-2.5 py-1 text-xs font-semibold text-dirt xl:block"
                style={{ left: `${tag[0]}%`, top: `${tag[1]}%` }}
              >
                <span className="inline-block skew-x-[10deg]">{name}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The names of the numbered dots, for screens too small for labels on the photo. */
export function InspectionList({ className = "" }: { className?: string }) {
  return (
    <ol className={`grid grid-cols-2 gap-x-6 gap-y-3 ${className}`}>
      {checks.map(({ name }, i) => (
        <li key={name} className="flex items-center gap-3">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-dirt bg-cream text-[11px] font-semibold text-dirt">
            {i + 1}
          </span>
          {name}
        </li>
      ))}
    </ol>
  )
}
