import { editing } from "./editing"
import gsap from "gsap"
import { useLayoutEffect, useRef } from "react"

/*
 * Simplified roofing drawings for section backgrounds: a roof plan, a gable section, a truss, an
 * eave detail, a front elevation and a shingle layout. Each is a list of strokes drawn in order as the drawing scrolls through the
 * screen, with its labels fading in last. They take the section's text colour, kept very faint.
 */

type Pt = readonly [number, number]
type Label = {
  x: number
  y: number
  t: string
  anchor?: "start" | "middle" | "end"
  rot?: number
  size?: number
}
export type Drawing = { w: number; h: number; strokes: string[]; labels: Label[] }

const f = (n: number) => Math.round(n * 10) / 10
const line = (...pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${f(p[0])} ${f(p[1])}`).join("")
const rect = (x: number, y: number, w: number, h: number) =>
  line([x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y])

/** A dashed line as separate short strokes, so it can still draw itself. */
function dashed(a: Pt, b: Pt, dash = 7, gap = 5) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const ux = (b[0] - a[0]) / len
  const uy = (b[1] - a[1]) / len
  let d = ""
  for (let s = 0; s < len; s += dash + gap) {
    const e = Math.min(len, s + dash)
    d += line([a[0] + ux * s, a[1] + uy * s], [a[0] + ux * e, a[1] + uy * e])
  }
  return d
}
const dashedPath = (pts: Pt[]) =>
  pts
    .slice(1)
    .map((p, i) => dashed(pts[i], p))
    .join("")

/** A dimension line with architectural slash ticks and extension lines back to the object. */
function dim(a: Pt, b: Pt, ext: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const ux = (b[0] - a[0]) / len
  const uy = (b[1] - a[1]) / len
  // extension lines run perpendicular, towards the drawing (`ext` px), and a little past the line
  const nx = -uy
  const ny = ux
  const tick = (p: Pt) =>
    line([p[0] - 4 * (ux - nx), p[1] - 4 * (uy - ny)], [p[0] + 4 * (ux - nx), p[1] + 4 * (uy - ny)])
  const extLine = (p: Pt) =>
    line([p[0] - nx * 4, p[1] - ny * 4], [p[0] + nx * ext, p[1] + ny * ext])
  return [line(a, b), tick(a) + tick(b), extLine(a) + extLine(b)]
}

/** Top-down roof plan: a hip roof with a front cross gable, valleys, a chimney and a north arrow. */
const roofPlan: Drawing = {
  w: 520,
  h: 420,
  strokes: [
    // eaves of the main hip and the front gable
    line([40, 250], [40, 70], [420, 70], [420, 250], [370, 250]),
    line([250, 250], [40, 250]),
    line([250, 250], [250, 350], [370, 350], [370, 250]),
    // ridge, hips and valleys
    line([130, 160], [330, 160]),
    line([40, 70], [130, 160]) + line([40, 250], [130, 160]),
    line([420, 70], [330, 160]) + line([420, 250], [330, 160]),
    line([310, 190], [310, 350]),
    line([250, 250], [310, 190]) + line([370, 250], [310, 190]),
    // walls below the eaves
    dashedPath([
      [52, 82],
      [408, 82],
      [408, 238],
      [358, 238],
      [358, 338],
      [262, 338],
      [262, 238],
      [52, 238],
      [52, 82],
    ]),
    // chimney
    rect(168, 96, 22, 22) + line([168, 96], [190, 118]) + line([190, 96], [168, 118]),
    // slope arrows on the front faces
    line([200, 215], [200, 240]) + line([195, 233], [200, 240], [205, 233]),
    line([340, 290], [340, 320]) + line([335, 313], [340, 320], [345, 313]),
    ...dim([40, 36], [420, 36], 28),
    ...dim([14, 70], [14, 250], 20),
    // north arrow
    "M490 330a22 22 0 1 0 -0.1 0",
    line([468, 382], [468, 318]) + line([462, 330], [468, 318], [474, 330]),
  ],
  labels: [
    { x: 230, y: 28, t: "38'-0\"", anchor: "middle" },
    { x: 8, y: 160, t: "18'-0\"", anchor: "middle", rot: -90 },
    { x: 215, y: 232, t: "6/12" },
    { x: 468, y: 306, t: "N", anchor: "middle" },
    { x: 40, y: 400, t: 'ROOF PLAN   1/8" = 1\'-0"', size: 11 },
  ],
}

/** Gable section: rafters at 6/12 over a ceiling joist, king post and struts, with a span dimension. */
const gableSection: Drawing = {
  w: 520,
  h: 380,
  strokes: [
    // rafters, top and underside, with fascia boards at the tails
    line([30, 275], [260, 160], [490, 275]),
    line([30, 287], [260, 172], [490, 287]),
    line([30, 275], [30, 287]) + line([490, 275], [490, 287]),
    // ceiling joist
    line([60, 260], [460, 260]) + line([60, 268], [460, 268]),
    // walls, cut below
    line([60, 268], [60, 330]) + line([72, 268], [72, 330]),
    line([448, 268], [448, 330]) + line([460, 268], [460, 330]),
    // king post and struts
    line([260, 172], [260, 260]),
    line([254, 258], [160, 222]) + line([266, 258], [360, 222]),
    // centre line through the ridge
    dashed([260, 118], [260, 345], 14, 4),
    // pitch triangle on the right slope
    line([380, 220], [440, 220], [440, 250]),
    ...dim([60, 352], [460, 352], 18),
  ],
  labels: [
    { x: 410, y: 214, t: "12", anchor: "middle" },
    { x: 446, y: 239, t: "6" },
    { x: 260, y: 344, t: "32'-0\"", anchor: "middle" },
    { x: 266, y: 128, t: "RIDGE" },
    { x: 30, y: 374, t: "SECTION A-A", size: 11 },
  ],
}

/** Fink truss with gusset plates and a callout at the heel. */
const truss: Drawing = {
  w: 580,
  h: 260,
  strokes: [
    line([20, 180], [290, 45], [560, 180]),
    line([20, 180], [560, 180]) +
      line([28, 188], [552, 188]) +
      line([20, 180], [28, 188]) +
      line([560, 180], [552, 188]),
    // tails past the heel
    line([20, 180], [2, 189]) + line([560, 180], [578, 189]),
    // webs
    line([200, 180], [155, 112.5]) + line([200, 180], [290, 45]),
    line([380, 180], [290, 45]) + line([380, 180], [425, 112.5]),
    // gusset plates at the joints
    rect(282, 44, 16, 12) + rect(192, 176, 16, 12) + rect(372, 176, 16, 12),
    rect(148, 108, 14, 10) + rect(418, 108, 14, 10),
    rect(22, 174, 18, 12) + rect(540, 174, 18, 12),
    // detail callout at the left heel
    "M66 180a36 36 0 1 0 -0.1 0",
    line([56, 152], [96, 118], [128, 118]),
    ...dim([20, 222], [560, 222], 30),
  ],
  labels: [
    { x: 132, y: 122, t: "DETAIL A" },
    { x: 290, y: 214, t: "26'-0\"", anchor: "middle" },
    { x: 20, y: 252, t: 'TRUSS T1   24" O.C.', size: 11 },
  ],
}

/** Eave detail: shingle courses on decking, rafter tail, fascia, drip edge, gutter and soffit. */
const eave: Drawing = (() => {
  const deck = (x: number) => 150 - (x - 60) * 0.5
  const shingles: string[] = []
  for (let k = 0; k < 7; k++) {
    const x0 = 56 + k * 40
    const x1 = Math.min(x0 + 44, 340)
    shingles.push(
      line([x0, deck(x0) - 6], [x1, deck(x1) - 6]) + line([x0, deck(x0) - 6], [x0, deck(x0) - 1]),
    )
  }
  return {
    w: 420,
    h: 330,
    strokes: [
      // decking and rafter
      line([60, 150], [340, 10]),
      line([60, 158], [340, 18]),
      line([60, 150], [60, 185]) + line([60, 185], [340, 45]),
      // fascia and drip edge
      rect(52, 146, 8, 50),
      line([58, 147], [48, 151], [48, 160]),
      ...shingles,
      // K-style gutter on its hanger
      line([52, 160], [52, 202], [24, 202]) + "M24 202Q16 202 16 192L16 178L10 172",
      line([52, 164], [14, 172]),
      // soffit, top plate and wall
      line([60, 196], [150, 196]),
      rect(150, 128, 24, 12),
      line([150, 140], [150, 300]) + line([174, 140], [174, 300]),
      dashed([150, 300], [174, 300], 4, 3),
      // pitch triangle above the roof
      line([240, 60], [240, 30], [300, 30]),
      ...dim([10, 238], [150, 238], 34),
    ],
    labels: [
      { x: 270, y: 24, t: "12", anchor: "middle" },
      { x: 232, y: 50, t: "6", anchor: "end" },
      { x: 80, y: 252, t: "1'-4\"", anchor: "middle" },
      { x: 190, y: 220, t: "SOFFIT VENT" },
      { x: 10, y: 322, t: 'EAVE DETAIL   1" = 1\'-0"', size: 11 },
    ],
  }
})()

/** Front elevation: a gable roof with a front dormer, chimney, porch door and windows. */
const elevation: Drawing = {
  w: 560,
  h: 370,
  strokes: [
    // roof, with its eave board
    line([30, 180], [84, 70], [476, 70], [530, 180], [30, 180]),
    line([30, 180], [30, 188], [530, 188], [530, 180]),
    // shingle courses either side of the dormer
    ...[92, 114, 136, 158].map((y) => {
      const inset = ((180 - y) / 110) * 54
      const half = Math.max(0, y - 88) * 0.8
      return line([30 + inset, y], [280 - half, y]) + line([280 + half, y], [530 - inset, y])
    }),
    // dormer
    line([206, 180], [280, 88], [354, 180]),
    line([218, 180], [280, 102], [342, 180]),
    rect(262, 134, 36, 40) + line([280, 134], [280, 174]) + line([262, 154], [298, 154]),
    // chimney
    rect(400, 36, 34, 34) + line([394, 36], [440, 36], [440, 29], [394, 29], [394, 36]),
    // walls and ground
    line([52, 188], [52, 306]) + line([508, 188], [508, 306]),
    line([14, 306], [546, 306]),
    // windows and door
    ...[92, 408].map(
      (x) =>
        rect(x, 216, 60, 54) + line([x + 30, 216], [x + 30, 270]) + line([x, 243], [x + 60, 243]),
    ),
    rect(260, 222, 40, 84),
    ...dim([52, 336], [508, 336], 22),
  ],
  labels: [
    { x: 280, y: 329, t: "40'-0\"", anchor: "middle" },
    { x: 446, y: 58, t: "FLASHING" },
    { x: 30, y: 362, t: 'FRONT ELEVATION   1/8" = 1\'-0"', size: 11 },
  ],
}

/** Shingle layout: staggered courses over a starter strip, with the exposure marked. */
const shingles: Drawing = (() => {
  const rows = 6
  const [x0, x1, top, step, tab] = [50, 430, 24, 38, 76]
  const strokes: string[] = []
  // laid from the bottom course up, each one stepped half a tab along
  for (let r = rows - 1; r >= 0; r--) {
    const y = top + r * step
    strokes.push(line([x0, y + step], [x1, y + step]))
    let cuts = ""
    for (let x = x0 + (r % 2 ? tab / 2 : tab); x < x1; x += tab)
      cuts += line([x - 2, y + step], [x - 2, y + 6]) + line([x + 2, y + step], [x + 2, y + 6])
    strokes.push(cuts)
  }
  const bottom = top + rows * step
  return {
    w: 480,
    h: 310,
    strokes: [
      ...strokes,
      line([x0, top], [x0, bottom]) + line([x1, top], [x1, bottom]) + line([x0, top], [x1, top]),
      // starter strip under the first course
      dashed([x0, bottom + 8], [x1, bottom + 8]),
      ...dim([24, bottom - step], [24, bottom], -20),
    ],
    labels: [
      { x: 14, y: bottom - step / 2, t: '5 5/8"', anchor: "middle", rot: -90 },
      { x: x1, y: bottom + 24, t: "STARTER STRIP", anchor: "end" },
      { x: x0, y: 300, t: "SHINGLE LAYOUT", size: 11 },
    ],
  }
})()

export const drawings = { roofPlan, gableSection, truss, eave, elevation, shingles }

/**
 * One drawing, positioned by `className` (absolute, inside a relative section). It draws itself
 * stroke by stroke while it crosses the screen, and is finished before it leaves. With `onLoad`, for
 * the first screen of a page, it draws itself as the page opens instead. Phones only show the ones
 * marked `phone`, whose `className` has to suit a narrow screen too.
 */
export function Plan({
  drawing,
  onLoad = false,
  phone = false,
  className = "",
}: {
  drawing: Drawing
  onLoad?: boolean
  phone?: boolean
  className?: string
}) {
  const svg = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const el = svg.current!
    const paths = Array.from(el.querySelectorAll<SVGPathElement>("path"))
    const labels = Array.from(el.querySelectorAll<SVGTextElement>("text"))
    const lens = paths.map((p) => p.getTotalLength() + 1)
    paths.forEach((p, i) => (p.style.strokeDasharray = `${lens[i]} ${lens[i]}`))
    // strokes start one after another across the first 80% of the scroll, overlapping
    const n = paths.length
    const dur = 0.22
    const render = (prog: number) => {
      for (let i = 0; i < n; i++) {
        const s = (0.8 - dur) * (i / Math.max(1, n - 1))
        const t = Math.min(1, Math.max(0, (prog - s) / dur))
        paths[i].style.strokeDashoffset = String((1 - t) * lens[i])
      }
      const o = Math.min(1, Math.max(0, (prog - 0.72) / 0.2))
      labels.forEach((l) => (l.style.opacity = String(o)))
    }
    if (editing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      render(1)
      return
    }
    render(0)
    const state = { p: 0 }
    const tween = gsap.to(state, {
      p: 1,
      onUpdate: () => render(state.p),
      ...(onLoad
        ? { duration: 2.6, delay: 0.3, ease: "sine.inOut" }
        : {
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", end: "center 40%", scrub: true },
          }),
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [drawing, onLoad])

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox={`0 0 ${drawing.w} ${drawing.h}`}
      className={`pointer-events-none absolute select-none opacity-[0.16] ${phone ? "" : "hidden md:block"} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawing.strokes.map((d, i) => (
        <path key={i} d={d} />
      ))}
      {drawing.labels.map((l, i) => (
        <text
          key={i}
          x={l.x}
          y={l.y}
          textAnchor={l.anchor ?? "start"}
          transform={l.rot ? `rotate(${l.rot} ${l.x} ${l.y})` : undefined}
          fill="currentColor"
          stroke="none"
          fontSize={l.size ?? 10}
          letterSpacing={1.2}
          className="font-sans"
        >
          {l.t}
        </text>
      ))}
    </svg>
  )
}

/* Down a long page: one drawing about every screenful, from side to side. They are placed from the
   top, so they stay put when a list on the page folds open. */
const down: { drawing: Drawing; className: string }[] = [
  {
    drawing: drawings.roofPlan,
    className: "-right-[16vw] top-[6rem] w-[72vw] md:right-[5vw] md:top-[5rem] md:w-[27vw]",
  },
  {
    drawing: drawings.truss,
    className: "-left-[22vw] top-[46rem] w-[96vw] md:-left-[3vw] md:top-[40rem] md:w-[38vw]",
  },
  {
    drawing: drawings.elevation,
    className: "-right-[18vw] top-[88rem] w-[84vw] md:right-[2vw] md:top-[72rem] md:w-[32vw]",
  },
  {
    drawing: drawings.gableSection,
    className: "-left-[14vw] top-[134rem] w-[76vw] md:left-[4vw] md:top-[108rem] md:w-[28vw]",
  },
  {
    drawing: drawings.shingles,
    className: "-right-[20vw] top-[180rem] w-[84vw] md:right-[6vw] md:top-[144rem] md:w-[30vw]",
  },
  {
    drawing: drawings.eave,
    className: "-left-[12vw] top-[226rem] w-[74vw] md:left-[2vw] md:top-[182rem] md:w-[28vw]",
  },
  {
    drawing: drawings.roofPlan,
    className: "-right-[16vw] top-[272rem] w-[72vw] md:right-[3vw] md:top-[220rem] md:w-[28vw]",
  },
  {
    drawing: drawings.truss,
    className: "-left-[22vw] top-[318rem] w-[96vw] md:-left-[2vw] md:top-[258rem] md:w-[38vw]",
  },
]

/** The drawings behind a whole page. Goes first inside its `.grain` root, which clips the rest. */
export function PagePlans() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {down.map((d, i) => (
        <Plan key={i} phone onLoad={i === 0} drawing={d.drawing} className={d.className} />
      ))}
    </div>
  )
}
