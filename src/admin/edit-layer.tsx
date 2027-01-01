import { useMutation } from "convex/react"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import { LinkField } from "./link"
import { PhotoDrop, usePhotos, type Photos } from "./photos"
import { Button, Field, reason } from "./ui"
import { useContent, useSections, type HomeSection } from "../site/content"
import type { EditKind } from "../site/editing"

/*
 * The editing half of the site editor, running inside its frame on top of the real page. A
 * clear sheet covers the page and takes every click, which is what keeps links, forms and hover
 * effects asleep; it looks through itself to find what was clicked. The panel around the frame
 * (site-editor.tsx) holds the Save button and talks to this by messages.
 */

export type EditorStatus = {
  source: "site-editor"
  dirty: boolean
  state: "idle" | "saving" | "saved" | "error"
  error?: string
}
/** Sent when something from a list is clicked, for the panel to open its form. */
export type EditorOpen = { source: "site-editor-open"; id: string }
export type EditorCommand =
  | { command: "save" | "discard" | "hello" }
  | { command: "section"; id: HomeSection; on: boolean }

type Point = { x: number; y: number }
type Hit = { el: HTMLElement; id: string; kind: EditKind } | { why: string } | null

const find = (id: string) => document.querySelector<HTMLElement>(`[data-edit="${CSS.escape(id)}"]`)

/** The nearest editable or locked thing under a point, looking down through the page's layers. */
function hitTest({ x, y }: Point, layer: HTMLElement | null): Hit {
  for (const under of document.elementsFromPoint(x, y)) {
    if (layer?.contains(under)) continue
    const el = under.closest<HTMLElement>("[data-edit], [data-edit-for], [data-locked]")
    if (!el) continue
    const id = el.dataset.edit ?? el.dataset.editFor
    if (!id) return { why: el.dataset.locked! }
    const target = find(id)
    if (target) return { el: target, id, kind: (target.dataset.kind ?? "text") as EditKind }
  }
  return null
}

const same = (a: DOMRect | null, b: DOMRect | null) =>
  a === b ||
  (!!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height)

/** Where an editable thing is on screen, kept up to date while the page scrolls or reflows. */
function useRect(id: string | null) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const measure = useCallback(() => {
    const next = (id && find(id)?.getBoundingClientRect()) || null
    setRect((prev) => (same(prev, next) ? prev : next))
  }, [id])
  // after every render, so a box never lags a keystroke behind its text
  useLayoutEffect(measure)
  useEffect(() => {
    if (!id) return
    let raf = requestAnimationFrame(function loop() {
      measure()
      raf = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(raf)
  }, [id, measure])
  return rect
}

export function EditLayer() {
  const { drafts, drop, selected, select } = useContent()
  const { turn } = useSections()
  const layer = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<Hit>(null)
  const [clicked, setClicked] = useState<Point>({ x: 0, y: 0 })
  const [note, setNote] = useState<(Point & { why: string }) | null>(null)
  const photos = usePhotos()
  const hoverId = hover && "id" in hover ? hover.id : null
  const kind = selected ? ((find(selected)?.dataset.kind ?? "text") as EditKind) : null

  const { save, discard } = useSaving(photos)

  useEffect(() => {
    if (!note) return
    const id = setTimeout(() => setNote(null), 3500)
    return () => clearTimeout(id)
  }, [note])

  // the page itself never takes the keyboard, only this layer and its dropdown list
  useEffect(() => {
    const mine = (t: EventTarget | null) => !!layer.current?.contains(t as Node)
    const onFocus = (e: FocusEvent) => {
      if (!mine(e.target)) (e.target as HTMLElement).blur()
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        void save()
      } else if (e.key === "Escape") select(null)
      else if (e.key === "Tab" && !mine(e.target)) e.preventDefault()
    }
    document.addEventListener("focusin", onFocus)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("focusin", onFocus)
      document.removeEventListener("keydown", onKey)
    }
  }, [save, select])

  // closing the tab with unsaved changes asks first
  const dirty = Object.keys(drafts).length > 0
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  useEffect(() => {
    const onMessage = (e: MessageEvent<EditorCommand>) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return
      if (e.data?.command === "save") void save()
      if (e.data?.command === "section") turn(e.data.id, e.data.on)
      if (e.data?.command === "discard") {
        select(null)
        discard()
        drop()
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [save, discard, drop, select, turn])

  const click = (e: ReactPointerEvent) => {
    const at = { x: e.clientX, y: e.clientY }
    const hit = hitTest(at, layer.current)
    if (hit && "id" in hit && hit.kind === "item") {
      const message: EditorOpen = { source: "site-editor-open", id: hit.id }
      window.parent.postMessage(message, window.location.origin)
      setNote(null)
      return select(null)
    }
    setNote(hit && "why" in hit ? { ...at, why: hit.why } : null)
    setClicked(at)
    select(hit && "id" in hit ? hit.id : null)
  }

  return createPortal(
    <div ref={layer} className="admin">
      <div
        className="fixed inset-0 z-[80]"
        style={{ cursor: hoverId ? "pointer" : hover ? "not-allowed" : "default" }}
        onPointerMove={(e) => setHover(hitTest({ x: e.clientX, y: e.clientY }, layer.current))}
        onPointerLeave={() => setHover(null)}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          // keep focus from jumping to the sheet after a text box takes it
          e.preventDefault()
          click(e)
        }}
      />
      {hoverId && hoverId !== selected && <Outline id={hoverId} />}
      {selected && <Outline id={selected} strong />}
      {selected && (kind === "text" || kind === "line") && (
        <InlineText key={selected} id={selected} oneLine={kind === "line"} at={clicked} />
      )}
      {selected && (kind === "button" || kind === "label") && (
        <Popup key={selected} id={selected}>
          <ButtonFields id={selected} hasLink={kind === "button"} done={() => select(null)} />
        </Popup>
      )}
      {selected && kind === "image" && (
        <Popup key={selected} id={selected} at={clicked}>
          <ImageFields id={selected} photos={photos} done={() => select(null)} />
        </Popup>
      )}
      {note && (
        <Floating style={{ left: note.x, top: note.y + 18 }} width={260}>
          <p className="px-4 py-3 text-sm">{note.why}</p>
        </Floating>
      )}
    </div>,
    document.body,
  )
}

/* ---------- saving ---------- */

function useSaving(photos: Photos) {
  const { drafts, drop } = useContent()
  const send = useMutation(api.siteContent.save)
  const [state, setState] = useState<EditorStatus["state"]>("idle")
  const [error, setError] = useState<string>()
  const dirty = Object.keys(drafts).length > 0
  const busy = useRef(false)

  // tell the panel around the frame, now and whenever it asks
  useEffect(() => {
    const tell = () => {
      const status: EditorStatus = { source: "site-editor", dirty, state, error }
      window.parent.postMessage(status, window.location.origin)
    }
    tell()
    const onMessage = (e: MessageEvent<EditorCommand>) =>
      e.origin === window.location.origin && e.data?.command === "hello" && tell()
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [dirty, state, error])

  const save = useCallback(async () => {
    const sending = drafts
    if (busy.current || !Object.keys(sending).length) return
    busy.current = true
    setState("saving")
    setError(undefined)
    try {
      const texts: Record<string, string> = {}
      const images: Record<string, Id<"_storage">> = {}
      for (const [id, value] of Object.entries(sending)) {
        if (photos.isNew(value)) images[id] = (await photos.store(value)) as Id<"_storage">
        else texts[id] = value.trim()
      }
      await send({ texts, images })
      drop(sending)
      setState("saved")
    } catch (e) {
      setState("error")
      setError(reason(e))
    } finally {
      busy.current = false
    }
  }, [drafts, drop, photos, send])

  const discard = useCallback(() => {
    setState("idle")
    setError(undefined)
  }, [])
  return { save, discard }
}

/* ---------- on the page ---------- */

/** A white line beside a blue one, so it shows on any colour and photo. */
function Outline({ id, strong }: { id: string; strong?: boolean }) {
  const rect = useRect(id)
  if (!rect) return null
  // things that run past the screen, like the hero photo, get their outline inside its edge
  const pad = 6
  const left = Math.max(4, rect.left - pad)
  const top = Math.max(4, rect.top - pad)
  const right = Math.min(document.documentElement.clientWidth - 4, rect.right + pad)
  const bottom = Math.min(window.innerHeight - 4, rect.bottom + pad)
  if (right <= left || bottom <= top) return null
  return (
    <div
      className="pointer-events-none fixed z-[81]"
      style={{
        left,
        top,
        width: right - left,
        height: bottom - top,
        boxShadow: strong
          ? "0 0 0 2px #fff, 0 0 0 5px #1a73e8"
          : "0 0 0 1px #fff, 0 0 0 3px #1a73e8",
      }}
    />
  )
}

const COPIED = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStretch",
  "fontStyle",
  "lineHeight",
  "letterSpacing",
  "textTransform",
  "textAlign",
  "color",
  "opacity",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
] as const

/**
 * Typing straight onto the page: a bare text box laid exactly over the text in the same type,
 * while the real text underneath goes clear but keeps reflowing the page with each keystroke.
 */
function InlineText({ id, oneLine, at }: { id: string; oneLine: boolean; at: Point }) {
  const { t, set, select } = useContent()
  const value = t(id)
  const rect = useRect(id)
  const box = useRef<HTMLTextAreaElement>(null)
  const [look, setLook] = useState<CSSProperties>({})

  useLayoutEffect(() => {
    const read = () => {
      const cs = getComputedStyle(find(id)!)
      setLook(Object.fromEntries(COPIED.map((k) => [k, cs[k]])))
    }
    read()
    window.addEventListener("resize", read)
    return () => window.removeEventListener("resize", read)
  }, [id])

  // the cursor goes where the click landed, once the box is in place
  const placed = useRef(false)
  useLayoutEffect(() => {
    const el = box.current
    if (!el || !rect || !look.fontSize || placed.current) return
    placed.current = true
    el.focus({ preventScroll: true })
    const caret = document.caretPositionFromPoint?.(at.x, at.y)
    const offset = caret?.offsetNode === el ? caret.offset : el.value.length
    el.setSelectionRange(offset, offset)
  }, [rect, look, at])

  if (!rect) return null
  return (
    <>
      <style>{`[data-edit="${CSS.escape(id)}"] { -webkit-text-fill-color: transparent }`}</style>
      <textarea
        ref={box}
        aria-label="Edit text"
        value={value}
        rows={1}
        maxLength={5000}
        onChange={(e) => {
          const v = e.target.value
          set(id, oneLine ? v.replace(/\s*\n\s*/g, " ") : v)
        }}
        onKeyDown={(e) => {
          if (oneLine && e.key === "Enter") select(null)
        }}
        // tight line heights let the browser nudge the text up to show the cursor; keep it put
        onScroll={(e) => (e.currentTarget.scrollTop = 0)}
        style={{
          ...look,
          left: rect.left,
          top: rect.top,
          // a hair wider, so rounding never wraps a line the page keeps whole
          width: rect.width + 2,
          height: rect.height,
        }}
        className="fixed z-[82] m-0 resize-none overflow-hidden border-0 bg-transparent outline-none"
      />
    </>
  )
}

/* ---------- panels ---------- */

/** How much the frame is scaled down; popups are scaled back up by it to stay readable. */
const frameScale = () => {
  const f = window.frameElement
  return f ? f.getBoundingClientRect().width / window.innerWidth : 1
}

function Floating({
  style,
  width,
  children,
}: {
  style: CSSProperties
  width: number
  children: ReactNode
}) {
  return (
    <div className="fixed z-[85]" style={style}>
      <div
        style={{ zoom: 1 / frameScale(), width }}
        className="overflow-hidden rounded-2xl border border-black/15 bg-white font-sans text-base font-normal shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)]"
      >
        {children}
      </div>
    </div>
  )
}

/** A small panel beside the thing being edited, or where it was clicked if that is very large. */
function Popup({ id, at, children }: { id: string; at?: Point; children: ReactNode }) {
  const rect = useRect(id)
  const probe = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const b = probe.current?.parentElement?.getBoundingClientRect()
    if (b && (b.width !== size.w || b.height !== size.h)) setSize({ w: b.width, h: b.height })
  })
  // out of the way once the thing it belongs to is scrolled off screen
  if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) return null
  const gap = 16
  const maxX = document.documentElement.clientWidth - size.w - gap
  const maxY = window.innerHeight - size.h - gap
  const below = (at ? at.y : rect.bottom) + gap
  const above = (at ? at.y : rect.top) - gap - size.h
  const left = Math.max(gap, Math.min(maxX, at ? at.x : rect.left))
  const top = Math.max(gap, Math.min(maxY, below > maxY && above > gap ? above : below))
  return (
    <Floating style={{ left, top, visibility: size.h ? "visible" : "hidden" }} width={320}>
      <div ref={probe} className="p-5">
        {children}
      </div>
    </Floating>
  )
}

function ButtonFields({ id, hasLink, done }: { id: string; hasLink: boolean; done: () => void }) {
  const { t, set } = useContent()
  const form = useRef<HTMLFormElement>(null)
  // not autoFocus: the panel is out of sight until it has been measured
  useEffect(() => {
    const input = form.current!.querySelector("input")!
    input.focus({ preventScroll: true })
    input.select()
  }, [])
  return (
    <form
      ref={form}
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        done()
      }}
    >
      <Field
        label="Button text"
        value={t(`${id}.label`)}
        maxLength={500}
        onChange={(v) => set(`${id}.label`, v)}
      />
      {hasLink && (
        <LinkField label="Goes to" value={t(`${id}.to`)} onChange={(to) => set(`${id}.to`, to)} />
      )}
      <Button small solid type="submit">
        Done
      </Button>
    </form>
  )
}

function ImageFields({ id, photos, done }: { id: string; photos: Photos; done: () => void }) {
  const { t, set } = useContent()
  return (
    <div className="space-y-4">
      <img src={t(id)} alt="Current" className="aspect-[16/9] w-full rounded-xl object-cover" />
      <PhotoDrop label="Swap photo" photos={photos} onAdd={([p]) => set(id, p.url)} />
      <Button small onClick={done}>
        Done
      </Button>
    </div>
  )
}
