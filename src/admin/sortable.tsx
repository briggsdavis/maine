import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"

type Box = { left: number; top: number; width: number; height: number }
type Drag = { id: string; from: number; to: number; dx: number; dy: number; dropped: boolean }

const SETTLE = 180

/** Where each box ends up once the one at `from` has moved to `to`. */
function rearranged(boxes: Box[], from: number, to: number): Box[] {
  const order = boxes.map((_, i) => i)
  order.splice(to, 0, ...order.splice(from, 1))
  const column = boxes.every((b) => Math.abs(b.left - boxes[0].left) < 1)
  const out = [...boxes]
  // a grid's places are all one size, but a column's rows can differ, so those are stacked again
  let top = boxes[0].top
  order.forEach((i, place) => {
    if (!column) return void (out[i] = boxes[place])
    out[i] = { ...boxes[i], top }
    const gap = place < boxes.length - 1 ? boxes[place + 1].top - bottom(boxes[place]) : 0
    top += boxes[i].height + gap
  })
  return out
}
const bottom = (b: Box) => b.top + b.height

/**
 * A list or grid whose items are put in order by dragging their handles, with a mouse, a finger or
 * the arrow keys. `children` draws one item and is given its handle to place.
 */
export function Sortable<T extends { id: string }>({
  items,
  nameOf,
  onReorder,
  className,
  children,
}: {
  items: T[]
  nameOf: (item: T) => string
  onReorder: (ids: string[]) => void
  className?: string
  children: (item: T, handle: ReactNode) => ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)
  const boxes = useRef<Box[]>([])
  const stop = useRef<() => void>(undefined)
  const [drag, setDrag] = useState<Drag | null>(null)
  // the new order shows at once, until the saved one catches up
  const [order, setOrder] = useState<string[] | null>(null)
  const [said, setSaid] = useState("")

  const place = new Map(order?.map((id, i) => [id, i]))
  const shown = order
    ? [...items].sort((a, b) => (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity))
    : items
  const saved = items.map((x) => x.id).join()
  useEffect(() => setOrder(null), [saved])
  useEffect(() => () => stop.current?.(), [])

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= shown.length) return
    const ids = shown.map((x) => x.id)
    ids.splice(to, 0, ...ids.splice(from, 1))
    setOrder(ids)
    setSaid(`${nameOf(shown[from])} is now ${to + 1} of ${ids.length}`)
    onReorder(ids)
  }

  const start = (e: React.PointerEvent, from: number) => {
    if (e.button !== 0 || drag) return
    e.preventDefault()
    // inside a window over the admin it is the window's middle that scrolls
    const box = list.current!.closest("[data-scroll]")
    const scroller = box ?? document.scrollingElement!
    const scrolled = () => ({ x: scroller.scrollLeft, y: scroller.scrollTop })
    const at = scrolled()
    boxes.current = Array.from(list.current!.children, (el) => {
      const r = el.getBoundingClientRect()
      return { left: r.left + at.x, top: r.top + at.y, width: r.width, height: r.height }
    })
    const own = boxes.current[from]
    const grabbed = { x: e.clientX + at.x, y: e.clientY + at.y }
    const pointer = { x: e.clientX, y: e.clientY }
    const id = shown[from].id
    let now: Drag = { id, from, to: from, dx: 0, dy: 0, dropped: false }
    setDrag(now)

    // read once a frame, which also keeps it right while the page scrolls under the pointer
    let raf = requestAnimationFrame(function follow() {
      const edge = 90
      const { top, bottom } = box?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }
      if (pointer.y < top + edge) scroller.scrollBy(0, (pointer.y - top - edge) / 6)
      if (pointer.y > bottom - edge) scroller.scrollBy(0, (pointer.y - bottom + edge) / 6)
      const s = scrolled()
      const dx = pointer.x + s.x - grabbed.x
      const dy = pointer.y + s.y - grabbed.y
      const middle = { x: own.left + own.width / 2 + dx, y: own.top + own.height / 2 + dy }
      let to = from
      let nearest = Infinity
      boxes.current.forEach((b, i) => {
        const far = Math.hypot(b.left + b.width / 2 - middle.x, b.top + b.height / 2 - middle.y)
        if (far < nearest) [nearest, to] = [far, i]
      })
      if (dx !== now.dx || dy !== now.dy) setDrag((now = { ...now, dx, dy, to }))
      raf = requestAnimationFrame(follow)
    })
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      pointer.x = ev.clientX
      pointer.y = ev.clientY
    }
    const finish = () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", drop)
      window.removeEventListener("pointercancel", cancel)
    }
    const settle = (to: number) => {
      finish()
      setDrag({ ...now, to, dropped: true })
      const timer = setTimeout(() => {
        setDrag(null)
        move(from, to)
      }, SETTLE)
      stop.current = () => clearTimeout(timer)
    }
    const drop = (ev: PointerEvent) => ev.pointerId === e.pointerId && settle(now.to)
    const cancel = (ev: PointerEvent) => ev.pointerId === e.pointerId && settle(from)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", drop)
    window.addEventListener("pointercancel", cancel)
    stop.current = finish
  }

  const after = drag && rearranged(boxes.current, drag.from, drag.to)
  const styleOf = (i: number) => {
    if (!drag || !after) return undefined
    const own = boxes.current[i]
    const held = i === drag.from && !drag.dropped
    const x = held ? drag.dx : after[i].left - own.left
    const y = held ? drag.dy : after[i].top - own.top
    return {
      transform: `translate(${x}px, ${y}px)`,
      transition: held ? "none" : `transform ${SETTLE}ms ease-out`,
      position: "relative" as const,
      zIndex: i === drag.from ? 10 : undefined,
      boxShadow: i === drag.from ? "0 12px 32px -10px rgb(0 0 0 / 0.35)" : undefined,
    }
  }

  return (
    <>
      <ul ref={list} className={className}>
        {shown.map((item, i) => (
          <li key={item.id} style={styleOf(i)} className="rounded-2xl">
            {children(
              item,
              <Handle
                name={nameOf(item)}
                held={drag?.id === item.id}
                onPointerDown={(e) => start(e, i)}
                onKeyDown={(e) => {
                  const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]
                  if (!by || drag) return
                  e.preventDefault()
                  move(i, i + by)
                }}
              />,
            )}
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {said}
      </p>
    </>
  )
}

function Handle({
  name,
  held,
  ...props
}: { name: string; held: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={`Move ${name}. Drag it, or use the arrow keys.`}
      title="Drag to reorder"
      className={`grid h-9 w-7 shrink-0 touch-none place-items-center rounded-lg text-black/45 transition-colors hover:bg-black/8 hover:text-black ${held ? "cursor-grabbing" : "!cursor-grab"}`}
      {...props}
    >
      <svg viewBox="0 0 10 16" fill="currentColor" className="h-4 w-2.5" aria-hidden>
        {[2, 8, 14].map((y) => (
          <g key={y}>
            <circle cx="2" cy={y} r="1.5" />
            <circle cx="8" cy={y} r="1.5" />
          </g>
        ))}
      </svg>
    </button>
  )
}
