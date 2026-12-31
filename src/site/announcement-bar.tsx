import { useEffect, useRef, useState } from "react"
import { api } from "../../convex/_generated/api"
import { TLink } from "./motion"
import { useLive } from "./saved"
import { isHeld, hold, onceThisVisit, useTrack } from "./track"

export type BarLook = {
  text: string
  bold: string
  link: string
  textColor: string
  barColor: string
}

/** How an announcement bar looks, on the site and in the admin's previews. */
export function BarView({
  bar: b,
  onOpen,
  onClose,
}: {
  bar: BarLook
  onOpen?: () => void
  onClose?: () => void
}) {
  const at = b.bold ? b.text.indexOf(b.bold) : -1
  return (
    <div
      className="relative flex min-h-10 items-center"
      style={{ background: b.barColor, color: b.textColor }}
    >
      <TLink
        to={b.link}
        onClick={onOpen}
        className="flex-1 px-12 py-2.5 text-center text-[13px] leading-snug underline-offset-4 hover:underline md:text-sm"
      >
        {at < 0 ? (
          b.text
        ) : (
          <>
            {b.text.slice(0, at)}
            <strong className="font-bold">{b.bold}</strong>
            {b.text.slice(at + b.bold.length)}
          </>
        )}
      </TLink>
      <button
        type="button"
        aria-label="Close announcement"
        onClick={onClose}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center transition-opacity duration-300 hover:opacity-60 md:right-2"
      >
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-3 w-3"
          aria-hidden
        >
          <path d="M1 1l10 10M11 1L1 11" />
        </svg>
      </button>
    </div>
  )
}

/**
 * The announcement bar that is switched on, across the top of every page. It slides in and out by
 * way of --bar-h, which also moves the menu and whatever else sits under it (see index.css).
 */
export function AnnouncementBar() {
  const live = useLive(api.marketing.active)?.bar
  const { promoted } = useTrack()
  const [closed, setClosed] = useState(false)
  const [height, setHeight] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  // one that is switched off meanwhile stays drawn while it slides away
  const [bar, setBar] = useState(live)
  if (live && live !== bar) {
    setBar(live)
    if (live.id !== bar?.id) setClosed(isHeld(`bar-${live.id}`))
  }
  const open = !!live && !closed
  const id = bar?.id

  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(() => setHeight(el.offsetHeight))
    watch.observe(el)
    return () => watch.disconnect()
  }, [id])
  useEffect(() => {
    const { style } = document.documentElement
    style.setProperty("--bar-h", `${open ? height : 0}px`)
    return () => void style.removeProperty("--bar-h")
  }, [open, height])
  useEffect(() => {
    if (open && id && onceThisVisit(`bar-${id}`)) promoted("bar", id, "view")
  }, [open, id, promoted])

  if (!bar) return null
  return (
    <div
      ref={box}
      role="region"
      aria-label="Announcement"
      inert={!open}
      data-theme="dark"
      className="fixed inset-x-0 z-[56]"
      style={{ top: `calc(var(--bar-h) - ${height || 200}px)` }}
    >
      <BarView
        bar={bar}
        onOpen={() => promoted("bar", bar.id, "click")}
        onClose={() => {
          hold(`bar-${bar.id}`)
          promoted("bar", bar.id, "close")
          setClosed(true)
        }}
      />
    </div>
  )
}
