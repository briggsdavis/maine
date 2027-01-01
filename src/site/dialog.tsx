import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { setScrollLocked } from "./motion"

/**
 * A box over the page that fades in, and fades out before it goes. Escape and a click outside close
 * it. `children` are given the function that closes it.
 */
export function FadeDialog({
  label,
  onClose,
  mayClose = () => true,
  className = "",
  children,
}: {
  label: string
  /** Called once it has faded out. */
  onClose: () => void
  /** Asked first when Escape or a click outside would close it. */
  mayClose?: () => boolean
  className?: string
  children: (close: () => void) => ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])
  const dismiss = () => mayClose() && close()
  // a press that starts inside, such as selecting text, may end outside without closing it
  const pressed = useRef(false)
  useEffect(() => {
    ref.current!.showModal()
    // one opened over another leaves the page as it found it
    if (document.documentElement.style.overflow === "hidden") return
    setScrollLocked(true)
    return () => setScrollLocked(false)
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-closing={closing || undefined}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      // caught before the browser sees it, as it may close without asking the second time
      onKeyDown={(e) => {
        if (e.key !== "Escape") return
        e.preventDefault()
        e.stopPropagation()
        dismiss()
      }}
      onClose={onClose}
      // the backdrop fades too and says so in the dialog's name; one of the two is enough
      onAnimationEnd={(e) =>
        closing && e.target === e.currentTarget && !e.pseudoElement && onClose()
      }
      onPointerDown={(e) => (pressed.current = e.target === e.currentTarget)}
      onClick={(e) => e.target === e.currentTarget && pressed.current && dismiss()}
      className={`fade-dialog ${className}`}
    >
      {children(close)}
    </dialog>
  )
}
