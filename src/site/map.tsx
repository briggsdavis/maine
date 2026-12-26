import * as d3 from "d3"
import { tile as d3tile } from "d3-tile"
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"

/* Downtown Pittsburgh, and how far the map reaches from it: 2.5 hours at highway speed. */
export const PGH: [number, number] = [-79.9959, 40.4406]
const REACH = 150
const EARTH = 3958.76 // miles

export type Poly = number[][] // ring of [lon, lat]
export type Circle = { center: number[]; miles: number }
/** One piece of the service area: a hand drawn outline, or a circle. */
export type Shape = Poly | Circle
export type Pin = { lon: number; lat: number }

export const isCircle = (s: Shape): s is Circle => !Array.isArray(s)

const milesBetween = (a: number[], b: number[]) =>
  d3.geoDistance(a as [number, number], b as [number, number]) * EARTH

/** The point this many miles from another, heading `bearing` radians clockwise from north. */
function travel([lon, lat]: number[], miles: number, bearing: number): [number, number] {
  const rad = Math.PI / 180
  const d = miles / EARTH
  const sin =
    Math.sin(lat * rad) * Math.cos(d) + Math.cos(lat * rad) * Math.sin(d) * Math.cos(bearing)
  const east = Math.atan2(
    Math.sin(bearing) * Math.sin(d) * Math.cos(lat * rad),
    Math.cos(d) - Math.sin(lat * rad) * sin,
  )
  return [lon + east / rad, Math.asin(sin) / rad]
}

/** The outline of a shape as [lon, lat] points. */
const ringOf = (s: Shape) =>
  (isCircle(s) ? d3.range(120).map((i) => travel(s.center, s.miles, (i * Math.PI) / 60)) : s) as [
    number,
    number,
  ][]

/** Whether a point is in any of the shapes. */
export function insideArea(shapes: Shape[], p: Pin) {
  return shapes.some((s) =>
    isCircle(s)
      ? milesBetween(s.center, [p.lon, p.lat]) <= s.miles
      : s.length > 2 && d3.polygonContains(s as [number, number][], [p.lon, p.lat]),
  )
}

/** Starting zone shown until an admin saves one. */
export const defaultArea: Shape[] = [
  [
    [-80.13, 40.55],
    [-79.95, 40.6],
    [-79.78, 40.55],
    [-79.72, 40.44],
    [-79.8, 40.33],
    [-79.97, 40.29],
    [-80.12, 40.34],
    [-80.18, 40.45],
  ],
]

/* World coordinates: Mercator with the whole world spanning one unit. Zoom transforms map them to pixels. */
const unit = d3
  .geoMercator()
  .scale(1 / (2 * Math.PI))
  .translate([0, 0])
const world = (lon: number, lat: number) => unit([lon, lat]) as [number, number]

/* The map is a square with downtown in the middle. */
const [cx, cy] = world(...PGH)
const half = world(travel(PGH, REACH, Math.PI / 2)[0], PGH[1])[0] - cx
const [bx0, by0, bx1, by1] = [cx - half, cy - half, cx + half, cy + half]

/** Whether a point is on the map at all. */
export const onMap = (p: Pin) => {
  const [x, y] = world(p.lon, p.lat)
  return x > bx0 && x < bx1 && y > by0 && y < by1
}

type View = { k: number; center: [number, number] }

/** The closest view that has all of these points in it with some room around them. */
function viewOf(points: [number, number][], w: number, h: number): View {
  const [x0 = cx, x1 = cx] = d3.extent(points, (p) => p[0])
  const [y0 = cy, y1 = cy] = d3.extent(points, (p) => p[1])
  const room = 1.3
  const minK = Math.max(w, h) / (2 * half)
  const k = Math.max(
    minK,
    Math.min(w / ((x1 - x0) * room || 1e-9), h / ((y1 - y0) * room || 1e-9), 256 * 2 ** 13),
  )
  // kept from running off the edge of the map
  const hold = (v: number, mid: number, px: number) =>
    Math.max(mid - half + px / 2 / k, Math.min(mid + half - px / 2 / k, v))
  return { k, center: [hold((x0 + x1) / 2, cx, w), hold((y0 + y1) / 2, cy, h)] }
}

/** The view a map starts on: the whole service area, stretched to reach a pin outside it. */
function startView(shapes: Shape[], pin: Pin | null | undefined, w: number, h: number): View {
  const area = (shapes.length ? shapes : [{ center: PGH, miles: 20 }]).flatMap((s) =>
    ringOf(s).map(([lon, lat]) => world(lon, lat)),
  )
  const view = viewOf(area, w, h)
  if (!pin || !onMap(pin)) return view
  const [x, y] = world(pin.lon, pin.lat)
  const seen =
    Math.abs(x - view.center[0]) * view.k < w / 2 - 12 &&
    Math.abs(y - view.center[1]) * view.k < h / 2 - 12
  return seen ? view : viewOf([...area, [x, y]], w, h)
}

const toTransform = ({ k, center }: View, w: number, h: number) =>
  d3.zoomIdentity
    .translate(w / 2, h / 2)
    .scale(k)
    .translate(-center[0], -center[1])

const MAX_K = 256 * 2 ** 18

/* Esri street map in its normal colours: free, no key, needs the credit line. */
const streetUrl = (x: number, y: number, z: number) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`

const OVERVIEW = 6 // zoom level
/* The whole square in a few coarse tiles, kept under the sharp ones so the map is never blank. */
const overview = ((z) => {
  const [x0, x1, y0, y1] = [bx0, bx1, by0, by1].map((v) => Math.floor((v + 0.5) * 2 ** z))
  return d3.cross(d3.range(x0, x1 + 1), d3.range(y0, y1 + 1), (x, y) => [x, y, z])
})(OVERVIEW)

type Props = {
  shapes: Shape[]
  pin?: Pin | null
  popup?: ReactNode
  /** Map clicked (not dragged) at this point. */
  onPick?: (p: Pin) => void
  /** Turns on drawing: click to add corners or place a circle, drag handles to adjust. */
  edit?: {
    /** The next click puts down the middle of a circle. */
    placing: boolean
    onPlace: (c: Circle) => void
    draft: Poly | null
    selected: number | null
    onDraft: (d: Poly | null) => void
    onShapes: (s: Shape[]) => void
    onSelect: (i: number | null) => void
  }
  /** One finger moves the map. Otherwise it scrolls the page and two fingers move the map. */
  captureTouch?: boolean
  /** Holds the map on the whole service area: it can be clicked, but not panned or zoomed. */
  still?: boolean
  className?: string
}

export function ZoneMap({
  shapes,
  pin,
  popup,
  onPick,
  edit,
  captureTouch = false,
  still = false,
  className = "",
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown>>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [t, setT] = useState(d3.zoomIdentity)
  const editRef = useRef(edit)
  editRef.current = edit
  const pickRef = useRef(onPick)
  pickRef.current = onPick
  const captureRef = useRef(captureTouch)
  captureRef.current = captureTouch
  const lastSize = useRef({ w: 0, h: 0 })
  const startRef = useRef((w: number, h: number) => startView(shapes, pin, w, h))
  startRef.current = (w, h) => startView(shapes, pin, w, h)
  const touched = useRef(false)
  const maskId = useId()
  const stillRef = useRef(still)
  stillRef.current = still
  // the view the map had when it was last told to hold still, to ease out from as it shrinks
  const wasStill = useRef(still)
  const leaving = useRef<{ at: number; k: number; center: [number, number] } | null>(null)
  const shapesKey = JSON.stringify(shapes)
  const shown = useRef(shapesKey)
  useEffect(() => {
    // back from being expanded, or a pin has come or gone that the view has to make room for
    if (still && svgRef.current && lastSize.current.w) {
      const now = d3.zoomTransform(svgRef.current)
      const { w, h } = lastSize.current
      leaving.current = {
        at: performance.now(),
        k: now.k,
        center: now.invert([w / 2, h / 2]) as [number, number],
      }
      // runs on its own clock, so it always finishes on the whole area
      const timer = d3.timer(() => {
        holdStill()
        if (!leaving.current) timer.stop()
      })
      return () => {
        timer.stop()
        leaving.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, pin?.lon, pin?.lat])

  /** Shows the whole service area, or a step on the way back to it. */
  const holdStill = () => {
    const { w, h } = lastSize.current
    if (!zoomRef.current || !w || !h) return
    const goal = startRef.current(w, h)
    let { k, center } = goal
    const from = leaving.current
    const p = from ? Math.min(1, (performance.now() - from.at) / 700) : 1
    if (from && p < 1) {
      k = from.k * (goal.k / from.k) ** d3.easeCubicInOut(p)
      // tied to the zoom, so the view pulls straight back instead of sweeping sideways
      const u =
        Math.abs(goal.k / from.k - 1) < 0.01 ? p : (1 / k - 1 / from.k) / (1 / goal.k - 1 / from.k)
      center = [
        from.center[0] + (center[0] - from.center[0]) * u,
        from.center[1] + (center[1] - from.center[1]) * u,
      ]
    } else leaving.current = null
    d3.select(svgRef.current!).call(zoomRef.current.transform, toTransform({ k, center }, w, h))
  }

  // the saved area arrives after the first look at the map: show all of it, unless already moved
  useEffect(() => {
    if (shown.current === shapesKey) return
    shown.current = shapesKey
    const { w, h } = lastSize.current
    if (!zoomRef.current || !w || editRef.current) return
    if (stillRef.current) holdStill()
    else if (!touched.current)
      d3.select(svgRef.current!).call(
        zoomRef.current.transform,
        toTransform(startRef.current(w, h), w, h),
      )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapesKey])

  /** Admin buttons: glide out to the whole map, or in to what has been drawn. */
  const show = (what: "map" | "area") => {
    const { w, h } = lastSize.current
    if (!zoomRef.current || !w) return
    const view =
      what === "area"
        ? startRef.current(w, h)
        : viewOf(
            [
              [bx0, by0],
              [bx1, by1],
            ],
            w,
            h,
          )
    d3.select(svgRef.current!)
      .transition()
      .duration(700)
      .ease(d3.easeCubicInOut)
      .call(zoomRef.current.transform, toTransform(view, w, h))
  }

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    )
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  // zoom and pan, held inside the square. Created once; on resize the view keeps its centre.
  useEffect(() => {
    const { w, h } = size
    if (!w || !h) return
    const svg = d3.select(svgRef.current!)
    const minK = Math.max(w / (bx1 - bx0), h / (by1 - by0))
    let zoom = zoomRef.current
    const prev = lastSize.current
    const current = svgRef.current ? d3.zoomTransform(svgRef.current) : d3.zoomIdentity
    if (!zoom) {
      zoom = d3
        .zoom<SVGSVGElement, unknown>()
        .translateExtent([
          [bx0, by0],
          [bx1, by1],
        ])
        .clickDistance(5)
        .filter(
          (e: Event) =>
            !stillRef.current &&
            !(e.target as Element).closest?.("[data-handle]") &&
            !(e as MouseEvent).button &&
            (e.type !== "touchstart" || captureRef.current || (e as TouchEvent).touches.length > 1),
        )
        .on("zoom", (e) => {
          if (e.sourceEvent) touched.current = true
          setT(e.transform)
        })
      zoomRef.current = zoom
      svg.call(zoom).on("dblclick.zoom", null)
    }
    zoom.scaleExtent([minK, MAX_K]).extent([
      [0, 0],
      [w, h],
    ])
    lastSize.current = { w, h }
    if (stillRef.current) return holdStill()
    let { k, center } = startRef.current(w, h)
    if (prev.w) {
      center = current.invert([prev.w / 2, prev.h / 2]) as [number, number]
      k = Math.max(current.k, minK)
    }
    svg.call(zoom.transform, toTransform({ k, center }, w, h))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  useEffect(() => () => void d3.select(svgRef.current).on(".zoom", null), [])

  // glide to a new pin, or to the one already there once a still map has finished expanding
  useEffect(() => {
    const opening = wasStill.current && !still
    wasStill.current = still
    if (still || !pin || !zoomRef.current || !size.w) return
    const [x, y] = world(pin.lon, pin.lat)
    const glide = () => {
      const { w, h } = lastSize.current
      const k = Math.max(d3.zoomTransform(svgRef.current!).k, 256 * 2 ** 14)
      d3.select(svgRef.current!)
        .transition()
        .duration(1100)
        .ease(d3.easeCubicInOut)
        .call(
          zoomRef.current!.transform,
          d3.zoomIdentity
            .translate(w / 2, h / 2 + 60)
            .scale(k)
            .translate(-x, -y),
        )
    }
    if (!opening) return glide()
    const timer = setTimeout(glide, 1000)
    return () => clearTimeout(timer)
    // only when the pin itself moves, or the map is let go
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin?.lon, pin?.lat, still])

  const px = (lon: number, lat: number) => t.apply(world(lon, lat)) as [number, number]
  const toLonLat = (sx: number, sy: number): Pin => {
    const [lon, lat] = unit.invert!(t.invert([sx, sy]))!
    return { lon, lat }
  }
  const ringPath = (pts: [number, number][], close = true) =>
    pts.length ? `M${pts.map((p) => p.join(",")).join("L")}${close ? "Z" : ""}` : ""

  // While the zoom is changing, keep the tiles already there: asking for every level on the way
  // would leave the ones it stops on waiting in line. Panning loads as it goes.
  const [settled, setSettled] = useState(t)
  if (settled !== t && settled.k === t.k) setSettled(t)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(t), 120)
    return () => clearTimeout(timer)
  }, [t])
  const tiles = useMemo(() => {
    if (!size.w || settled === d3.zoomIdentity) return []
    const { k, x, y } = settled
    return d3tile().size([size.w, size.h]).scale(k).translate([x, y]).clampX(false)()
  }, [settled, size])

  const outlines = shapes.map((s) => ringPath(ringOf(s).map(([lo, la]) => px(lo, la))))
  const drawing = !!edit && (!!edit.draft || edit.placing)

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    // letting go of a handle, or a click that a shape has already answered
    if ((e.target as Element).closest("[data-handle], [data-zone]")) return
    const r = svgRef.current!.getBoundingClientRect()
    const p = toLonLat(e.clientX - r.left, e.clientY - r.top)
    const ed = editRef.current
    if (ed) {
      if (ed.placing) {
        // starts at about a sixth of the view across, then gets dragged or typed to size
        const edge = toLonLat(e.clientX - r.left + size.w / 6, e.clientY - r.top)
        const miles = milesBetween([p.lon, p.lat], [edge.lon, edge.lat])
        ed.onPlace({
          center: [p.lon, p.lat],
          miles: Math.max(1, Math.min(REACH, Math.round(miles))),
        })
      } else if (ed.draft) ed.onDraft([...ed.draft, [p.lon, p.lat]])
      else ed.onSelect(null)
      return
    }
    pickRef.current?.(p)
  }

  // drag a corner of a saved zone (index >= 0) or of the draft (-1), or a circle by its middle or edge
  const startDrag =
    (zone: number, vertex: number | "middle" | "edge") => (e: React.PointerEvent) => {
      e.stopPropagation()
      const ed = editRef.current
      if (!ed) return
      if (zone === -1 && vertex === 0 && ed.draft && ed.draft.length >= 3) {
        ed.onShapes([...shapes, ed.draft])
        ed.onDraft(null)
        ed.onSelect(shapes.length)
        return
      }
      const target = e.currentTarget as Element
      target.setPointerCapture(e.pointerId)
      const r = svgRef.current!.getBoundingClientRect()
      const move = (ev: PointerEvent) => {
        const p = toLonLat(ev.clientX - r.left, ev.clientY - r.top)
        const cur = editRef.current!
        if (zone === -1 && cur.draft) {
          cur.onDraft(cur.draft.map((pt, i) => (i === vertex ? [p.lon, p.lat] : pt)))
        } else {
          const at = [p.lon, p.lat]
          cur.onShapes(
            shapes.map((s, zi) => {
              if (zi !== zone) return s
              if (!isCircle(s)) return s.map((pt, i) => (i === vertex ? at : pt))
              if (vertex === "middle") return { ...s, center: at }
              const miles = Math.round(milesBetween(s.center, at) * 10) / 10
              return { ...s, miles: Math.max(0.5, Math.min(REACH, miles)) }
            }),
          )
        }
      }
      const up = () => {
        target.removeEventListener("pointermove", move as EventListener)
        target.removeEventListener("pointerup", up)
      }
      target.addEventListener("pointermove", move as EventListener)
      target.addEventListener("pointerup", up)
      if (zone >= 0) ed.onSelect(zone)
    }

  const pinXY = pin ? px(pin.lon, pin.lat) : null

  return (
    <div ref={box} className={`overflow-hidden bg-[#efe6c3] ${className || "relative"}`}>
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        onClick={onClick}
        className={`block select-none ${captureTouch ? "touch-none" : still ? "" : "touch-pan-y"}`}
      >
        {[...(size.w ? overview : []), ...tiles.filter((tile) => tile[2] !== OVERVIEW)].map(
          ([x, y, z]) => {
            const n = 2 ** z
            const [left, top] = t.apply([x / n - 0.5, y / n - 0.5])
            return (
              <image
                key={`${x}-${y}-${z}`}
                href={streetUrl(((x % n) + n) % n, y, z)}
                x={left}
                y={top}
                width={t.k / n + 0.5}
                height={t.k / n + 0.5}
              />
            )
          },
        )}

        {edit ? (
          outlines.map((d, zi) => (
            <path
              key={zi}
              data-zone
              d={d}
              fill="#930001"
              fillOpacity={edit.selected === zi ? 0.22 : 0.13}
              stroke="#930001"
              strokeWidth={edit.selected === zi ? 3 : 2}
              onClick={() => edit.onSelect(zi)}
              className={drawing ? "pointer-events-none" : "cursor-pointer"}
            />
          ))
        ) : (
          // visitors see one shape: only the half of each line that lies outside every zone is kept
          <g className="pointer-events-none">
            <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={size.w} height={size.h}>
              <rect width={size.w} height={size.h} fill="#fff" />
              {outlines.map((d, i) => (
                <path key={i} d={d} fill="#000" />
              ))}
            </mask>
            <g opacity={0.13}>
              {outlines.map((d, i) => (
                <path key={i} d={d} fill="#930001" />
              ))}
            </g>
            <g mask={`url(#${maskId})`}>
              {outlines.map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#930001" strokeWidth={4.5} />
              ))}
            </g>
          </g>
        )}

        {edit?.draft && (
          <path
            d={ringPath(
              edit.draft.map(([lo, la]) => px(lo, la)),
              false,
            )}
            fill="none"
            stroke="#930001"
            strokeWidth={2}
            strokeDasharray="8 6"
          />
        )}

        {/* circles: the whole edge resizes, the middle moves it */}
        {edit &&
          !drawing &&
          shapes.map((s, zi) => {
            if (!isCircle(s)) return null
            const [mx, my] = px(s.center[0], s.center[1])
            const handle = "touch-none pointer-coarse:[r:11px]"
            return (
              <g key={zi} stroke="#930001" strokeWidth={2}>
                <path
                  data-handle
                  d={outlines[zi]}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={16}
                  pointerEvents="stroke"
                  onPointerDown={startDrag(zi, "edge")}
                  className="cursor-grab touch-none"
                />
                {[0, 1, 2, 3].map((q) => {
                  const [x, y] = px(...travel(s.center, s.miles, (q * Math.PI) / 2))
                  return (
                    <circle
                      key={q}
                      data-handle
                      cx={x}
                      cy={y}
                      r={6}
                      fill="#e5d79a"
                      onPointerDown={startDrag(zi, "edge")}
                      className={`${q % 2 ? "cursor-ew-resize" : "cursor-ns-resize"} ${handle}`}
                    />
                  )
                })}
                <circle
                  data-handle
                  data-middle
                  cx={mx}
                  cy={my}
                  r={6}
                  fill="#930001"
                  onPointerDown={startDrag(zi, "middle")}
                  className={`cursor-move ${handle}`}
                />
              </g>
            )
          })}

        {edit &&
          [
            ...(drawing ? [] : shapes).flatMap((s, zi) => (isCircle(s) ? [] : [{ poly: s, zi }])),
            ...(edit.draft ? [{ poly: edit.draft, zi: -1 }] : []),
          ].flatMap(({ poly, zi }) =>
            poly.map(([lo, la], vi) => {
              const [x, y] = px(lo, la)
              const closer = zi === -1 && vi === 0 && poly.length >= 3
              return (
                <circle
                  key={`${zi}-${vi}`}
                  data-handle
                  cx={x}
                  cy={y}
                  r={closer ? 9 : 6}
                  fill={closer ? "#930001" : "#e5d79a"}
                  stroke="#930001"
                  strokeWidth={2}
                  onPointerDown={startDrag(zi, vi)}
                  className="cursor-grab touch-none pointer-coarse:[r:11px]"
                />
              )
            }),
          )}

        {pinXY && (
          <g transform={`translate(${pinXY[0]},${pinXY[1]})`} className="pointer-events-none">
            <circle r={14} fill="#930001" fillOpacity={0.2} />
            <circle r={6} fill="#930001" stroke="#e5d79a" strokeWidth={2} />
          </g>
        )}
      </svg>

      {edit && (
        <div className="absolute right-4 top-4 flex bg-cream text-sm text-red-deep shadow-lg">
          {(["map", "area"] as const).map((what) => (
            <button
              key={what}
              data-cuelume-tap=""
              onClick={() => show(what)}
              className="px-4 py-2.5 transition-colors duration-300 hover:bg-red-bright hover:text-cream"
            >
              {what === "map" ? "Whole map" : "Fit zones"}
            </button>
          ))}
        </div>
      )}

      {pinXY && popup && (
        <div
          className="pointer-events-auto absolute z-10 w-64 -translate-x-1/2 -translate-y-full"
          style={{ left: pinXY[0], top: pinXY[1] - 22 }}
        >
          {popup}
        </div>
      )}

      {!captureTouch && !still && (
        <p
          className={`pointer-events-none absolute left-4 ${edit ? "bottom-8" : "top-4"} hidden max-w-[calc(100%-6rem)] bg-cream px-3 py-2 text-xs text-red-deep shadow-lg pointer-coarse:block`}
        >
          Use two fingers to move the map
        </p>
      )}

      <p className="pointer-events-none absolute bottom-1.5 right-2 text-[10px] text-dirt/70">
        Esri, HERE, Garmin, © OpenStreetMap contributors
      </p>
    </div>
  )
}
