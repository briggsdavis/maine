import { useMutation } from "convex/react"
import { useEffect } from "react"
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

/** Notes something in browser storage and gives back what was there. Storage may be blocked. */
function swap(store: "localStorage" | "sessionStorage", key: string, value: string) {
  try {
    const old = window[store].getItem(key)
    window[store].setItem(key, value)
    return old
  } catch {
    return value
  }
}

let counted = ""

export function useTrackViews() {
  const { pathname, key } = useLocation()
  const viewed = useMutation(api.analytics.viewed)
  useEffect(() => {
    // the key also stops React's development double run from counting twice
    if (editing || navigator.webdriver || counted === key + pathname) return
    counted = key + pathname
    const today = new Date().toLocaleDateString("en-CA")
    const last = Number(swap("sessionStorage", "last-active", String(Date.now())) ?? 0)
    void viewed({
      path: pathname.replace(/(.)\/$/, "$1"),
      visit: Date.now() - last > VISIT_GAP,
      visitor: swap("localStorage", "last-counted", today) !== today,
      source: source(),
      device: device(),
    }).catch(() => {})
  }, [pathname, key, viewed])
}
