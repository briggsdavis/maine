import { useEffect, useRef, useState } from "react"
import { editing } from "./editing"
import { snapshot } from "./snapshot"

/*
 * The house beside the contact form. Its pictures are all the same size and line up, so each stage
 * lies over the last and only adds what changed.
 */
const walls = ["siding-side", "siding-front"]
const repair = [["worn"], ["felt"], ["shingles", "caps"], walls, ["gutters"]]
const stages = {
  inspection: repair,
  emergency: [
    ["storm"],
    ["tarp"],
    // the whole old house comes back under the new roof, to cover the damage and the tarp
    ["worn", "felt", "shingles", "caps"],
    walls,
    ["gutters"],
  ],
  general: repair,
}
type Kind = keyof typeof stages

/** How long each stage stands before the next fades in, and how long that takes (see .house-fade). */
const HOLD = 1000
const FADE = 800

const srcOf = (file: string) => `/images/form-house/${file}.webp`

/** The house of one topic, with every stage up to `at` showing. */
function Stages({ kind, at, className = "" }: { kind: Kind; at: number; className?: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      {stages[kind].map((files, i) => (
        <div key={i} data-on={i <= at} className={`absolute inset-0 ${i ? "house-fade" : ""}`}>
          {files.map((file) => (
            <img
              key={file}
              src={srcOf(file)}
              alt=""
              width={800}
              height={1000}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[58%_52%]"
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * A worn house, or one hit by a storm, that gets repaired by itself: once it is on screen its
 * stages fade in one after another, then it rests on the finished house. A new topic starts over.
 */
export function FormHouse({ kind, className = "" }: { kind: Kind; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState<{ kind: Kind; at: number }>({ kind, at: 0 })
  // the house of the topic before, which the new one fades in over
  const [last, setLast] = useState<{ kind: Kind; at: number } | null>(null)
  if (now.kind !== kind) {
    setLast(now)
    setNow({ kind, at: 0 })
  }

  useEffect(() => {
    if (snapshot || editing) return
    const end = stages[kind].length - 1
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setNow({ kind, at: end })
    let timer = 0
    let here = true
    const next = (at: number) => {
      timer = window.setTimeout(() => {
        setNow({ kind, at })
        if (at < end) next(at + 1)
      }, FADE + HOLD)
    }
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        watch.disconnect()
        // every picture is ready first, so no stage is skipped on a slow connection
        void Promise.allSettled(
          stages[kind].flat().map((file) => {
            const img = new Image()
            img.src = srcOf(file)
            return img.decode()
          }),
        ).then(() => here && next(1))
      },
      { threshold: 0.4 },
    )
    watch.observe(box.current!)
    return () => {
      here = false
      watch.disconnect()
      window.clearTimeout(timer)
    }
  }, [kind])

  return (
    <div
      ref={box}
      role="img"
      aria-label={
        kind === "emergency"
          ? "A storm damaged house that is covered, then repaired"
          : "A worn house that gets a new roof, siding and gutters"
      }
      className={`relative overflow-hidden bg-[#4b5a34] ${className}`}
    >
      {last && <Stages key={`last-${last.kind}`} {...last} />}
      <Stages key={kind} {...now} className={last ? "animate-[roof-in_0.8s_ease]" : ""} />
    </div>
  )
}
