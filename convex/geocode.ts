/* Address and zip lookups shared by the visitors' address check and the contacts list. */

export type Spot = { lon: number; lat: number; label: string }

export const AGENT = { "User-Agent": "service-area-map/1.0" }

const DOWNTOWN = { lon: -79.9959, lat: 40.4406 }

/**
 * A bare zip is looked up as one and nothing else, wherever it is, so a far away zip is told it is
 * outside and a made up one is not found. As free text it would match any nearby business with
 * those digits.
 */
export async function findZip(zip: string): Promise<Spot | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search")
  url.searchParams.set("format", "json")
  url.searchParams.set("limit", "1")
  url.searchParams.set("countrycodes", "us")
  url.searchParams.set("postalcode", zip)
  const res = await fetch(url, { headers: AGENT })
  if (!res.ok) throw new Error(`Zip lookup failed: ${res.status}`)
  const [hit] = (await res.json()) as { lat: string; lon: string; display_name: string }[]
  if (!hit?.display_name.startsWith(zip))
    // every 152 zip is Pittsburgh, but those for mailboxes and big offices are on no map
    return zip.startsWith("152") ? { ...DOWNTOWN, label: `Zip ${zip}` } : null
  return { lon: Number(hit.lon), lat: Number(hit.lat), label: `Zip ${zip}` }
}

/** Every match the US Census has for a street address. */
export async function findAddress(address: string): Promise<(Spot & { zip: string })[]> {
  const url = new URL("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress")
  url.searchParams.set("address", address)
  url.searchParams.set("benchmark", "Public_AR_Current")
  url.searchParams.set("format", "json")
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Address lookup failed: ${res.status}`)
  const data = (await res.json()) as {
    result?: {
      addressMatches?: {
        matchedAddress: string
        coordinates: { x: number; y: number }
        addressComponents?: { zip?: string }
      }[]
    }
  }
  return (data.result?.addressMatches ?? []).map((m) => ({
    lon: m.coordinates.x,
    lat: m.coordinates.y,
    label: m.matchedAddress,
    zip: m.addressComponents?.zip ?? "",
  }))
}

/** Finishes an address that names no state or zip: with Pennsylvania if it has a town, else with Pittsburgh. */
export function withCity(q: string) {
  if (
    /\b(pa|oh|wv|md|ny|va|pennsylvania|ohio|virginia|maryland|new york)\W*$|.\b\d{5}(-\d{4})?\W*$/i.test(
      q,
    )
  )
    return q
  return /pittsburgh|,/i.test(q) ? `${q}, PA` : `${q}, Pittsburgh, PA`
}
