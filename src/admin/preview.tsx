import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

/**
 * A piece of the site as a computer shows it, scaled down to the room there is. On phones it is
 * shown at the phone's own width, as the site's styles follow the screen.
 */
export function Preview({
  width = 1200,
  className = "",
  children,
}: {
  width?: number
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  useLayoutEffect(() => {
    const el = box.current!
    const measure = () => setRoom(el.clientWidth)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const wide = window.innerWidth < 768 ? room : Math.max(room, width)
  return (
    <div
      ref={box}
      className={`overflow-hidden rounded-2xl border border-black/12 ${className}`}
      // a preview, so its links go nowhere
      onClickCapture={(e) => (e.target as Element).closest("a") && e.preventDefault()}
    >
      {room > 0 && <div style={{ width: wide, zoom: room / wide }}>{children}</div>}
    </div>
  )
}

/** One of several previews, with a title and a line saying where on the site it is. */
export function PreviewPart({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <section className="mt-10 border-t border-black/12 pt-8">
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      <p className="mb-5 mt-1 text-black/65">{text}</p>
      <Preview>{children}</Preview>
    </section>
  )
}

/** Something drawn `width` wide, then shrunk until the whole of it fits in its box. */
export function Fit({
  width,
  className = "",
  children,
}: {
  width: number
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useLayoutEffect(() => {
    const measure = () => {
      const { clientWidth, clientHeight } = box.current!
      setScale(Math.min(1, clientWidth / width, clientHeight / inner.current!.offsetHeight))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(box.current!)
    watch.observe(inner.current!)
    return () => watch.disconnect()
  }, [width])
  return (
    <div ref={box} inert className={`relative overflow-hidden ${className}`}>
      <div
        ref={inner}
        className="absolute left-1/2 top-1/2"
        style={{ width, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
