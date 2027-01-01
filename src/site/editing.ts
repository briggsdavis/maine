/**
 * True only for the copy of a page shown inside the site editor's frame (such as /?edit). That
 * copy holds still: no motion, sounds or custom cursor, and clicks pick things to edit.
 */
export const editing =
  typeof window !== "undefined" &&
  window.self !== window.top &&
  ["/", "/services", "/past-work", "/service-area", "/contact", "/faq"].includes(
    window.location.pathname,
  ) &&
  new URLSearchParams(window.location.search).has("edit")

if (editing) document.documentElement.classList.add("editing")

export type EditKind = "text" | "line" | "button" | "label" | "image" | "item"

/** Marks an element as editable. Adds nothing to the page outside the editor. */
export const edit = (id: string, kind: EditKind = "text") =>
  editing ? { "data-edit": id, "data-kind": kind } : {}

/** Something from one of the admin's lists, or the service area, which opens its form when it is clicked. */
export type Item =
  | { list: "services" | "projects"; id: string }
  | { list: "faqs"; id: string; question?: string }
  /** the map, of which there is only one */
  | { list: "area"; id?: undefined }

/** Marks an element as showing something from a list. */
export const item = (it: Item) =>
  edit([it.list, it.id, it.list === "faqs" && it.question].filter(Boolean).join("/"), "item")
export function itemOf(id: string): Item {
  const [list, itemId, question] = id.split("/")
  if (list === "area") return { list }
  return list === "faqs" ? { list, id: itemId, question } : { list: list as "services", id: itemId }
}

/** Marks a block as not editable here, with the reason shown when it is clicked. */
export const locked = (why: string) => (editing ? { "data-locked": why } : {})
