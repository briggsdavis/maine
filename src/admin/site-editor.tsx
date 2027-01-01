import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { Button, Heading, Switch, useDirty } from "./ui"
import { homeSections, type HomeSection } from "../site/content"
import { itemOf, type Item } from "../site/editing"
import type { EditorCommand, EditorOpen, EditorStatus } from "./edit-layer"
import { ItemForm } from "./item-form"

/** The page is laid out at least this wide and scaled to fit, so it looks as it does on a desktop. */
const PAGE_WIDTH = 1280

const idle: EditorStatus = { source: "site-editor", dirty: false, state: "idle" }

type Placed = { id: HomeSection; on: boolean; top: number; bottom: number }

/** Where each section of the framed page is, from the top of the frame, in the frame's own pixels. */
function readSections(doc: Document | null | undefined): Placed[] {
  return [...(doc?.querySelectorAll<HTMLElement>("[data-section]") ?? [])].map((el) => {
    const r = el.getBoundingClientRect()
    return {
      id: el.dataset.section as HomeSection,
      on: el.dataset.on === "true",
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
    }
  })
}

const nameOf = (id: HomeSection) => homeSections.find((s) => s.id === id)!.name

/** How much room a section's name and the switch under it take, and the gap kept above them. */
const ROW = 84
const GAP = 14

type Shown = {
  title: string
  text: string
  address: string
  /** Whether its sections can be switched on and off. */
  sections?: boolean
  /** The list whose things fill the page, and what the button to add one says. */
  adds?: { list: Item["list"]; label: string }
}
const pages = {
  home: {
    title: "Home",
    text: "Click any text, button or photo to change it. Use the switches to show or hide a section.",
    address: "/",
    sections: true,
  },
  area: {
    title: "Service Area",
    text: "Click any text or button to change it. The map is drawn under Service area in the menu.",
    address: "/service-area",
  },
  services: {
    title: "Services",
    text: "Click any text to change it, or a service to open it.",
    address: "/services",
    adds: { list: "services", label: "Add service" },
  },
  work: {
    title: "Past Work",
    text: "Click any text to change it, or a project to open it.",
    address: "/past-work",
    adds: { list: "projects", label: "Add project" },
  },
  faq: {
    title: "FAQ",
    text: "Click any text to change it, or a question to open it.",
    address: "/faq",
    adds: { list: "faqs", label: "Add section" },
  },
  contact: {
    title: "Contact",
    text: "Click any text to change it. Your phone, hours, email and address change on every page.",
    address: "/contact",
  },
} satisfies Record<string, Shown>
export type EditorPage = keyof typeof pages

/** A page of the site in a frame, ready to edit. Home has a switch beside each of its sections. */
export function SiteEditor({
  page,
  onDirty,
  children,
}: {
  page: EditorPage
  onDirty: (dirty: boolean) => void
  /** More buttons, before Save. */
  children?: ReactNode
}) {
  const { title, text, address, sections: switches, adds }: Shown = pages[page]
  const [form, setForm] = useState<Parameters<typeof ItemForm>[0]["item"] | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLUListElement>(null)
  const [status, setStatus] = useState(idle)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [sections, setSections] = useState<Placed[]>([])

  const tell = (command: EditorCommand) =>
    frame.current?.contentWindow?.postMessage(command, window.location.origin)

  useEffect(() => {
    const onMessage = (e: MessageEvent<EditorStatus | EditorOpen>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data?.source === "site-editor") setStatus(e.data)
      if (e.data?.source === "site-editor-open") setForm(itemOf(e.data.id))
    }
    window.addEventListener("message", onMessage)
    tell({ command: "hello" })
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useDirty(status.dirty, onDirty)

  useLayoutEffect(() => {
    const el = stage.current!
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  // the switches follow the page in the frame as it scrolls and changes height
  useEffect(() => {
    if (!switches) return
    let last = ""
    let raf = requestAnimationFrame(function loop() {
      const next = readSections(frame.current?.contentDocument)
      const key = JSON.stringify(next)
      if (key !== last) {
        last = key
        setSections(next)
      }
      raf = requestAnimationFrame(loop)
    })
    return () => cancelAnimationFrame(raf)
  }, [switches])

  const width = Math.max(PAGE_WIDTH, size.w)
  const scale = size.w / width || 1
  const saving = status.state === "saving"

  // turning the wheel over the switches scrolls the page beside them
  useEffect(() => {
    const el = rail.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      frame.current?.contentWindow?.scrollBy({ top: e.deltaY / scale, behavior: "instant" })
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [scale])

  const goTo = (top: number) =>
    frame.current?.contentWindow?.scrollBy({ top: top - 120, behavior: "instant" })

  const toggle = (s: Placed, seen = true) => (
    <Switch
      on={s.on}
      label={`Show ${nameOf(s.id)}`}
      onChange={(on) => tell({ command: "section", id: s.id, on })}
      // reached with the keyboard, a switch brings its section into view
      onFocus={(e) => !seen && e.currentTarget.matches(":focus-visible") && goTo(s.top)}
    />
  )

  return (
    // uses up most of the space a page of the admin leaves around itself, as the page shown is large
    <div className="flex flex-col gap-5 lg:-mx-7 lg:-mb-6 lg:-mt-5 lg:h-[calc(100svh-7.75rem)] lg:min-h-[32rem]">
      <Heading title={title} text={text}>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="mr-2 max-w-xs text-sm empty:hidden">
            {status.state === "error"
              ? status.error
              : status.dirty
                ? "Unsaved changes"
                : status.state === "saved"
                  ? "Saved. Your site is updated."
                  : ""}
          </p>
          {status.dirty && (
            <Button disabled={saving} onClick={() => tell({ command: "discard" })}>
              Discard
            </Button>
          )}
          {children}
          {adds && <Button onClick={() => setForm({ list: adds.list })}>{adds.label}</Button>}
          <Button
            solid
            disabled={!status.dirty || saving}
            onClick={() => tell({ command: "save" })}
          >
            {saving ? "Saving" : "Save"}
          </Button>
        </div>
      </Heading>

      {/* phones have no room beside the page, so the switches fold out above it */}
      {switches && (
        <details className="rounded-2xl border border-black/12 md:hidden">
          <summary className="px-4 py-3 font-semibold">Show or hide sections</summary>
          <ul className="border-t border-black/12">
            {sections.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                {nameOf(s.id)}
                {toggle(s)}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex min-h-0 flex-1 gap-4">
        <div
          ref={stage}
          className="relative h-[60svh] min-w-0 flex-1 overflow-hidden rounded-2xl outline outline-1 outline-black/20 lg:h-auto"
        >
          {size.w > 0 && (
            <iframe
              ref={frame}
              src={`${address}?edit`}
              title={`${title} page, editable`}
              className="absolute left-0 top-0 origin-top-left"
              style={{ width, height: size.h / scale, transform: `scale(${scale})` }}
            />
          )}
        </div>
        {switches && (
          <ul
            ref={rail}
            aria-label="Sections"
            className="relative hidden w-28 shrink-0 overflow-clip md:block"
          >
            {sections.map((s) => {
              const top = s.top * scale
              const bottom = s.bottom * scale
              const seen = bottom > 0 && top < size.h
              // held at the top of the frame while a tall section passes, then carried off with it
              const at = Math.min(Math.max(top, 0) + GAP, bottom - ROW)
              return (
                <li key={s.id}>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 h-px bg-black/15"
                    style={{ transform: `translateY(${top}px)` }}
                  />
                  <div
                    className="absolute inset-x-0 space-y-2"
                    style={{ transform: `translateY(${at}px)` }}
                  >
                    <span
                      className={`block text-sm font-semibold leading-tight transition-opacity ${s.on ? "" : "opacity-60"}`}
                    >
                      {nameOf(s.id)}
                    </span>
                    {toggle(s, seen)}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {form && <ItemForm item={form} onClose={() => setForm(null)} />}
    </div>
  )
}
