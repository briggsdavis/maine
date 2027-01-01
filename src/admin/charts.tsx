import { curveMonotoneX, line } from "d3"
import gsap from "gsap"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Icon, IconBadge, type IconName } from "./icons"
import { Card } from "./ui"

/* The pieces the analytics page is drawn with. Each chart shows one thing, in one color. */

export const blue = "var(--color-g-blue)"
export const red = "var(--color-g-red)"
export const yellow = "var(--color-g-yellow)"
export const green = "var(--color-g-green)"

export type Count = { key: string; n: number; icon?: IconName }
export const whole = (n: number) => Math.round(n).toLocaleString("en-US")
export const percent = (n: number) => `${(n * 100).toFixed(n > 0 && n < 0.1 ? 1 : 0)}%`
export const decimal = (n: number) => n.toFixed(1)

/** Turns true once the element has come on screen, which is when its numbers and bars move. */
function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        watch.disconnect()
      },
      { threshold: 0.2 },
    )
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return [ref, seen] as const
}

/** A number that counts up, and on to its new value whenever that changes. */
function CountUp({
  to,
  run,
  delay = 0,
  format = whole,
}: {
  to: number
  run: boolean
  delay?: number
  format?: (n: number) => string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const at = useRef({ n: 0 })
  useEffect(() => {
    if (!run) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tween = gsap.to(at.current, {
      n: to,
      duration: still ? 0 : 1.2,
      delay: still ? 0 : delay,
      ease: "power3.out",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = format(at.current.n)
      },
    })
    return () => void tween.kill()
  }, [to, run, delay, format])
  return (
    <>
      <span ref={ref} aria-hidden>
        {format(0)}
      </span>
      <span className="sr-only">{format(to)}</span>
    </>
  )
}

/** One headline number, and how it compares with the same number of days before. */
export function Tile({
  name,
  now,
  before,
  days,
  color,
  icon,
  format = whole,
}: {
  name: string
  icon: IconName
  now: number
  before: number
  days: number
  color: string
  format?: (n: number) => string
}) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const change = before ? Math.round(((now - before) / before) * 100) : 0
  return (
    <div ref={ref} className="rounded-2xl border border-black/12 p-5">
      <h2 className="flex items-center gap-2.5 text-sm">
        <IconBadge name={icon} color={color} />
        {name}
      </h2>
      <p className="mt-2 text-4xl font-bold tracking-tight">
        <CountUp to={now} run={seen} format={format} />
      </p>
      <p className="mt-2 text-sm text-black/65">
        {!before
          ? "Nothing earlier to compare"
          : change
            ? `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}% on the ${days} days before`
            : `Same as the ${days} days before`}
      </p>
    </div>
  )
}

/** A chart in its box. */
export function Panel({
  title,
  icon,
  color,
  note,
  className = "",
  children,
}: {
  title: string
  icon: IconName
  /** The same as its chart's. */
  color: string
  note?: string
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={className}>
      <div className="flex items-center gap-3">
        <IconBadge name={icon} color={color} />
        <div className="min-w-0">
          <h2 className="font-bold">{title}</h2>
          {note && <p className="text-sm text-black/65">{note}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </Card>
  )
}

/** Named amounts as rounded bars that fill from the left. */
export function Bars({
  rows,
  color,
  empty,
  share,
}: {
  rows: Count[]
  color: string
  empty: string
  /** Also shows each one's part of the whole. */
  share?: boolean
}) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const max = Math.max(1, ...rows.map((r) => r.n))
  const total = rows.reduce((sum, r) => sum + r.n, 0)
  return (
    <div ref={ref}>
      {total === 0 ? (
        <p className="text-sm text-black/65">{empty}</p>
      ) : (
        <ul className="space-y-3.5">
          {rows.map((r, i) => (
            <li key={r.key}>
              <div className="flex justify-between gap-4 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                  {r.icon && <Icon name={r.icon} className="h-4 w-4 text-black/60" />}
                  <span className="truncate">{r.key}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">
                  <CountUp to={r.n} run={seen} delay={Math.min(i, 8) * 0.06} />
                  {share && (
                    <span className="font-normal text-black/65"> ({percent(r.n / total)})</span>
                  )}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/6">
                <div
                  className="h-full rounded-full transition-[width] duration-1000 ease-out motion-reduce:transition-none"
                  style={{
                    background: color,
                    width: `${seen ? (r.n / max) * 100 : 0}%`,
                    transitionDelay: `${Math.min(i, 8) * 60}ms`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------- amounts over time ---------- */

type ChartProps = {
  cols: Column[]
  /** One of it, and more than one. */
  unit: [string, string]
  color: string
  empty: string
}

/** The next tidy, even number up, for the top of a chart. */
function roundUp(n: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(n, 1)))
  return Math.max(2, [1, 2, 4, 5, 6, 8, 10].find((k) => k * size >= n)! * size)
}
const words = (n: number, unit: [string, string]) => `${whole(n)} ${unit[n === 1 ? 0 : 1]}`

function Scale({ top }: { top: number }) {
  return (
    <div
      aria-hidden
      className="flex h-44 flex-col justify-between text-right text-xs leading-none tabular-nums text-black/65"
    >
      <span>{whole(top)}</span>
      <span>{top % 2 ? "" : whole(top / 2)}</span>
      <span>0</span>
    </div>
  )
}

/** The value pointed at. `at` is how far along the chart it is, from 0 to 1. */
function Tip({ col, at, unit }: { col: Column; at: number; unit: [string, string] }) {
  return (
    <div
      className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-xl bg-[#202124] px-3 py-2 text-sm text-white"
      style={{ left: `${at * 100}%`, transform: `translateX(-${at * 100}%)` }}
    >
      <strong>{words(col.n, unit)}</strong>
      <br />
      {col.label}
    </div>
  )
}

/** The dates under a chart, and all its values as a table. */
function Under({ cols, unit }: { cols: Column[]; unit: [string, string] }) {
  return (
    <>
      <div className="mt-2 flex justify-between pl-6 text-xs text-black/65">
        <span>{cols[0].label}</span>
        <span>{cols[Math.floor((cols.length - 1) / 2)].label}</span>
        <span>{cols[cols.length - 1].label}</span>
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit text-[#0b57d0] hover:underline">Show as a table</summary>
        <div className="mt-3 max-h-60 overflow-y-auto overscroll-contain">
          <table className="w-full text-left">
            <tbody>
              {cols.map((c, i) => (
                <tr key={i} className="border-b border-black/8">
                  <th className="py-1.5 font-normal">{c.label}</th>
                  <td className="py-1.5 text-right tabular-nums">{words(c.n, unit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}

/** A smooth line that draws itself from left to right. Point at it to read a day. */
export function Line({ cols, unit, color, empty }: ChartProps) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(...cols.map((c) => c.n))
  if (max === 0)
    return (
      <p ref={ref} className="text-sm text-black/65">
        {empty}
      </p>
    )

  const top = roundUp(max)
  const last = Math.max(1, cols.length - 1)
  // drawn in a box of 100 by 100 and stretched to fit, with the line kept 2px wide
  const path =
    line<Column>()
      .x((_, i) => (i / last) * 100)
      .y((c) => 100 - (c.n / top) * 100)
      .curve(curveMonotoneX)(cols) ?? ""
  return (
    <div ref={ref}>
      <div className="flex gap-3">
        <Scale top={top} />
        <div
          className="relative h-44 min-w-0 flex-1 touch-pan-y border-y border-black/12"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const along = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
            setAt(Math.round(along * last))
          }}
          onPointerLeave={() => setAt(null)}
        >
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/8" />
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible transition-[clip-path] duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{ clipPath: `inset(-10px ${seen ? "-10px" : "100%"} -10px -10px)` }}
            aria-hidden
          >
            <path d={`${path}L100,100L0,100Z`} fill={color} opacity="0.1" />
            <path
              d={path}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {at !== null && cols[at] && (
            <>
              <span
                className="pointer-events-none absolute inset-y-0 w-px bg-black/25"
                style={{ left: `${(at / last) * 100}%` }}
              />
              <span
                className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
                style={{
                  background: color,
                  left: `${(at / last) * 100}%`,
                  top: `${100 - (cols[at].n / top) * 100}%`,
                }}
              />
              <Tip col={cols[at]} at={at / last} unit={unit} />
            </>
          )}
        </div>
      </div>
      <Under cols={cols} unit={unit} />
    </div>
  )
}

export type Column = { label: string; n: number }

/** Amounts over time as columns that grow from the baseline. Point at one to read it. */
export function Columns({ cols, unit, color, empty }: ChartProps) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(...cols.map((c) => c.n))
  const top = roundUp(max)

  return (
    <div ref={ref}>
      {max === 0 ? (
        <p className="text-sm text-black/65">{empty}</p>
      ) : (
        <>
          <div className="flex gap-3">
            <Scale top={top} />
            <div
              className="relative flex h-44 min-w-0 flex-1 border-y border-black/12"
              onPointerLeave={() => setAt(null)}
            >
              {cols.map((c, i) => (
                <div
                  key={i}
                  onPointerEnter={() => setAt(i)}
                  onPointerDown={() => setAt(i)}
                  className={`flex min-w-0 flex-1 items-end justify-center ${cols.length > 40 ? "px-[0.5px]" : "px-px"} ${at === i ? "bg-black/5" : ""}`}
                >
                  <div
                    className="w-full max-w-6 rounded-t-[4px] transition-[height] duration-700 ease-out motion-reduce:transition-none"
                    style={{
                      background: color,
                      height: `${seen ? (c.n / top) * 100 : 0}%`,
                      transitionDelay: `${(i / cols.length) * 400}ms`,
                    }}
                  />
                </div>
              ))}
              {at !== null && <Tip col={cols[at]} at={(at + 0.5) / cols.length} unit={unit} />}
            </div>
          </div>
          <Under cols={cols} unit={unit} />
        </>
      )}
    </div>
  )
}
