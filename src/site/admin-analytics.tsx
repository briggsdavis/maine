import { useQuery } from "convex/react"
import gsap from "gsap"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { Locked } from "./admin-contacts"
import { pastWork, services } from "./data"
import { defaultArea, insideArea } from "./map"

const ranges = [7, 30, 90] as const
type Count = { key: string; n: number }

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
function CountUp({ to, run, delay = 0 }: { to: number; run: boolean; delay?: number }) {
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
        if (ref.current) ref.current.textContent = Math.round(at.current.n).toLocaleString("en-US")
      },
    })
    return () => void tween.kill()
  }, [to, run, delay])
  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        0
      </span>
      <span className="sr-only">{to.toLocaleString("en-US")}</span>
    </>
  )
}

function Tile({
  name,
  now,
  before,
  days,
}: {
  name: string
  now: number
  before: number
  days: number
}) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const change = before ? Math.round(((now - before) / before) * 100) : 0
  return (
    <div ref={ref} className="border border-red-deep/25 p-5">
      <h2 className="text-sm">{name}</h2>
      <p className="mt-2 text-4xl font-semibold md:text-5xl">
        <CountUp to={now} run={seen} />
      </p>
      <p className="mt-3 text-sm opacity-80">
        {!before
          ? "Nothing earlier to compare"
          : change
            ? `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}% on the ${days} days before`
            : `Same as the ${days} days before`}
      </p>
    </div>
  )
}

function Card({
  title,
  note,
  className = "",
  children,
}: {
  title: string
  note?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`min-w-0 border border-red-deep/25 p-5 ${className}`}>
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="mt-1 text-sm opacity-80">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

/** Named amounts as bars that fill from the left. */
function Bars({ rows, empty, share }: { rows: Count[]; empty: string; share?: boolean }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const max = Math.max(1, ...rows.map((r) => r.n))
  const total = rows.reduce((sum, r) => sum + r.n, 0)
  return (
    <div ref={ref}>
      {total === 0 ? (
        <p className="text-sm opacity-80">{empty}</p>
      ) : (
        <ul className="space-y-3.5">
          {rows.map((r, i) => (
            <li key={r.key}>
              <div className="flex justify-between gap-4 text-sm">
                <span className="truncate">{r.key}</span>
                <span className="shrink-0">
                  <CountUp to={r.n} run={seen} delay={i * 0.06} />
                  {share && (
                    <span className="opacity-75"> ({Math.round((r.n / total) * 100)}%)</span>
                  )}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 bg-red/10">
                <div
                  className="h-full origin-left bg-red-bright transition-transform duration-1000 ease-out motion-reduce:transition-none"
                  style={{
                    transform: `scaleX(${seen ? r.n / max : 0})`,
                    transitionDelay: `${i * 60}ms`,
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

type Column = { label: string; n: number }

/** Amounts over time as columns that grow from the baseline. Point at one to read it. */
function Columns({ cols, unit, empty }: { cols: Column[]; unit: [string, string]; empty: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(...cols.map((c) => c.n))
  const words = (n: number) => `${n.toLocaleString("en-US")} ${unit[n === 1 ? 0 : 1]}`
  const hot = at === null ? null : cols[at]
  const middle = Math.floor((cols.length - 1) / 2)

  return (
    <div ref={ref}>
      {max === 0 ? (
        <p className="text-sm opacity-80">{empty}</p>
      ) : (
        <>
          <div className="flex gap-3">
            <div className="flex h-44 flex-col justify-between text-right text-xs leading-none tabular-nums opacity-75">
              <span>{max.toLocaleString("en-US")}</span>
              <span>0</span>
            </div>
            <div
              className="relative flex h-44 min-w-0 flex-1 border-b border-t border-b-red-deep/40 border-t-red-deep/15"
              onPointerLeave={() => setAt(null)}
            >
              {cols.map((c, i) => (
                <div
                  key={i}
                  onPointerEnter={() => setAt(i)}
                  onPointerDown={() => setAt(i)}
                  className={`flex min-w-0 flex-1 items-end justify-center ${cols.length > 40 ? "px-[0.5px]" : "px-px"} ${at === i ? "bg-red/10" : ""}`}
                >
                  <div
                    className={`h-full w-full max-w-6 origin-bottom transition-transform duration-700 ease-out motion-reduce:transition-none ${at === i ? "bg-red" : "bg-red-bright"}`}
                    style={{
                      transform: `scaleY(${seen ? c.n / max : 0})`,
                      transitionDelay: `${(i / cols.length) * 500}ms`,
                    }}
                  />
                </div>
              ))}
              {hot && at !== null && (
                <div
                  className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap bg-dirt px-3 py-2 text-sm text-cream"
                  style={{
                    left: `${((at + 0.5) / cols.length) * 100}%`,
                    transform: `translateX(-${((at + 0.5) / cols.length) * 100}%)`,
                  }}
                >
                  <strong>{words(hot.n)}</strong>
                  <br />
                  {hot.label}
                </div>
              )}
            </div>
          </div>
          <div className="mt-2 flex justify-between pl-6 text-xs opacity-75">
            <span>{cols[0].label}</span>
            <span>{cols[middle].label}</span>
            <span>{cols[cols.length - 1].label}</span>
          </div>
          <details className="mt-4 text-sm">
            <summary className="w-fit underline">Show as a table</summary>
            <div className="mt-3 max-h-60 overflow-y-auto overscroll-contain">
              <table className="w-full text-left">
                <tbody>
                  {cols.map((c, i) => (
                    <tr key={i} className="border-b border-red-deep/15">
                      <th className="py-1.5 font-normal">{c.label}</th>
                      <td className="py-1.5 text-right tabular-nums">{words(c.n)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </div>
  )
}

const pageNames: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/services": "Services",
  "/past-work": "Past Work",
  "/service-area": "Service Area",
  "/contact": "Contact",
  "/faq": "FAQ",
}
const pageName = (path: string) => {
  const slug = path.split("/")[2]
  const item = [...services, ...pastWork].find((x) => x.slug === slug)
  return pageNames[path] ?? item?.name ?? path
}

const dayName = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`
/** Today's date in Pittsburgh, which is how the days are counted. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" })

const checkNames: Record<string, string> = {
  inside: "Inside the area",
  outside: "Outside the area",
  missing: "Address not found",
}

/** The site's own numbers: visitors, where they come from, what they read and what they ask for. */
export function Analytics() {
  const [days, setDays] = useState<(typeof ranges)[number]>(30)
  const live = useQuery(api.analytics.report, { days, today: today() })
  // the old numbers stay up while a new range loads, then count on from there
  const [kept, setKept] = useState<{ r: typeof live; days: number }>({ r: live, days })
  if (live !== undefined && live !== kept.r) setKept({ r: live, days })
  const { r } = kept

  const saved = useQuery(api.serviceArea.get)
  const area = saved ?? defaultArea
  const jobs = r?.jobs ?? []
  const inside = jobs.filter((j) => j && insideArea(area, j)).length
  const missing = jobs.filter((j) => !j).length

  return (
    <div className="px-6 py-10 md:px-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[2.1rem] md:text-[4.4rem]">Analytics</h1>
          <p className="mt-3 max-w-xl opacity-80">
            Counted by your own site, with each visitor counted once a day. Only totals are kept,
            never who someone is.
          </p>
        </div>
        <div role="group" aria-label="Dates" className="flex border border-red">
          {ranges.map((d) => (
            <button
              key={d}
              aria-pressed={days === d}
              onClick={() => setDays(d)}
              className={`px-4 py-2.5 text-sm transition-colors ${days === d ? "bg-red text-cream" : "hover:bg-red/10"}`}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {r === null ? (
        <Locked what="Analytics" />
      ) : !r ? (
        <p className="mt-10">Loading</p>
      ) : (
        <div
          className={`mt-10 grid gap-5 transition-opacity md:grid-cols-2 xl:grid-cols-12 ${live === undefined ? "opacity-60" : ""}`}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:col-span-2 xl:col-span-12 xl:grid-cols-4">
            <Tile
              name="Visitors"
              now={r.now.visitors}
              before={r.before.visitors}
              days={kept.days}
            />
            <Tile name="Visits" now={r.now.visits} before={r.before.visits} days={kept.days} />
            <Tile name="Pages viewed" now={r.now.views} before={r.before.views} days={kept.days} />
            <Tile
              name="Contact requests"
              now={r.now.contacts}
              before={r.before.contacts}
              days={kept.days}
            />
          </div>

          <Card title="Visits per day" className="md:col-span-2 xl:col-span-6">
            <Columns
              cols={r.daily.map((d) => ({ label: dayName(d.day), n: d.visits }))}
              unit={["visit", "visits"]}
              empty="No visits in these dates yet."
            />
          </Card>
          <Card title="Contact requests per day" className="md:col-span-2 xl:col-span-6">
            <Columns
              cols={r.daily.map((d) => ({ label: dayName(d.day), n: d.contacts }))}
              unit={["request", "requests"]}
              empty="No contact requests in these dates yet."
            />
          </Card>

          <Card title="What people ask for" className="xl:col-span-4">
            <Bars rows={r.services} empty="No contact requests yet." />
          </Card>
          <Card title="Most viewed pages" className="xl:col-span-4">
            <Bars
              rows={r.pages.map((p) => ({ key: pageName(p.key), n: p.n }))}
              empty="No pages viewed yet."
            />
          </Card>
          <Card title="Where visits come from" className="xl:col-span-4">
            <Bars rows={r.sources} empty="No visits yet." />
          </Card>

          <Card
            title="Job locations"
            note="Contact requests against your current service area"
            className="xl:col-span-4"
          >
            <Bars
              share
              rows={[
                { key: checkNames.inside, n: inside },
                { key: checkNames.outside, n: jobs.length - inside - missing },
                ...(missing ? [{ key: "Address not found", n: missing }] : []),
              ]}
              empty="No jobs with an address yet."
            />
          </Card>
          <Card
            title="Address checks"
            note="Results people got from the service area search"
            className="xl:col-span-4"
          >
            <Bars
              share
              rows={r.checks.map((c) => ({ key: checkNames[c.key] ?? c.key, n: c.n }))}
              empty="No one has checked an address yet."
            />
          </Card>
          <Card
            title="Zip codes searched"
            note="From the service area search"
            className="xl:col-span-4"
          >
            <Bars rows={r.zips} empty="No zip codes searched yet." />
          </Card>

          <Card
            title="Busiest hours"
            note="When visits start, Pittsburgh time"
            className="md:col-span-1 xl:col-span-8"
          >
            <Columns
              cols={Array.from({ length: 24 }, (_, h) => ({
                label: hourName(h),
                n: r.hours.find((x) => Number(x.key) === h)?.n ?? 0,
              }))}
              unit={["visit", "visits"]}
              empty="No visits yet."
            />
          </Card>
          <Card title="Devices" className="xl:col-span-4">
            <Bars share rows={r.devices} empty="No visits yet." />
          </Card>
          {r.capped && (
            <p className="text-sm md:col-span-2 xl:col-span-12">
              There is more data than fits here, so some totals are too low.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
