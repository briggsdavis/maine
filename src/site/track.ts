import { useMutation } from "convex/react"
import { useEffect, useMemo } from "react"
import { useLocation } from "react-router"
import { api } from "../../convex/_generated/api"
import { editing } from "./editing"

/*
 * Counts page views for the analytics tab. Only totals are sent and nothing identifies a visitor:
 * the browser itself remembers whether it has been counted today and when it was last active.
 */

const VISIT_GAP = 30 * 60_000

const known: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yahoo\./, "Yahoo"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)nextdoor\.com$/, "Nextdoor"],
  [/(^|\.)yelp\.com$/, "Yelp"],
]

/** Where the visitor came from: a tagged link, else the site that linked here. */
function source() {
  const tagged = new URLSearchParams(window.location.search).get("utm_source")
  if (tagged) return tagged.slice(0, 60)
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, "")
    if (host === window.location.hostname.replace(/^www\./, "")) return "Direct"
    return known.find(([re]) => re.test(host))?.[1] ?? host.slice(0, 60)
  } catch {
    return "Direct"
  }
}

function device() {
  const ua = navigator.userAgent
  // iPads call themselves Macs, but no Mac has a touch screen
  if (/iPad|Android(?!.*Mobile)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
    return "Tablet" as const
  return /Mobi/.test(ua) ? ("Phone" as const) : ("Computer" as const)
}

/* Browser storage may be blocked or full; then nothing is remembered. */
type Store = "localStorage" | "sessionStorage"
function read(store: Store, key: string) {
  try {
    return window[store].getItem(key)
  } catch {
    return null
  }
}
function write(store: Store, key: string, value: string) {
  try {
    window[store].setItem(key, value)
    return true
  } catch {
    return false
  }
}

const WEEK = 7 * 24 * 60 * 60_000
/** Keeps a pop-up or bar away from this visitor for a while. */
export const hold = (what: string, time = WEEK) =>
  void write("localStorage", `hold-${what}`, String(Date.now() + time))
export const isHeld = (what: string) =>
  Number(read("localStorage", `hold-${what}`) ?? 0) > Date.now()

/** True the first time it is asked about something in a visit. */
export function onceThisVisit(what: string) {
  const done = read("sessionStorage", "this-visit")?.split(" ") ?? []
  if (done.includes(what)) return false
  return write("sessionStorage", "this-visit", [...done, what].join(" "))
}

/** Bots and the site editor are not counted. */
const counts = () => !editing && !navigator.webdriver

/** Counts what visitors do: `did` something, once a visit, or an event of a pop-up or bar. */
export function useTrack() {
  const send = useMutation(api.analytics.did)
  const sendPromoted = useMutation(api.analytics.promoted)
  return useMemo(
    () => ({
      did: (what: "services" | "roof-check") => {
        if (counts() && onceThisVisit(what)) void send({ what }).catch(() => {})
      },
      promoted: (
        kind: "popup" | "bar",
        id: string,
        event: "view" | "click" | "close" | "email",
      ) => {
        if (counts()) void sendPromoted({ kind, id, event }).catch(() => {})
      },
    }),
    [send, sendPromoted],
  )
}

let counted = ""

export function useTrackViews() {
  const { pathname, key } = useLocation()
  const viewed = useMutation(api.analytics.viewed)
  const { did } = useTrack()
  useEffect(() => {
    // the key also stops React's development double run from counting twice
    if (!counts() || counted === key + pathname) return
    counted = key + pathname
    const today = new Date().toLocaleDateString("en-CA")
    const visit = Date.now() - Number(read("sessionStorage", "last-active") ?? 0) > VISIT_GAP
    const seen = write("sessionStorage", "last-active", String(Date.now()))
    if (visit) write("sessionStorage", "this-visit", "")
    const visitor = read("localStorage", "last-counted") !== today
    const noted = write("localStorage", "last-counted", today)
    void viewed({
      path: pathname.replace(/(.)\/$/, "$1"),
      visit: visit && seen,
      visitor: visitor && noted,
      source: source(),
      device: device(),
    }).catch(() => {})
    if (/^\/services(\/|$)/.test(pathname)) did("services")
  }, [pathname, key, viewed, did])
}
