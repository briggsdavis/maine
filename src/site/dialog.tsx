import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { setScrollLocked } from "./motion"

/**
 * A box over the page that fades in, and fades out before it goes. Escape and a click outside close
 * it. `children` are given the function that closes it.
 */
export function FadeDialog({
  label,
  onClose,
  className = "",
  children,
}: {
  label: string
  /** Called once it has faded out. */
  onClose: () => void
  className?: string
  children: (close: () => void) => ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])
  useEffect(() => {
    ref.current!.showModal()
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
        close()
      }}
      // browsers may close it without asking the second time Escape is pressed
      onClose={onClose}
      // the backdrop fades too and says so in the dialog's name; one of the two is enough
      onAnimationEnd={(e) =>
        closing && e.target === e.currentTarget && !e.pseudoElement && onClose()
      }
      onClick={(e) => e.target === e.currentTarget && close()}
      className={`fade-dialog ${className}`}
    >
      {children(close)}
    </dialog>
  )
}
