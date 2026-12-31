/**
 * True only for the copy of a page shown inside the site editor's frame (such as /?edit). That
 * copy holds still: no motion, sounds or custom cursor, and clicks pick things to edit.
 */
export const editing =
  typeof window !== "undefined" &&
  window.self !== window.top &&
  ["/", "/service-area", "/contact"].includes(window.location.pathname) &&
  new URLSearchParams(window.location.search).has("edit")

if (editing) document.documentElement.classList.add("editing")

export type EditKind = "text" | "line" | "button" | "label" | "image"

/** Marks an element as editable. Adds nothing to the page outside the editor. */
export const edit = (id: string, kind: EditKind = "text") =>
  editing ? { "data-edit": id, "data-kind": kind } : {}

/** Marks a block as not editable here, with the reason shown when it is clicked. */
export const locked = (why: string) => (editing ? { "data-locked": why } : {})
