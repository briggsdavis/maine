import type { Catalog } from "./catalog"
import type { Shape } from "./map"
import type { Region } from "./places"

/** What pages are filled with while they are saved as HTML at build time (see src/prerender.tsx). */
export type Snapshot = {
  content: Record<string, string>
  catalog: Catalog
  area: Shape[] | null
  regions: Region[]
}

/** Null in the browser, where all of this arrives live. */
export let snapshot: Snapshot | null = null
export const setSnapshot = (s: Snapshot) => void (snapshot = s)
