import { useEffect, useState } from "react"
import { regionOfZip } from "./places"

/** The houses that stand on the map after an address check, with the size of each picture. */
const houses = {
  brick: { w: 536, h: 587 },
  farmhouse: { w: 684, h: 469 },
  suburban: { w: 669, h: 426 },
  cottage: { w: 672, h: 570 },
}
export type House = keyof typeof houses

const CITY = "City of Pittsburgh"
const others: House[] = ["farmhouse", "suburban", "cottage"]
let turn = Math.floor(Math.random() * others.length)

/** Brick inside the city, by zip code; everywhere else takes turns, so none comes twice in a row. */
export async function pickHouse(zip: string | undefined, region?: string): Promise<House> {
  const where = (zip && (await regionOfZip(zip).catch(() => undefined))) || region
  return where === CITY ? "brick" : others[turn++ % others.length]
}

/** A house that rises up where it stands. */
export function RisingHouse({ house, small = false }: { house: House; small?: boolean }) {
  const { w, h } = houses[house]
  const src = `/images/areas/${house}.webp`
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let here = true
    const img = new Image()
    img.src = src
    img.decode().then(
      () => here && setReady(true),
      () => here && setReady(true),
    )
    return () => void (here = false)
  }, [src])
  const width = small ? 92 : 168
  return (
    <div className="relative" style={{ width, height: (width * h) / w }}>
      {ready && (
        <span className="absolute -inset-x-3 -top-10 bottom-0 overflow-hidden">
          <img
            src={src}
            alt=""
            className="house-up absolute bottom-0 left-3 max-w-none"
            style={{ width }}
          />
        </span>
      )}
    </div>
  )
}
