import type { FunctionReturnType } from "convex/server"
import { createContext, useContext, useMemo, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import * as defaults from "../../convex/defaults"
import { useSaved } from "./saved"
import { snapshot } from "./snapshot"

/* The lists kept in the admin: services, projects and questions. */

export type Catalog = NonNullable<FunctionReturnType<typeof api.catalog.get>>
export type Service = Catalog["services"][number]
export type Project = Catalog["projects"][number]
export type FaqSection = Catalog["faqs"][number]
export type Faq = FaqSection["items"][number]

const photo = (path: string) => ({ id: path, url: path })

/** What the site starts with, used if the database cannot be reached at all. */
export const startingCatalog: Catalog = {
  services: defaults.services.map((s) => ({
    ...s,
    id: s.slug as Id<"services">,
    photo: photo(s.photo),
    after: s.after ? photo(s.after) : undefined,
    live: true,
  })),
  projects: defaults.projects.map(({ services, ...p }, i) => ({
    ...p,
    id: p.slug as Id<"projects">,
    services: [],
    serviceNames: services,
    photos: p.photos.map(photo),
    extra: [],
    live: true,
    starred: i < defaults.STARRED_PROJECTS,
  })),
  faqs: defaults.faqGroups.map((g) => ({
    id: g.title as Id<"faqSections">,
    title: g.title,
    items: g.items.map((f) => ({ id: f.q, q: f.q, a: f.a, starred: !!f.starred })),
  })),
}

const CatalogCtx = createContext<Catalog & { ready: boolean }>(null!)
export const useCatalog = () => useContext(CatalogCtx)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { saved, ready } = useSaved(api.catalog.get, "site-catalog", snapshot?.catalog)
  const value = useMemo(() => ({ ...(saved ?? startingCatalog), ready }), [saved, ready])
  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>
}

/** "2026-10" as "October 2026". */
export const monthName = (date: string) => {
  const [y, m] = date.split("-").map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })
}

/** What a project's photo shows, for image search and screen readers. */
export const projectAlt = (p: Pick<Project, "name" | "serviceNames" | "location">) =>
  `${p.name}, ${(p.serviceNames[0] ?? "roof work").toLowerCase()} in ${p.location}, Pittsburgh`
