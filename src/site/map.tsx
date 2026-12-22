import * as d3 from "d3"
import { tile as d3tile } from "d3-tile"
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"

/* Downtown Pittsburgh, and the 20 mile radius the map is held to. */
export const PGH: [number, number] = [-79.9959, 40.4406]
const RADIUS_DEG = (20 * 1.609344) / 111.32

export type Poly = number[][] // ring of [lon, lat]
export type Pin = { lon: number; lat: number }

/** Point in polygon on lon/lat, fine at city scale. */
export function insideArea(polygons: Poly[], p: Pin) {
  return polygons.some(
    (poly) => poly.length > 2 && d3.polygonContains(poly as [number, number][], [p.lon, p.lat]),
  )
}

/** Starting zone shown until an admin saves one. */
export const defaultArea: Poly[] = [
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
const circle = d3.geoCircle().center(PGH).radius(RADIUS_DEG)().coordinates[0] as [number, number][]
const circleWorld = circle.map(([lon, lat]) => world(lon, lat))
const [[bx0, by0], [bx1, by1]] = [
  [d3.min(circleWorld, (p) => p[0])!, d3.min(circleWorld, (p) => p[1])!],
  [d3.max(circleWorld, (p) => p[0])!, d3.max(circleWorld, (p) => p[1])!],
]
const MAX_K = 256 * 2 ** 18

/* Esri street map in its normal colours: free, no key, needs the credit line. */
const streetUrl = (x: number, y: number, z: number) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`

type Props = {
  polygons: Poly[]
  pin?: Pin | null
  popup?: ReactNode
  /** Map clicked (not dragged) at this point. */
  onPick?: (p: Pin) => void
  /** Turns on drawing: click to add corners, drag corners to move them. */
  edit?: {
    draft: Poly | null
    selected: number | null
    onDraft: (d: Poly | null) => void
    onPolygons: (p: Poly[]) => void
    onSelect: (i: number | null) => void
  }
  /** One finger moves the map. Otherwise it scrolls the page and two fingers move the map. */
  captureTouch?: boolean
  /** Holds the map zoomed out on the whole area: no panning, zooming or clicking. */
  still?: boolean
  className?: string
}

export function ZoneMap({
  polygons,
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
  const stillRef = useRef(still)
  stillRef.current = still
  // the view the map had when it was last told to hold still, to ease out from as it shrinks
  const wasStill = useRef(still)
  const leaving = useRef<{ at: number; k: number; center: [number, number] } | null>(null)
  useEffect(() => {
    if (still && !wasStill.current && svgRef.current) {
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
  }, [still])

  /** Shows the whole 20 mile circle, or a step on the way back out to it. */
  const holdStill = () => {
    const { w, h } = lastSize.current
    if (!zoomRef.current || !w || !h) return
    const minK = Math.max(w / (bx1 - bx0), h / (by1 - by0))
    let center: [number, number] = [(bx0 + bx1) / 2, (by0 + by1) / 2]
    let k = minK
    const from = leaving.current
    const p = from ? Math.min(1, (performance.now() - from.at) / 700) : 1
    if (from && p < 1) {
      k = from.k * (minK / from.k) ** d3.easeCubicInOut(p)
      // tied to the zoom, so the view pulls straight back instead of sweeping sideways
      const u = from.k === minK ? p : (1 / k - 1 / from.k) / (1 / minK - 1 / from.k)
      center = [
        from.center[0] + (center[0] - from.center[0]) * u,
        from.center[1] + (center[1] - from.center[1]) * u,
      ]
    } else leaving.current = null
    d3.select(svgRef.current!).call(
      zoomRef.current.transform,
      d3.zoomIdentity
        .translate(w / 2, h / 2)
        .scale(k)
        .translate(-center[0], -center[1]),
    )
  }

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    )
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  // zoom and pan, held inside the 20 mile circle. Created once; on resize the view keeps its centre.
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
        .on("zoom", (e) => setT(e.transform))
      zoomRef.current = zoom
      svg.call(zoom).on("dblclick.zoom", null)
    }
    zoom.scaleExtent([minK, MAX_K]).extent([
      [0, 0],
      [w, h],
    ])
    lastSize.current = { w, h }
    if (stillRef.current) return holdStill()
    let center: [number, number]
    let k: number
    if (!prev.w) {
      center = world(...PGH)
      k = Math.min(minK * 1.35, MAX_K)
    } else {
      center = current.invert([prev.w / 2, prev.h / 2]) as [number, number]
      k = Math.max(current.k, minK)
    }
    svg.call(
      zoom.transform,
      d3.zoomIdentity
        .translate(w / 2, h / 2)
        .scale(k)
        .translate(-center[0], -center[1]),
    )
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

  const tiles = useMemo(() => {
    if (!size.w) return null
    return d3tile().size([size.w, size.h]).scale(t.k).translate([t.x, t.y]).clampX(false)()
  }, [t, size])

  const mask = `M0,0H${size.w}V${size.h}H0Z` + ringPath(circle.map(([lo, la]) => px(lo, la)))

  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (still || (e.target as Element).closest("[data-handle], [data-zone]")) return
    const r = svgRef.current!.getBoundingClientRect()
    const p = toLonLat(e.clientX - r.left, e.clientY - r.top)
    const ed = editRef.current
    if (ed) {
      if (ed.draft) ed.onDraft([...ed.draft, [p.lon, p.lat]])
      else ed.onSelect(null)
      return
    }
    pickRef.current?.(p)
  }

  // drag a corner of a saved zone (index >= 0) or of the draft (-1)
  const startDrag = (zone: number, vertex: number) => (e: React.PointerEvent) => {
    e.stopPropagation()
    const ed = editRef.current
    if (!ed) return
    if (zone === -1 && vertex === 0 && ed.draft && ed.draft.length >= 3) {
      ed.onPolygons([...polygons, ed.draft])
      ed.onDraft(null)
      ed.onSelect(polygons.length)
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
        cur.onPolygons(
          polygons.map((poly, zi) =>
            zi === zone ? poly.map((pt, i) => (i === vertex ? [p.lon, p.lat] : pt)) : poly,
          ),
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
    <div
      ref={box}
      data-lenis-prevent={still ? undefined : ""}
      className={`overflow-hidden bg-[#efe6c3] ${className || "relative"}`}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        onClick={onClick}
        className={`block select-none ${captureTouch ? "touch-none" : still ? "" : "touch-pan-y"}`}
      >
        {tiles &&
          ([[streetUrl, {}]] as const).map(([url, style], li) => (
            <g key={li} style={style}>
              {tiles.map(([x, y, z]) => {
                const n = 2 ** z
                const wx = ((x % n) + n) % n
                return (
                  <image
                    key={`${x}-${y}-${z}`}
                    href={url(wx, y, z)}
                    x={(x + tiles.translate[0]) * tiles.scale}
                    y={(y + tiles.translate[1]) * tiles.scale}
                    width={tiles.scale + 0.5}
                    height={tiles.scale + 0.5}
                  />
                )
              })}
            </g>
          ))}

        {/* outside the 20 mile radius */}
        <path d={mask} fillRule="evenodd" fill="#4c1c0f" fillOpacity={0.28} />
        <path
          d={ringPath(circle.map(([lo, la]) => px(lo, la)))}
          fill="none"
          stroke="#4c1c0f"
          strokeOpacity={0.5}
          strokeDasharray="6 6"
        />

        {polygons.map((poly, zi) => (
          <path
            key={zi}
            data-zone
            d={ringPath(poly.map(([lo, la]) => px(lo, la)))}
            fill="#930001"
            fillOpacity={edit?.selected === zi ? 0.22 : 0.13}
            stroke="#930001"
            strokeWidth={edit?.selected === zi ? 3 : 2}
            onClick={edit ? () => edit.onSelect(zi) : undefined}
            className={edit ? "cursor-pointer" : "pointer-events-none"}
          />
        ))}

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

        {edit &&
          [
            ...polygons.map((poly, zi) => ({ poly, zi })),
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

      {pinXY && popup && (
        <div
          className="pointer-events-auto absolute z-10 w-64 -translate-x-1/2 -translate-y-full"
          style={{ left: pinXY[0], top: pinXY[1] - 22 }}
        >
          {popup}
        </div>
      )}

      {!captureTouch && !still && (
        <p className="pointer-events-none absolute left-4 top-4 hidden max-w-[calc(100%-6rem)] bg-cream px-3 py-2 text-xs text-red-deep shadow-lg pointer-coarse:block">
          Use two fingers to move the map
        </p>
      )}

      <p className="pointer-events-none absolute bottom-1.5 right-2 text-[10px] text-brown/70">
        Esri, HERE, Garmin, © OpenStreetMap contributors
      </p>
    </div>
  )
}
