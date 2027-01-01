import { useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { defaultArea, insideArea } from "../site/map"
import {
  Bars,
  blue,
  Columns,
  decimal,
  green,
  Line,
  Panel,
  percent,
  red,
  Tile,
  whole,
  yellow,
} from "./charts"
import { Icon, type IconName } from "./icons"
import { Card, Heading } from "./ui"

type Report = NonNullable<FunctionReturnType<typeof api.analytics.report>>

const ranges = [7, 30, 90] as const
/** One amount for each of another, or nothing when there are none. */
const per = (a: number, b: number) => (b ? a / b : 0)

const pageNames: Record<string, string> = {
  "/": "Home",
  "/about": "About",
  "/services": "Services",
  "/past-work": "Past Work",
  "/service-area": "Service Area",
  "/contact": "Contact",
  "/faq": "FAQ",
}
const dayName = (d: string) =>
  new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`
/** Today's date in Pittsburgh, which is how the days are counted. */
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" })

const deviceIcons: Record<string, IconName> = {
  Phone: "mobile",
  Tablet: "tablet",
  Computer: "computer",
}
const checkIcons: Record<string, IconName> = {
  inside: "check",
  outside: "cross",
  missing: "question",
}
const checkNames: Record<string, string> = {
  inside: "Inside the area",
  outside: "Outside the area",
  missing: "Address not found",
}

/** The site's own numbers: who comes, what they read and do, and how the marketing does. */
export function Analytics() {
  const [days, setDays] = useState<(typeof ranges)[number]>(30)
  const live = useQuery(api.analytics.report, { days, today: today() })
  // the old numbers stay up while a new range loads, then count on from there
  const [kept, setKept] = useState<{ r: typeof live; days: number }>({ r: live, days })
  if (live !== undefined && live !== kept.r) setKept({ r: live, days })
  const { r } = kept

  return (
    <div>
      <Heading
        title="Analytics"
        text="Counted by your own site, with each visitor counted once a day. Only totals are kept, never who someone is."
      >
        <div role="group" aria-label="Dates" className="flex rounded-full bg-black/6 p-1">
          {ranges.map((d) => (
            <button
              key={d}
              aria-pressed={days === d}
              onClick={() => setDays(d)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${days === d ? "bg-white text-[#0b57d0] shadow" : "text-black/65 hover:text-black"}`}
            >
              {d} days
            </button>
          ))}
        </div>
      </Heading>

      {!r ? (
        <p className="mt-10">Loading</p>
      ) : (
        <div
          className={`transition-opacity duration-300 ${live === undefined ? "opacity-60" : ""}`}
        >
          <Overview r={r} days={kept.days} />
          <Marketing r={r} />
          <More r={r} />
          {r.capped && (
            <p className="mt-6 text-sm">
              There is more data than fits here, so some totals are too low.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

const Title = ({ icon, children }: { icon: IconName; children: string }) => (
  <h2 className="mb-4 mt-12 flex items-center gap-2.5 text-xl font-bold tracking-tight">
    <Icon name={icon} className="h-6 w-6" />
    {children}
  </h2>
)

function Overview({ r, days }: { r: Report; days: number }) {
  const { now, before } = r
  const services = useQuery(api.services.all) ?? []
  const projects = useQuery(api.projects.all) ?? []
  const pageName = (path: string) => {
    const [, list, slug] = path.split("/")
    const items = list === "services" ? services : list === "past-work" ? projects : []
    return pageNames[path] ?? items.find((x) => x.slug === slug)?.name ?? path
  }
  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Tile
          name="Contact inquiries"
          icon="inbox"
          now={now.contacts}
          before={before.contacts}
          days={days}
          color={red}
        />
        <Tile
          name="Page views"
          icon="eye"
          now={now.views}
          before={before.views}
          days={days}
          color={blue}
        />
        <Tile
          name="Visitors"
          icon="people"
          now={now.visitors}
          before={before.visitors}
          days={days}
          color={green}
        />
        <Tile
          name="Pages per visitor"
          icon="pages"
          now={per(now.views, now.visitors)}
          before={per(before.views, before.visitors)}
          days={days}
          color={blue}
          format={decimal}
        />
        <Tile
          name="Contact rate"
          icon="target"
          now={per(now.contacts, now.visitors)}
          before={per(before.contacts, before.visitors)}
          days={days}
          color={yellow}
          format={percent}
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Page views per day" icon="eye" color={blue}>
          <Line
            cols={r.daily.map((d) => ({ label: dayName(d.day), n: d.views }))}
            unit={["page view", "page views"]}
            color={blue}
            empty="No pages viewed in these dates yet."
          />
        </Panel>
        <Panel title="Visitors per day" icon="people" color={green}>
          <Line
            cols={r.daily.map((d) => ({ label: dayName(d.day), n: d.visitors }))}
            unit={["visitor", "visitors"]}
            color={green}
            empty="No visitors in these dates yet."
          />
        </Panel>
      </div>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Pages" icon="pages" color={blue} className="md:row-span-2 xl:row-span-1">
          <div className="-mr-3 max-h-96 overflow-y-auto overscroll-contain pr-3">
            <Bars
              rows={r.pages.map((p) => ({ key: pageName(p.key), n: p.n }))}
              color={blue}
              empty="No pages viewed yet."
            />
          </div>
        </Panel>
        <Panel title="Where visits come from" icon="globe" color={yellow}>
          <Bars rows={r.sources} color={yellow} empty="No visits yet." />
        </Panel>
        <div className="grid gap-4">
          <Panel title="Activity" icon="activity" color={red} note="Each counted once per visit">
            <Bars
              rows={[
                { key: "Browsed services", icon: "hammer", n: r.activity.services },
                { key: "Used the quick roof check", icon: "home", n: r.activity.roofCheck },
                { key: "Submitted a contact form", icon: "mail", n: r.activity.contact },
              ]}
              color={red}
              empty="Nothing yet."
            />
          </Panel>
          <Panel title="Devices" icon="devices" color={green}>
            <Bars
              share
              rows={r.devices.map((d) => ({ ...d, icon: deviceIcons[d.key] }))}
              color={green}
              empty="No visits yet."
            />
          </Panel>
        </div>
      </div>
    </>
  )
}

type Promo = Report["popups"][number]

function Marketing({ r }: { r: Report }) {
  return (
    <>
      <Title icon="window">Pop-ups</Title>
      <Promos
        rows={r.popups}
        name="Pop-up"
        emails
        empty="No pop-up has been seen in these dates."
      />
      <Title icon="bar">Announcement bars</Title>
      <Promos rows={r.bars} name="Bar" empty="No announcement bar has been seen in these dates." />
    </>
  )
}

/** Totals for the pop-ups or bars, then each one, best click rate first. */
function Promos({
  rows,
  name,
  emails,
  empty,
}: {
  rows: Promo[]
  name: string
  emails?: boolean
  empty: string
}) {
  const sum = (key: "views" | "clicks" | "closed" | "emails") =>
    rows.reduce((total, p) => total + p[key], 0)
  if (!rows.length) return <Card className="text-sm text-black/65">{empty}</Card>
  const totals: [string, number, IconName][] = [
    ["Views", sum("views"), "eye"],
    ["Clicks", sum("clicks"), "click"],
    ["Closed", sum("closed"), "cross"],
    ...(emails ? [["Emails", sum("emails"), "mail"] as [string, number, IconName]] : []),
  ]
  const number = "px-3 py-3 text-right tabular-nums"
  return (
    <Card className="!p-0">
      <dl
        className={`grid grid-cols-2 gap-px overflow-hidden rounded-t-2xl bg-black/8 ${emails ? "md:grid-cols-4" : "md:grid-cols-3"}`}
      >
        {totals.map(([label, n, icon]) => (
          <div key={label} className="grow bg-white px-5 py-4 max-md:last:odd:col-span-2">
            <dt className="flex items-center gap-2 text-sm text-black/65">
              <Icon name={icon} className="h-4 w-4" />
              {label}
            </dt>
            <dd className="mt-1 text-2xl font-bold">{whole(n)}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto border-t border-black/8">
        <table className="w-full min-w-[34rem] text-sm">
          <thead className="text-black/65">
            <tr>
              <th className="px-5 py-3 text-left font-normal">{name}, best first</th>
              <th className={`${number} font-normal`}>Views</th>
              <th className={`${number} font-normal`}>Clicks</th>
              <th className={`${number} font-normal`}>Click rate</th>
              <th className={`${number} font-normal last:pr-5`}>Closed</th>
              {emails && <th className={`${number} pr-5 font-normal`}>Emails</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-black/8">
                <th className="max-w-64 truncate px-5 py-3 text-left font-semibold">{p.name}</th>
                <td className={number}>{whole(p.views)}</td>
                <td className={number}>{whole(p.clicks)}</td>
                <td className={`${number} font-semibold`}>{percent(per(p.clicks, p.views))}</td>
                <td className={`${number} last:pr-5`}>{whole(p.closed)}</td>
                {emails && <td className={`${number} pr-5`}>{whole(p.emails)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/** The finer detail, for anyone who scrolls this far. */
function More({ r }: { r: Report }) {
  const area = useQuery(api.serviceArea.get) ?? defaultArea
  const inside = r.jobs.filter((j) => j && insideArea(area, j)).length
  const missing = r.jobs.filter((j) => !j).length
  return (
    <>
      <Title icon="more">More detail</Title>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Contact inquiries per day" icon="inbox" color={red}>
          <Columns
            cols={r.daily.map((d) => ({ label: dayName(d.day), n: d.contacts }))}
            unit={["inquiry", "inquiries"]}
            color={red}
            empty="No contact inquiries in these dates yet."
          />
        </Panel>
        <Panel
          title="Busiest hours"
          icon="clock"
          color={yellow}
          note="When visits start, Pittsburgh time"
        >
          <Columns
            cols={Array.from({ length: 24 }, (_, h) => ({
              label: hourName(h),
              n: r.hours.find((x) => Number(x.key) === h)?.n ?? 0,
            }))}
            unit={["visit", "visits"]}
            color={yellow}
            empty="No visits yet."
          />
        </Panel>
      </div>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <Panel title="What people ask for" icon="question" color={red}>
          <Bars rows={r.services} color={red} empty="No contact inquiries yet." />
        </Panel>
        <Panel
          title="Zip codes searched"
          icon="search"
          color={yellow}
          note="From the service area search"
        >
          <Bars rows={r.zips} color={yellow} empty="No zip codes searched yet." />
        </Panel>
        <Panel
          title="Job locations"
          icon="pin"
          color={green}
          note="Contact inquiries against your current service area"
        >
          <Bars
            share
            rows={[
              { key: checkNames.inside, icon: checkIcons.inside, n: inside },
              {
                key: checkNames.outside,
                icon: checkIcons.outside,
                n: r.jobs.length - inside - missing,
              },
              ...(missing
                ? [{ key: checkNames.missing, icon: checkIcons.missing, n: missing }]
                : []),
            ]}
            color={green}
            empty="No jobs with an address yet."
          />
        </Panel>
        <Panel
          title="Address checks"
          icon="map"
          color={blue}
          note="Results people got from the service area search"
        >
          <Bars
            share
            rows={r.checks.map((c) => ({
              key: checkNames[c.key] ?? c.key,
              n: c.n,
              icon: checkIcons[c.key],
            }))}
            color={blue}
            empty="No one has checked an address yet."
          />
        </Panel>
      </div>
    </>
  )
}
