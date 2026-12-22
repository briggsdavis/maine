/*
 * The footer drawing: roofers at work on a standalone Pittsburgh house, built as pencil strokes
 * so it can draw itself. Everything is generated from a fixed seed, so it is the same drawing on
 * every load. Cream fills hide whatever sits behind a shape, as paper would in a real sketch.
 *
 * Each stroke belongs to a group; groups draw in their own window of the scroll (see `groups`).
 */

type Pt = readonly [number, number]
export type Item = { d: string; fill?: boolean; w?: number; o?: number; g: number }

/* The drawing is cropped to the band with something in it: just above the chimney to the grass. */
export const VIEW = { x: 0, y: 80, w: 1600, h: 448 }

/** Draw windows, as fractions of the footer's scroll: outline first, shading last. */
export const groups: Record<number, readonly [number, number]> = {
  0: [0.0, 0.24], // house outline
  1: [0.12, 0.5], // architecture and roof courses
  2: [0.3, 0.64], // workers, ladder, props
  3: [0.16, 0.66], // trees
  4: [0.28, 0.72], // hills, distant houses, sky
  5: [0.46, 0.98], // hatching, grass, leaf texture
}

const HOUSE = 0
const DETAIL = 1
const PEOPLE = 2
const TREES = 3
const FAR = 4
const TEXTURE = 5

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => Math.round(n * 10) / 10
const fp = (p: Pt) => `${f(p[0])} ${f(p[1])}`
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

export function buildScene(): Item[] {
  const r = rng(1990)
  const jit = (a: number) => (r() - 0.5) * 2 * a
  const items: Item[] = []
  const stroke = (d: string, g: number, w = 1.3, o = 1) => d && items.push({ d, g, w, o })
  const fill = (d: string) => items.push({ d, g: -1, fill: true })

  /* ---------- pencil primitives ---------- */

  /** A hand-drawn line: slightly bowed, running a little past its ends. */
  const seg = (a: Pt, b: Pt, wob = 1, over = 2.5) => {
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    const o1 = r() * over
    const o2 = r() * over
    const A: Pt = [a[0] - ux * o1, a[1] - uy * o1]
    const B: Pt = [b[0] + ux * o2, b[1] + uy * o2]
    const bow = jit(wob) * Math.min(1, len / 60)
    const M: Pt = [(A[0] + B[0]) / 2 - uy * bow, (A[1] + B[1]) / 2 + ux * bow]
    return `M${fp(A)}Q${fp(M)} ${fp(B)}`
  }
  /** Separate strokes for each side, so corners cross like a sketch. */
  const poly = (pts: Pt[], closed = true, wob = 1, over = 2.5) => {
    let d = ""
    const n = closed ? pts.length : pts.length - 1
    for (let i = 0; i < n; i++) d += seg(pts[i], pts[(i + 1) % pts.length], wob, over)
    return d
  }
  /** One continuous stroke through the points (limbs, branches). */
  const line = (pts: Pt[]) => smooth(pts, false)
  const smooth = (pts: Pt[], closed: boolean) => {
    const n = pts.length
    const get = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
    let d = `M${fp(pts[0])}`
    const segs = closed ? n : n - 1
    for (let i = 0; i < segs; i++) {
      const p0 = get(i - 1)
      const p1 = get(i)
      const p2 = get(i + 1)
      const p3 = get(i + 2)
      const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
      const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
      d += `C${fp(c1)} ${fp(c2)} ${fp(p2)}`
    }
    return closed ? d + "Z" : d
  }
  const closedPath = (pts: Pt[]) => `M${pts.map(fp).join("L")}Z`

  /**
   * Parallel shading across a polygon. `zig` joins the lines end to end into one back-and-forth
   * scribble, like charcoal shading.
   */
  const hatch = (
    pts: Pt[],
    deg: number,
    gap: number,
    opts: { zig?: boolean; shrink?: number; wob?: number } = {},
  ) => {
    const { zig = false, shrink = 0.12, wob = 0.6 } = opts
    const a = (deg * Math.PI) / 180
    const dir: Pt = [Math.cos(a), Math.sin(a)]
    const nrm: Pt = [-Math.sin(a), Math.cos(a)]
    const dot = (p: Pt, v: Pt) => p[0] * v[0] + p[1] * v[1]
    const ns = pts.map((p) => dot(p, nrm))
    const lo = Math.min(...ns)
    const hi = Math.max(...ns)
    let d = ""
    let flip = false
    let prev: Pt | null = null
    for (let t = lo + gap * (0.3 + r() * 0.5); t < hi; t += gap * (0.8 + r() * 0.4)) {
      const hits: number[] = []
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]
        const q = pts[(i + 1) % pts.length]
        const dp = dot(p, nrm) - t
        const dq = dot(q, nrm) - t
        if (dp === dq || (dp > 0 && dq > 0) || (dp < 0 && dq < 0)) continue
        const k = dp / (dp - dq)
        hits.push(dot(lerp(p, q, k), dir))
      }
      hits.sort((x, y) => x - y)
      for (let h = 0; h + 1 < hits.length; h += 2) {
        let s0 = hits[h]
        let s1 = hits[h + 1]
        const span = s1 - s0
        s0 += span * r() * shrink
        s1 -= span * r() * shrink
        const at = (s: number): Pt => [nrm[0] * t + dir[0] * s, nrm[1] * t + dir[1] * s]
        let A = at(s0)
        let B = at(s1)
        if (zig && hits.length === 2) {
          if (flip) [A, B] = [B, A]
          flip = !flip
          d += prev ? `L${fp(A)}L${fp(B)}` : `M${fp(A)}L${fp(B)}`
          prev = B
        } else {
          d += seg(A, B, wob, 0)
        }
      }
    }
    return d
  }

  /** Horizontal lines across a box, skipping the holes (windows, doors). */
  const boards = (
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    gap: number,
    holes: [number, number, number, number][],
  ) => {
    let d = ""
    for (let y = y0 + gap; y < y1; y += gap) {
      let runs: [number, number][] = [[x0, x1]]
      for (const [hx0, hy0, hx1, hy1] of holes) {
        if (y < hy0 - 1 || y > hy1 + 1) continue
        runs = runs.flatMap(([a, b]) => {
          const out: [number, number][] = []
          if (hx0 > a) out.push([a, Math.min(b, hx0 - 2)])
          if (hx1 < b) out.push([Math.max(a, hx1 + 2), b])
          return out.filter(([p, q]) => q - p > 4)
        })
      }
      for (const [a, b] of runs) {
        // boards fade out in places, as a quick sketch leaves gaps
        if (r() < 0.18) continue
        const a2 = a + r() * 6
        const b2 = b - r() * 6
        if (b2 - a2 > 6) d += seg([a2, y + jit(0.4)], [b2, y + jit(0.4)], 0.4, 0)
      }
    }
    return d
  }

  /** Short slanted strokes scattered inside an ellipse, denser on the shaded lower left. */
  const leafTicks = (cx: number, cy: number, rx: number, ry: number, count: number, len = 10) => {
    const chunks: string[] = []
    let d = ""
    let made = 0
    let guard = 0
    while (made < count && guard++ < count * 8) {
      const x = (r() * 2 - 1) * rx
      const y = (r() * 2 - 1) * ry
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 0.92) continue
      const shade = 0.3 + (0.35 * (y / ry + 1)) / 2 + 0.35 * (1 - (x / rx + 1) / 2)
      if (r() > shade) continue
      const l = len * (0.6 + r() * 0.8)
      const a = ((-70 + jit(14)) * Math.PI) / 180
      const p: Pt = [cx + x, cy + y]
      d += `M${fp(p)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`
      made++
      if (made % 45 === 0) {
        chunks.push(d)
        d = ""
      }
    }
    if (d) chunks.push(d)
    return chunks
  }

  /** A bumpy outline for a tree crown, its cream fill and its leaf texture. */
  const canopy = (cx: number, cy: number, rx: number, ry: number, ticks: number, o = 1) => {
    const pts: Pt[] = []
    const n = 30
    const ph = r() * 6
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const k = 1 + 0.09 * Math.sin(a * 6 + ph) + jit(0.05)
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
    }
    fill(smooth(pts, true))
    // the outline is broken into a few arcs, never quite closing
    for (let s = 0; s < n; s += 8) {
      const arc = pts.slice(s, Math.min(n, s + 7 + Math.floor(r() * 2)))
      if (arc.length > 2) stroke(line(arc), TREES, 1.1, o)
    }
    for (const c of leafTicks(cx, cy, rx, ry, ticks)) stroke(c, TEXTURE, 0.9, o * 0.85)
  }

  /** A spruce: trunk, then shaggy drooping boughs, each side on its own rhythm, needles hanging under. */
  const conifer = (x: number, top: number, base: number, maxW: number, o = 1) => {
    const width = (y: number) => 5 + ((y - top) / (base - top)) * maxW
    const right: Pt[] = []
    const left: Pt[] = []
    for (let y = top; y < base; y += 14) {
      right.push([x + width(y) + 6, y + width(y) * 0.3])
      left.unshift([x - width(y) - 6, y + width(y) * 0.3])
    }
    fill(closedPath([[x, top - 6], ...right, [x, base], ...left]))
    stroke(seg([x, top - 8], [x + jit(1.5), base], 0.8, 0), TREES, 1.2, o)
    for (const side of [-1, 1]) {
      let boughs = ""
      let needles = ""
      for (let y = top + 6 + r() * 8; y < base - 10; y += 8 + r() * 11) {
        const w = width(y) * (0.55 + r() * 0.6)
        const droop = w * (0.22 + r() * 0.2)
        const tip: Pt = [x + side * w, y + droop]
        const mid: Pt = [x + side * w * 0.5, y + droop * 0.15 + jit(2)]
        const up: Pt = [tip[0] + side * (2 + r() * 3), tip[1] - 2 - r() * 3]
        boughs += `M${fp([x, y])}Q${fp(mid)} ${fp(tip)}L${fp(up)}`
        const n = Math.max(2, Math.floor(w / 5))
        for (let i = 1; i <= n; i++) {
          const k = i / (n + 0.4)
          // follow the bough's curve, then hang needles down and outward
          const a = lerp([x, y], mid, k)
          const b = lerp(mid, tip, k)
          const p = lerp(a, b, k)
          const l = 4 + r() * 9 * (0.5 + k)
          needles += `M${fp([p[0] + jit(1.5), p[1] + 1])}l${f(side * (1 + r() * 3))} ${f(l)}`
          if (r() < 0.35)
            needles += `M${fp([p[0], p[1]])}l${f(side * (2 + r() * 2))} ${f(-2 - r() * 3)}`
        }
      }
      stroke(boughs, TREES, 1, o)
      stroke(needles, TEXTURE, 0.8, o * 0.9)
    }
  }

  /* ---------- background: sky, far hills and hillside houses ---------- */

  stroke(seg([150, 100], [330, 94], 2, 0) + seg([180, 110], [300, 107], 1.5, 0), FAR, 0.8, 0.3)
  stroke(seg([1250, 96], [1460, 90], 2, 0) + seg([1290, 106], [1420, 104], 1.5, 0), FAR, 0.8, 0.3)
  const bird = (x: number, y: number, s: number) =>
    `M${fp([x - 6 * s, y - 2 * s])}Q${fp([x - 3 * s, y - 4 * s])} ${fp([x, y])}Q${fp([x + 3 * s, y - 4 * s])} ${fp([x + 7 * s, y - 3 * s])}`
  stroke(bird(420, 122, 1) + bird(446, 110, 0.8) + bird(1268, 128, 0.9), FAR, 1, 0.7)

  const farHill: Pt[] = [
    [0, 330],
    [180, 300],
    [380, 318],
    [620, 292],
    [900, 304],
    [1180, 282],
    [1420, 300],
    [1600, 286],
  ]
  const nearHill: Pt[] = [
    [0, 384],
    [140, 352],
    [330, 374],
    [560, 360],
    [820, 372],
    [1080, 352],
    [1340, 368],
    [1600, 346],
  ]
  stroke(line(farHill), FAR, 1, 0.35)
  stroke(line(nearHill), FAR, 1.1, 0.5)
  // Pittsburgh houses stacked up the far hillsides
  const hillHouse = (x: number, y: number, w: number) => {
    const h = w * (1.1 + r() * 0.4)
    return poly(
      [
        [x, y],
        [x, y - h],
        [x + w / 2, y - h - w * 0.55],
        [x + w, y - h],
        [x + w, y],
      ],
      false,
      0.3,
      1,
    )
  }
  let hh = ""
  for (const [x, y, w] of [
    [30, 368, 16],
    [58, 358, 14],
    [84, 352, 18],
    [116, 350, 13],
    [36, 338, 11],
    [70, 330, 12],
    [102, 326, 10],
    [1452, 360, 15],
    [1486, 354, 18],
    [1520, 350, 13],
    [1548, 348, 16],
    [1470, 334, 11],
    [1508, 330, 12],
  ] as const)
    hh += hillHouse(x, y, w)
  stroke(hh, FAR, 0.8, 0.45)
  stroke(
    hatch(
      [
        [0, 384],
        [140, 352],
        [330, 374],
        [330, 400],
        [0, 400],
      ],
      80,
      7,
      { wob: 0.3 },
    ),
    TEXTURE,
    0.6,
    0.25,
  )
  stroke(
    hatch(
      [
        [1340, 368],
        [1600, 346],
        [1600, 400],
        [1340, 400],
      ],
      80,
      7,
      { wob: 0.3 },
    ),
    TEXTURE,
    0.6,
    0.25,
  )

  /* ---------- trees, back to front ---------- */

  conifer(1004, 150, 470, 70)
  canopy(612, 200, 118, 86, 140)
  conifer(296, 150, 470, 46, 0.85)
  conifer(1206, 112, 470, 62)
  canopy(196, 352, 86, 74, 90, 0.9)
  canopy(1522, 362, 82, 66, 80, 0.9)
  canopy(1362, 290, 116, 106, 190)
  stroke(
    line([
      [1356, 470],
      [1360, 420],
      [1356, 380],
      [1362, 330],
    ]) +
      line([
        [1360, 400],
        [1330, 366],
      ]) +
      line([
        [1359, 376],
        [1392, 340],
      ]),
    TREES,
    1.6,
  )
  canopy(408, 278, 126, 112, 210)
  stroke(
    line([
      [402, 470],
      [406, 420],
      [401, 380],
      [408, 328],
    ]) +
      line([
        [405, 398],
        [374, 360],
      ]) +
      line([
        [404, 372],
        [440, 336],
      ]),
    TREES,
    1.6,
  )
  stroke(
    line([
      [194, 470],
      [197, 430],
      [195, 400],
    ]) +
      line([
        [1520, 470],
        [1522, 420],
      ]),
    TREES,
    1.3,
  )

  /* ---------- the house ---------- */

  // roof plane: u runs back (0) to front (1) along the eave, v runs eave (0) to ridge (1)
  const Eb: Pt = [586, 268]
  const Ef: Pt = [812, 252]
  const Rb: Pt = [708, 142]
  const Rf: Pt = [930, 126]
  const P = (u: number, v: number): Pt => lerp(lerp(Eb, Ef, u), lerp(Rb, Rf, u), v)

  // side wall (in perspective) and front gable wall (square on)
  const side: [Pt, Pt, Pt, Pt] = [
    [600, 262],
    [820, 250],
    [820, 470],
    [600, 466],
  ]
  const W = (s: number, t: number): Pt =>
    lerp(lerp(side[0], side[1], s), lerp(side[3], side[2], s), t)

  fill(
    closedPath([
      Eb,
      Rb,
      Rf,
      [1054, 260],
      [1040, 262],
      [1040, 344],
      [1058, 344],
      [1058, 470],
      [600, 468],
      [600, 270],
    ]),
  )

  // walls
  stroke(poly([side[0], side[1], side[2], side[3]]), HOUSE, 1.8)
  stroke(
    poly(
      [
        [820, 250],
        [1040, 250],
        [1040, 470],
        [820, 470],
      ],
      false,
    ),
    HOUSE,
    1.8,
  )
  // roof
  stroke(seg(Eb, Ef, 1, 4) + seg(Ef, Rf, 1, 4) + seg(Rf, Rb, 1, 4) + seg(Rb, Eb, 1, 4), HOUSE, 1.9)
  stroke(
    seg(Rf, [1054, 260], 1, 4) +
      seg([930, 136], [1040, 254], 0.6, 2) +
      seg([930, 136], [822, 252], 0.6, 2),
    HOUSE,
    1.5,
  )
  // gutter and downspout
  stroke(
    seg([588, 274], [814, 258], 0.5, 1) +
      seg([588, 279], [814, 263], 0.5, 0) +
      seg([816, 262], [816, 468], 0.6, 0),
    DETAIL,
    1,
  )

  // front: tall second floor windows with lintels and sills, arched attic window
  const win = (x0: number, y0: number, x1: number, y1: number) =>
    poly([
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]) +
    seg([x0 - 5, y0 - 5], [x1 + 5, y0 - 5], 0.4, 1) +
    seg([x0 - 4, y1 + 3], [x1 + 4, y1 + 3], 0.4, 1) +
    seg([x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2], 0.3, 0) +
    seg([(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1], 0.3, 0)
  stroke(win(850, 272, 886, 334) + win(974, 272, 1010, 334), DETAIL, 1.2)
  stroke(
    `M912 222L912 192Q930 168 948 192L948 222Z` +
      seg([906, 226], [954, 226], 0.3, 1) +
      seg([930, 178], [930, 222], 0.3, 0),
    DETAIL,
    1.2,
  )
  // porch: hipped roof, posts, rail and balusters, steps
  stroke(
    seg([804, 364], [1058, 364], 0.6, 3) +
      seg([822, 344], [1040, 344], 0.6, 2) +
      seg([822, 344], [804, 364], 0.3, 1) +
      seg([1040, 344], [1058, 364], 0.3, 1),
    DETAIL,
    1.5,
  )
  let posts = ""
  for (const x of [812, 880, 966, 1050])
    posts += seg([x, 364], [x + jit(0.6), 448], 0.3, 0) + seg([x + 5, 364], [x + 5, 448], 0.3, 0)
  stroke(posts, DETAIL, 1.1)
  let rail = seg([817, 414], [880, 414], 0.4, 0) + seg([971, 414], [1050, 414], 0.4, 0)
  for (let x = 823; x < 880; x += 7) rail += seg([x, 414], [x, 446], 0, 0)
  for (let x = 977; x < 1050; x += 7) rail += seg([x, 414], [x, 446], 0, 0)
  stroke(rail, DETAIL, 0.8, 0.85)
  stroke(
    seg([802, 448], [1060, 448], 0.5, 2) +
      seg([802, 458], [1060, 458], 0.5, 1) +
      poly(
        [
          [892, 458],
          [952, 458],
          [958, 470],
          [886, 470],
        ],
        true,
        0.3,
        1,
      ) +
      seg([889, 464], [955, 464], 0.2, 0),
    DETAIL,
    1.1,
  )
  // door and front window under the porch
  stroke(
    poly([
      [904, 378],
      [940, 378],
      [940, 446],
      [904, 446],
    ]) +
      poly([
        [911, 384],
        [933, 384],
        [933, 406],
        [911, 406],
      ]),
    DETAIL,
    1.1,
  )
  stroke(win(830, 380, 868, 428) + win(990, 380, 1030, 428), DETAIL, 1.1)
  // clapboards on the front
  stroke(
    boards(822, 1038, 252, 344, 8, [
      [850, 267, 886, 337],
      [974, 267, 1010, 337],
    ]),
    TEXTURE,
    0.6,
    0.45,
  )
  stroke(boards(870, 990, 200, 250, 8, [[906, 168, 954, 226]]), TEXTURE, 0.6, 0.4)
  // corner boards
  stroke(
    seg([826, 252], [826, 468], 0.3, 0) + seg([1034, 252], [1034, 344], 0.3, 0),
    DETAIL,
    0.8,
    0.8,
  )

  // side wall windows (in perspective) and its shade
  const sideWins: [number, number, number, number][] = [
    [0.16, 0.12, 0.31, 0.38],
    [0.55, 0.12, 0.7, 0.38],
    [0.16, 0.56, 0.31, 0.82],
    [0.55, 0.56, 0.7, 0.82],
  ]
  let sw = ""
  for (const [s0, t0, s1, t1] of sideWins) {
    const q = [W(s0, t0), W(s1, t0), W(s1, t1), W(s0, t1)]
    sw +=
      poly(q) +
      seg(W(s0 - 0.02, t0 - 0.025), W(s1 + 0.02, t0 - 0.025), 0.3, 0) +
      seg(W(s0 - 0.02, t1 + 0.02), W(s1 + 0.02, t1 + 0.02), 0.3, 0)
    sw += seg(W(s0, (t0 + t1) / 2), W(s1, (t0 + t1) / 2), 0.2, 0)
  }
  stroke(sw, DETAIL, 1.1)
  stroke(hatch([side[0], side[1], side[2], side[3]], 72, 4.6, { zig: true }), TEXTURE, 0.7, 0.55)
  for (const [s0, t0, s1, t1] of sideWins)
    stroke(hatch([W(s0, t0), W(s1, t0), W(s1, t1), W(s0, t1)], -18, 3), TEXTURE, 0.7, 0.7)
  // shadow under the eave and under the porch roof
  stroke(
    hatch(
      [
        [600, 264],
        [820, 252],
        [820, 262],
        [600, 276],
      ],
      80,
      2.4,
    ),
    TEXTURE,
    0.7,
    0.8,
  )
  stroke(
    hatch(
      [
        [808, 364],
        [1054, 364],
        [1054, 376],
        [808, 376],
      ],
      75,
      3,
    ),
    TEXTURE,
    0.7,
    0.7,
  )
  // foundation
  stroke(seg([600, 452], [820, 456], 0.4, 1) + seg([820, 458], [1040, 458], 0.4, 1), DETAIL, 0.9)

  // roof: shingles on the front two thirds, bare decking where the crew is working
  let courses = ""
  let tabs = ""
  let deck = ""
  for (let k = 1; k <= 13; k++) {
    const v = k / 14
    const edge = 0.36 + jit(0.04)
    courses += seg(P(edge, v), P(1, v), 0.4, 0)
    const off = k % 2 ? 0 : 0.02
    for (let u = edge + off + 0.02; u < 0.99; u += 0.04)
      tabs += seg(P(u, v), P(u, v - 1 / 14), 0, 0)
    deck += seg(P(edge, v), P(edge, v - 1 / 14), 0, 0)
  }
  stroke(courses, DETAIL, 0.9, 0.85)
  stroke(tabs, TEXTURE, 0.6, 0.55)
  stroke(deck, DETAIL, 0.9)
  stroke(
    seg(P(0, 1 / 3), P(0.36, 1 / 3), 0.3, 0) +
      seg(P(0, 2 / 3), P(0.36, 2 / 3), 0.3, 0) +
      seg(P(0.13, 0), P(0.13, 1), 0.3, 0) +
      seg(P(0.26, 0), P(0.26, 1), 0.3, 0),
    DETAIL,
    0.7,
    0.6,
  )
  // underlayment roll laid out partway up the decking
  stroke(
    seg(P(0.02, 0.08), P(0.34, 0.08), 0.3, 0) + seg(P(0.02, 0.22), P(0.34, 0.22), 0.3, 0),
    DETAIL,
    0.8,
    0.7,
  )
  // roof jack plank the crew stands on
  stroke(
    seg(P(0.42, 0.25), P(0.95, 0.25), 0.4, 0) + seg(P(0.42, 0.28), P(0.95, 0.28), 0.4, 0),
    DETAIL,
    1,
  )

  // chimney, with brick courses
  const chimney: Pt[] = [
    [676, 180],
    [698, 178],
    [714, 162],
    [714, 104],
    [698, 108],
    [676, 108],
  ]
  fill(closedPath(chimney))
  stroke(
    poly(
      [
        [676, 108],
        [676, 181],
      ],
      false,
    ) +
      poly(
        [
          [698, 108],
          [698, 179],
        ],
        false,
      ) +
      poly(
        [
          [714, 104],
          [714, 163],
        ],
        false,
      ) +
      seg([676, 181], [698, 179], 0.3, 1) +
      seg([698, 179], [714, 162], 0.3, 1),
    DETAIL,
    1.3,
  )
  stroke(
    poly(
      [
        [672, 108],
        [700, 108],
        [718, 102],
        [690, 102],
      ],
      true,
      0.3,
      1,
    ),
    DETAIL,
    1.2,
  )
  let bricks = ""
  for (let y = 116; y < 176; y += 7) bricks += seg([677, y], [697, y - 0.4], 0, 0)
  stroke(bricks, TEXTURE, 0.6, 0.6)
  stroke(
    hatch(
      [
        [698, 108],
        [714, 104],
        [714, 162],
        [698, 178],
      ],
      70,
      2.6,
    ),
    TEXTURE,
    0.7,
    0.75,
  )

  // shingle bundles on the roof
  const bundle = (p: Pt) => {
    const [x, y] = p
    const pts: Pt[] = [
      [x - 9, y],
      [x + 9, y - 1],
      [x + 14, y - 7],
      [x - 4, y - 6],
    ]
    fill(closedPath([...pts, [x - 4, y - 10], [x + 14, y - 11]]))
    return (
      poly(pts, true, 0.2, 1) +
      seg([x - 9, y], [x - 9, y - 4], 0, 0) +
      seg([x + 9, y - 1], [x + 9, y - 5], 0, 0) +
      seg([x - 9, y - 4], [x + 9, y - 5], 0, 0)
    )
  }
  stroke(bundle(P(0.62, 0.58)) + bundle(P(0.7, 0.66)), PEOPLE, 1)

  /* ---------- the crew ---------- */

  type Pose = { head: Pt; torso: Pt[]; limbs: Pt[][]; extra?: Pt[][]; box?: Pt[] }
  const poses: Record<string, Pose> = {
    carry: {
      head: [5, -40],
      torso: [
        [3, -35],
        [0, -20],
      ],
      limbs: [
        [
          [0, -20],
          [6, -12],
          [9, -5],
        ],
        [
          [0, -20],
          [-3, -10],
          [-6, 1],
        ],
        [
          [3, -33],
          [9, -32],
          [7, -40],
        ],
        [
          [2, -33],
          [-2, -26],
          [-3, -19],
        ],
      ],
      box: [
        [-9, -37],
        [8, -40],
        [9, -46],
        [-8, -43],
      ],
    },
    hammer: {
      head: [9, -31],
      torso: [
        [6, -27],
        [0, -12],
      ],
      limbs: [
        [
          [0, -12],
          [8, -12],
          [9, -1],
        ],
        [
          [0, -12],
          [-4, -1],
          [-12, 0],
        ],
        [
          [6, -25],
          [1, -33],
          [5, -40],
        ],
        [
          [6, -25],
          [11, -18],
          [14, -9],
        ],
      ],
      extra: [
        [
          [5, -40],
          [1, -48],
        ],
        [
          [-2, -47],
          [4, -50],
        ],
      ],
    },
    wave: {
      head: [0, -40],
      torso: [
        [0, -35],
        [0, -19],
      ],
      limbs: [
        [
          [0, -19],
          [-4, -9],
          [-7, 0],
        ],
        [
          [0, -19],
          [4, -9],
          [7, -2],
        ],
        [
          [0, -33],
          [7, -38],
          [11, -46],
        ],
        [
          [0, -33],
          [-5, -26],
          [-6, -19],
        ],
      ],
      box: [
        [-10, -19],
        [-3, -19],
        [-4, -11],
        [-9, -11],
      ],
    },
    climb: {
      head: [3, -40],
      torso: [
        [1, -35],
        [-1, -19],
      ],
      limbs: [
        [
          [-1, -19],
          [-5, -9],
          [0, 0],
        ],
        [
          [-1, -19],
          [7, -18],
          [5, -11],
        ],
        [
          [1, -33],
          [6, -40],
          [8, -48],
        ],
        [
          [1, -33],
          [3, -26],
          [8, -30],
        ],
      ],
      box: [
        [-10, -38],
        [5, -41],
        [6, -47],
        [-9, -44],
      ],
    },
    nail: {
      head: [9, -31],
      torso: [
        [6, -27],
        [0, -12],
      ],
      limbs: [
        [
          [0, -12],
          [8, -12],
          [9, -1],
        ],
        [
          [0, -12],
          [-4, -1],
          [-12, 0],
        ],
        [
          [6, -25],
          [11, -19],
          [15, -12],
        ],
        [
          [6, -25],
          [9, -18],
          [8, -13],
        ],
      ],
      extra: [
        [
          [13, -14],
          [20, -12],
          [19, -6],
        ],
      ],
    },
  }
  const worker = (pose: Pose, base: Pt, face: 1 | -1, s = 1) => {
    const T = (p: Pt): Pt => [base[0] + p[0] * s * face, base[1] + p[1] * s]
    const hx = pose.head[0]
    const hy = pose.head[1]
    const head = T(pose.head)
    const rr = 4.2 * s
    // head, then the hard hat with its brim
    const headD = `M${fp([head[0] + rr, head[1]])}A${f(rr)} ${f(rr)} 0 1 1 ${fp([head[0] + rr - 0.01, head[1] + 0.3])}`
    const hat =
      `M${fp(T([hx - 4.6, hy - 1]))}Q${fp(T([hx, hy - 9.5]))} ${fp(T([hx + 4.6, hy - 1]))}` +
      seg(T([hx - 5.5, hy - 1]), T([hx + 7.5, hy - 1]), 0, 0)
    fill(
      `M${fp([head[0] + rr, head[1]])}A${f(rr)} ${f(rr)} 0 1 1 ${fp([head[0] + rr - 0.01, head[1] + 0.3])}Z`,
    )
    if (pose.box) fill(closedPath(pose.box.map(T)))
    stroke(line(pose.torso.map(T)), PEOPLE, 5.2 * s)
    for (const l of pose.limbs) stroke(line(l.map(T)), PEOPLE, 2.6 * s)
    stroke(headD, PEOPLE, 1.3 * s)
    stroke(hat, PEOPLE, 1.8 * s)
    if (pose.extra) for (const e of pose.extra) stroke(line(e.map(T)), PEOPLE, 1.6 * s)
    if (pose.box) {
      const b = pose.box.map(T)
      stroke(poly(b, true, 0.2, 0.6) + hatch(b, 20, 2.2, { wob: 0 }), PEOPLE, 1)
    }
  }

  const crew = 1.3
  worker(poses.wave, P(0.42, 0.93), 1, crew)
  worker(poses.nail, P(0.3, 0.3), -1, crew)
  worker(poses.hammer, P(0.58, 0.3), 1, crew)
  worker(poses.carry, P(0.84, 0.46), 1, crew)

  /* ---------- foreground: ladder, climber, dumpster, shrubs, ground ---------- */

  const rail1: [Pt, Pt] = [
    [624, 480],
    [664, 226],
  ]
  const rail2: [Pt, Pt] = [
    [642, 481],
    [682, 227],
  ]
  let ladder = seg(...rail1, 0.4, 0) + seg(...rail2, 0.4, 0)
  for (let t = 0.06; t < 0.98; t += 0.068) ladder += seg(lerp(...rail1, t), lerp(...rail2, t), 0, 0)
  stroke(ladder, PEOPLE, 1.3)
  worker(poses.climb, lerp([633, 480], [673, 226], 0.3), 1, 1.3)

  // dumpster full of old shingles
  const dump: Pt[] = [
    [468, 432],
    [566, 428],
    [574, 472],
    [474, 474],
  ]
  fill(closedPath([[466, 410], [500, 404], [540, 414], [566, 406], ...dump.slice(1), [468, 432]]))
  stroke(
    poly(dump) +
      seg([468, 432], [462, 426], 0.2, 0) +
      seg([566, 428], [572, 420], 0.2, 0) +
      seg([462, 426], [572, 420], 0.4, 0),
    PEOPLE,
    1.4,
  )
  stroke(
    line([
      [470, 430],
      [484, 414],
      [496, 420],
      [508, 408],
      [520, 418],
      [536, 410],
      [550, 418],
      [564, 410],
    ]) +
      seg([500, 412], [490, 400], 0.3, 0) +
      seg([540, 414], [552, 402], 0.3, 0),
    PEOPLE,
    1,
  )
  stroke(hatch(dump, 84, 3.2, { zig: true }), TEXTURE, 0.7, 0.6)
  // a stack of new bundles by the ladder
  const stack: Pt[] = [
    [690, 470],
    [736, 469],
    [736, 452],
    [690, 453],
  ]
  fill(closedPath([...stack, [700, 446], [744, 445], [744, 464]]))
  stroke(
    poly(stack) +
      seg([690, 461], [736, 460], 0, 0) +
      seg([690, 453], [700, 446], 0, 0) +
      seg([736, 452], [744, 445], 0, 0) +
      seg([700, 446], [744, 445], 0, 0) +
      seg([744, 445], [744, 464], 0, 0) +
      seg([736, 469], [744, 464], 0, 0),
    PEOPLE,
    1.1,
  )

  // shrubs along the porch
  const shrub = (cx: number, w: number, h: number) => {
    const pts: Pt[] = []
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i / 10) * Math.PI
      pts.push([cx + Math.cos(a) * w * (1 + jit(0.08)), 472 + Math.sin(a) * h * (1 + jit(0.1))])
    }
    fill(closedPath([...pts, [cx + w, 474], [cx - w, 474]]))
    stroke(line(pts), TREES, 1.1)
    for (const c of leafTicks(cx, 472 - h * 0.45, w * 0.9, h * 0.5, Math.floor(w * 1.6), 7))
      stroke(c, TEXTURE, 0.8, 0.8)
  }
  shrub(790, 34, 30)
  shrub(1076, 30, 34)
  shrub(1112, 22, 22)

  // ground line, walk, grass
  stroke(
    line([
      [0, 474],
      [200, 470],
      [420, 476],
      [600, 472],
      [820, 474],
      [1060, 471],
      [1300, 476],
      [1600, 470],
    ]),
    HOUSE,
    1.5,
  )
  stroke(seg([890, 472], [846, 560], 0.6, 0) + seg([960, 472], [1010, 560], 0.6, 0), DETAIL, 1.2)
  let grass = ""
  let count = 0
  const blades: string[] = []
  for (let y = 482; y < 556; y += 5) {
    const density = 0.18 + ((y - 482) / 74) * 0.5
    for (let x = 4; x < 1596; x += 9 + r() * 10) {
      if (x > 840 + ((y - 472) / 88) * -44 && x < 1012 + ((y - 472) / 88) * 50) continue
      if (r() > density) continue
      const l = 6 + r() * 8 + ((y - 482) / 74) * 6
      grass += `M${fp([x + jit(3), y + jit(2)])}l${f(jit(3) + 2)} ${f(-l)}`
      if (++count % 60 === 0) {
        blades.push(grass)
        grass = ""
      }
    }
  }
  if (grass) blades.push(grass)
  for (const b of blades) stroke(b, TEXTURE, 0.8, 0.75)

  return items
}
