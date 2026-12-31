import { useQueries } from "convex/react"
import {
  getFunctionName,
  makeFunctionReference,
  type FunctionReference,
  type FunctionReturnType,
} from "convex/server"
import { useEffect, useMemo, useState } from "react"
import { snapshot } from "./snapshot"

type Query = FunctionReference<"query", "public", Record<string, never>>

function readCache<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null
  } catch {
    return null
  }
}

/**
 * What a query says right now, or null if it failed. Unlike useQuery, which throws, so the site
 * shows whatever happens to the database.
 */
export function useLive<Q extends Query>(query: Q): FunctionReturnType<Q> | null | undefined {
  // `api.x.y` is a new object every time it is written, so go by the name
  const name = getFunctionName(query)
  const queries = useMemo(
    () => ({ it: { query: makeFunctionReference<"query">(name), args: {} } }),
    [name],
  )
  const result = useQueries(queries).it as FunctionReturnType<Q> | Error | undefined
  return result instanceof Error ? null : result
}

/**
 * Something edited in the admin, live from the database. Until it arrives the copy from the last
 * visit is used. `ready` says it has arrived (or is not coming), so a page can be shown without
 * swapping its words afterwards.
 */
export function useSaved<Q extends Query>(
  query: Q,
  key: string,
  /** What to use while pages are saved as HTML. */
  built: FunctionReturnType<Q> | undefined,
): { saved: FunctionReturnType<Q> | null; ready: boolean } {
  const live = useLive(query)
  const [cached] = useState(() =>
    snapshot ? (built ?? null) : readCache<FunctionReturnType<Q>>(key),
  )
  const [waited, setWaited] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setWaited(true), 2500)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!live) return
    try {
      localStorage.setItem(key, JSON.stringify(live))
    } catch {
      // private browsing or full storage: only the head start is lost
    }
  }, [live, key])

  return {
    saved: live ?? cached,
    ready: live !== undefined || !!cached || !!snapshot || waited,
  }
}
