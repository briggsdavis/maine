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
