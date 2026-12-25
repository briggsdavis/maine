import gsap from "gsap"

/*
 * Moves the roof's layers once the first showing is over: apart and back together, built up to
 * one layer, or opened wider at one level. Each picture's `data-sheet` is the layer it belongs to.
 */

/* Percent of a picture's height: the gap between floating layers, how much wider the gap over the
   pointed at level gets, how far the house sinks to make room, and the sliver of thickness each
   layer keeps once pressed flat. */
export const GAP = 3.3
const EXTRA = 6
export const SINK = 7.5
export const THICK = 0.14

/** Seconds between layers as they arrive and as they leave. */
const ARRIVE = 0.13
const DEPART = 0.05

export type Pose = {
  /** Layers in place, counted from the deck up. */
  built: number
  /** Floating apart, or pressed into one roof. */
  open: boolean
  /** The level opened wider, if any. */
  level: number | null
}

/** Where a layer floats, as a percent of its height. */
const height = (step: number, pose: Pose) =>
  pose.open ? -GAP * step - (pose.level !== null && step > pose.level ? EXTRA : 0) : 0

/* Outlines in the pictures' own pixels, which are 920 by 860. */
const WIDE = 920
const TALL = 860
/** The house picture's top edge within the stage, which is 920 by 1020. */
const TOP = 0.127 * 1020
type Point = [number, number]
// prettier-ignore
const slope: Point[] = [[230, 78], [711, 169], [711, 179], [484, 566], [25, 388], [25, 378]]
// prettier-ignore
const outlines: { step: number; points: Point[] }[] = [
  { step: 8, points: [[230, 62], [711, 153], [733, 185], [691, 200], [211, 101]] },
  { step: 7, points: [[242, 71], [693, 157], [677, 201], [227, 110]] },
  { step: 5, points: [[425, 186], [462, 186], [487, 241], [444, 312], [386, 296], [425, 230]] },
  ...[6, 5, 4, 3, 2, 1].map((step) => ({ step, points: slope })),
]

const inside = ([x, y]: Point, points: Point[]) => {
  let hit = false
  points.forEach(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit
  })
  return hit
}

/** The layer seen at a place on the stage, topmost first. */
function levelAt(stage: HTMLElement, x: number, y: number, pose: Pose) {
  const box = stage.getBoundingClientRect()
  const scale = WIDE / box.width
  const px = (x - box.left) * scale
  const py = (y - box.top) * scale - TOP - (pose.open ? (SINK / 100) * TALL : 0)
  const found = outlines.find(({ step, points }) =>
    inside([px, py - ((height(step, pose) - THICK * step) / 100) * TALL], points),
  )
  return found?.step ?? null
}

export function roofStack({
  stage,
  house,
  layers,
  count,
}: {
  stage: HTMLElement
  house: HTMLElement
  layers: HTMLElement[]
  count: number
}) {
  let pose: Pose = { built: count, open: false, level: null }
  let run: gsap.core.Timeline | null = null

  const go = (next: Partial<Pose>) => {
    const to = { ...pose, level: null, ...next }
    if (to.built === pose.built && to.open === pose.open && to.level === pose.level) return
    // only a level changed: a lighter, quicker move than opening up
    const nudge = pose.open && to.open && to.built === pose.built
    pose = to
    run?.kill()
    const tl = gsap.timeline()
    run = tl

    const stepOf = (l: HTMLElement) => Number(l.dataset.sheet)
    const seen = (l: HTMLElement) => Number(gsap.getProperty(l, "opacity"))
    const steps = (list: HTMLElement[]) => [...new Set(list.map(stepOf))].sort((a, b) => a - b)
    const coming = steps(layers.filter((l) => stepOf(l) <= to.built && seen(l) < 0.5))
    const going = steps(layers.filter((l) => stepOf(l) > to.built && seen(l) > 0.01)).reverse()

    // the layers float while others are still arriving, even if the roof is about to close
    const float: Pose = coming.length ? { ...to, open: true } : to
    const settle = nudge ? 0.5 : 0.7
    for (const l of layers) {
      const step = stepOf(l)
      const y = height(step, float)
      if (step > to.built) {
        // off the top, last one on first
        const at = Math.max(0, going.indexOf(step)) * DEPART
        tl.to(l, { yPercent: -GAP * step - 9, duration: 0.5, ease: "power2.inOut" }, at)
        tl.to(l, { opacity: 0, duration: 0.38, ease: "power1.inOut" }, at + 0.06)
        continue
      }
      const order = coming.indexOf(step)
      if (order < 0) {
        tl.to(l, { yPercent: y, opacity: 1, duration: settle, ease: "power3.out" }, 0)
        continue
      }
      // up over the ones already there, the way the roof was first built
      const at = order * ARRIVE
      if (seen(l) < 0.05) gsap.set(l, { yPercent: y + 15 })
      tl.to(l, { yPercent: y, duration: 0.6, ease: "power3.out" }, at)
      tl.to(l, { opacity: 1, duration: 0.25, ease: "none" }, at)
    }
    tl.to(house, { yPercent: float.open ? SINK : 0, duration: settle, ease: "power3.out" }, 0)

    if (!to.open && coming.length) {
      const shut = coming.length * ARRIVE + 0.5
      tl.to([...layers, house], { yPercent: 0, duration: 0.7, ease: "power3.inOut" }, shut)
    }
  }

  return {
    go,
    pose: () => pose,
    levelAt: (x: number, y: number) => levelAt(stage, x, y, pose),
    stop: () => run?.kill(),
  }
}
