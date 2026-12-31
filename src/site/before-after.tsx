import { useEffect, useRef, type PointerEvent, type ReactNode, type Ref } from "react"
import type { Service } from "./catalog"

/** How far along each service's slider was left, so the card and the page always agree. */
const splits: Record<string, number> = {}

const tag =
  "pointer-events-none absolute bottom-3 -skew-x-[10deg] bg-dirt px-3 py-1 text-xs text-cream transition-opacity duration-200"

/**
 * A service's photo, filling its box. With a finished photo it becomes a slider: before on the
 * left, after on the right, dragged from anywhere on the picture. On a card, which is a link, a
 * plain click on the picture still opens the service; the square handle only ever slides. `control` makes it work from the keyboard too, for use
 * outside a link. The outer element is what flies between pages (see MorphLink).
 */
export function ServicePhoto({
  service: s,
  control = false,
  ref,
  className = "",
  children,
  ...props
}: {
  service: Pick<Service, "slug" | "name" | "photo" | "after">
  control?: boolean
  ref?: Ref<HTMLDivElement>
  className?: string
  /** Lies over the photo and flies with it. */
  children?: ReactNode
  "data-morph-card"?: string
  "data-morph-slug"?: string
}) {
  const inner = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLSpanElement>(null)
  // `grab` is how far from the line the handle was taken hold of, so it doesn't jump
  const drag = useRef<{ x: number; grab: number; moved: boolean } | null>(null)
  const start = splits[s.slug] ?? 50

  const set = (to: number) => {
    const v = Math.min(100, Math.max(0, to))
    splits[s.slug] = v
    const el = inner.current!
    el.style.setProperty("--split", `${v}%`)
    el.dataset.side = v < 22 ? "after" : v > 78 ? "before" : "both"
    handle.current?.setAttribute("aria-valuenow", String(Math.round(v)))
  }
  const toPointer = (e: PointerEvent, grab = 0) => {
    const r = inner.current!.getBoundingClientRect()
    set(((e.clientX - grab - r.left) / r.width) * 100)
  }

  // Phones turn a slightly slanted drag into a page scroll, which ends the slide. Once a finger is
  // sliding, the page is held still. React cannot listen this way, so it is done by hand.
  useEffect(() => {
    const el = inner.current
    if (!el) return
    const hold = (e: TouchEvent) => {
      if (drag.current?.moved && e.cancelable) e.preventDefault()
    }
    el.addEventListener("touchmove", hold, { passive: false })
    return () => el.removeEventListener("touchmove", hold)
  }, [s.after?.url])

  const img = "pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
  return (
    <div ref={ref} data-morph className={className} {...props}>
      {!s.after ? (
        <img
          src={s.photo.url}
          loading={control ? "eager" : "lazy"}
          alt={`${s.name} in Pittsburgh`}
          className={img}
        />
      ) : (
        <div
          ref={inner}
          data-side={start < 22 ? "after" : start > 78 ? "before" : "both"}
          className="group/split absolute inset-0 cursor-ew-resize touch-pan-y overflow-hidden [-webkit-touch-callout:none]"
          style={{ "--split": `${start}%` } as React.CSSProperties}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            drag.current = null
            if (e.button !== 0) return
            const h = handle.current!
            const held = h.contains(e.target as Node)
            const r = h.getBoundingClientRect()
            drag.current = {
              x: e.clientX,
              grab: held ? e.clientX - (r.left + r.width / 2) : 0,
              moved: held,
            }
            if (held) e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d || (e.pointerType === "mouse" && !(e.buttons & 1))) return
            if (!d.moved) {
              if (Math.abs(e.clientX - d.x) < 4) return
              d.moved = true
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            toPointer(e, d.grab)
          }}
          onPointerCancel={() => (drag.current = null)}
          onClick={(e) => {
            const dragged = drag.current?.moved
            drag.current = null
            if (dragged) {
              // the end of a drag isn't a click on the card
              e.preventDefault()
              e.stopPropagation()
            } else if (control) toPointer(e as unknown as PointerEvent)
          }}
        >
          <img
            src={s.photo.url}
            loading={control ? "eager" : "lazy"}
            alt={`${s.name} in Pittsburgh, before the work`}
            draggable={false}
            className={img}
          />
          <img
            src={s.after.url}
            loading={control ? "eager" : "lazy"}
            alt={`${s.name} in Pittsburgh, after the work`}
            draggable={false}
            className={img}
            style={{ clipPath: "inset(0 0 0 var(--split))" }}
          />
          <span className={`${tag} left-4 group-data-[side=after]/split:opacity-0`}>
            <span className="inline-block skew-x-[10deg]">Before</span>
          </span>
          <span className={`${tag} right-4 group-data-[side=before]/split:opacity-0`}>
            <span className="inline-block skew-x-[10deg]">After</span>
          </span>
          <span
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-cream"
            style={{ left: "var(--split)" }}
          />
          <span
            ref={handle}
            {...(control && {
              role: "slider",
              tabIndex: 0,
              "aria-label": "Before and after",
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-valuenow": Math.round(start),
            })}
            onKeyDown={(e) => {
              const now = splits[s.slug] ?? 50
              const to = {
                ArrowLeft: now - 5,
                ArrowDown: now - 5,
                ArrowRight: now + 5,
                ArrowUp: now + 5,
                Home: 0,
                End: 100,
              }[e.key]
              if (to === undefined) return
              e.preventDefault()
              set(to)
            }}
            className="absolute top-1/2 grid h-10 w-10 touch-none transition-colors duration-200 before:absolute before:-inset-3 pointer-coarse:h-12 pointer-coarse:w-12 hover:bg-dirt hover:text-cream -translate-x-1/2 -translate-y-1/2 place-items-center border border-dirt bg-cream text-dirt outline-offset-4 outline-cream"
            style={{ left: "var(--split)" }}
          >
            <svg
              viewBox="0 0 22 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="w-8"
              aria-hidden
            >
              <path d="M8.4 1.8 3.2 7l5.2 5.2M13.6 1.8 18.8 7l-5.2 5.2" />
            </svg>
          </span>
        </div>
      )}
      {children}
    </div>
  )
}
