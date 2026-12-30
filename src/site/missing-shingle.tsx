import { play } from "cuelume"
import gsap from "gsap"
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react"
import { EchoTitle, usePageMotion } from "./motion"
import { Button, LinkButton } from "./shell"

/** The roof photo, and where in it the loose shingle belongs, in the photo's own pixels. */
const ROOF = { w: 1456, h: 816 }
const PIECE = { x: 636, y: 464, w: 228, h: 88 }
const pct = (n: number, of: number) => `${(n / of) * 100}%`

/** The page for an address that does not exist: a roof with one shingle to put back. */
export function MissingShingle() {
  const root = usePageMotion()
  const stage = useRef<HTMLDivElement>(null)
  const piece = useRef<HTMLButtonElement>(null)
  const held = useRef<{ x: number; y: number } | null>(null)
  const [fixed, setFixed] = useState(false)
  const pos = (k: "x" | "y") => Number(gsap.getProperty(piece.current, k))

  // it lies below its gap at first, wherever the gap is on this screen
  useLayoutEffect(() => {
    gsap.set(piece.current, { x: 0, y: 0, rotation: 0 })
    const box = stage.current!.getBoundingClientRect()
    const own = piece.current!.getBoundingClientRect()
    const wide = box.width >= 768
    gsap.set(piece.current, {
      x: wide ? own.width * 1.25 : own.width * 0.12,
      y: Math.min(own.height * 1.7, box.bottom - own.bottom - 110),
      rotation: wide ? 13 : -9,
    })
  }, [])

  const mend = () => {
    if (fixed) return
    held.current = null
    setFixed(true)
    gsap.to(piece.current, { x: 0, y: 0, rotation: 0, duration: 0.35, ease: "back.out(1.4)" })
    play("success", { emphasis: "subtle" })
  }
  const move = (e: PointerEvent) => {
    if (!held.current || fixed) return
    const box = stage.current!.getBoundingClientRect()
    // never out of reach past the picture's edges
    if (e.clientX < box.left || e.clientX > box.right) return
    if (e.clientY < box.top || e.clientY > box.bottom) return
    gsap.set(piece.current, { x: e.clientX - held.current.x, y: e.clientY - held.current.y })
  }
  const drop = () => {
    if (!held.current) return
    held.current = null
    const near = piece.current!.offsetWidth * 0.35
    if (Math.hypot(pos("x"), pos("y")) < near) mend()
    else gsap.to(piece.current, { rotation: 8, duration: 0.3 })
  }

  return (
    <div ref={root} className="overflow-clip">
      <div
        ref={stage}
        data-theme="dark"
        className="relative h-[max(92svh,600px)] overflow-hidden bg-dirt text-cream [container-type:size]"
      >
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            aspectRatio: `${ROOF.w}/${ROOF.h}`,
            width: `max(100cqw, ${(ROOF.w / ROOF.h) * 100}cqh)`,
          }}
        >
          <img src="/images/missing/roof.webp" alt="" className="absolute inset-0 h-full w-full" />
          <button
            ref={piece}
            type="button"
            aria-label={fixed ? "The shingle is back in place" : "Put the loose shingle back"}
            disabled={fixed}
            onPointerDown={(e) => {
              if (fixed || e.button) return
              e.currentTarget.setPointerCapture(e.pointerId)
              held.current = { x: e.clientX - pos("x"), y: e.clientY - pos("y") }
              gsap.to(piece.current, { rotation: 0, duration: 0.25 })
            }}
            onPointerMove={move}
            onPointerUp={drop}
            onPointerCancel={drop}
            // Enter and space, which come without a pointer
            onClick={(e) => !e.detail && mend()}
            onDragStart={(e) => e.preventDefault()}
            className={`absolute z-10 touch-none select-none transition-[filter] duration-500 ${
              fixed
                ? ""
                : "cursor-grab brightness-150 drop-shadow-[0_18px_14px_rgba(0,0,0,0.85)] hover:brightness-[1.7] active:cursor-grabbing"
            }`}
            style={{
              left: pct(PIECE.x, ROOF.w),
              top: pct(PIECE.y, ROOF.h),
              width: pct(PIECE.w, ROOF.w),
              height: pct(PIECE.h, ROOF.h),
            }}
          >
            <img
              src="/images/missing/shingle.webp"
              alt=""
              draggable={false}
              className="pointer-events-none h-full w-full"
            />
          </button>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 via-black/45 to-transparent px-6 pb-20 pt-28 md:px-12 md:pt-36">
          <EchoTitle
            text={fixed ? "Good as new" : "Page not found"}
            on="red"
            className="text-[2.625rem] leading-none md:text-[4.2rem]"
          />
          <p aria-live="polite" className="mt-4 max-w-md text-lg leading-snug">
            {fixed
              ? "The roof is fixed. The page is still missing, but we can take you home."
              : "It must have blown off in a storm. Drag the loose shingle back into its gap."}
          </p>
          <div className="pointer-events-auto mt-6 flex flex-wrap gap-5">
            <LinkButton to="/" tone="cream">
              Back home
            </LinkButton>
            {!fixed && (
              <Button tone="ghost" arrow={false} onClick={mend}>
                Fix it for me
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
