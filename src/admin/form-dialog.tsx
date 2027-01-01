import { useEffect, useState, type ReactNode } from "react"
import { FadeDialog } from "../site/dialog"
import { Button, IconButton, icons, Problem, reason } from "./ui"

/** The room left at the sides of a window. */
const side = "px-5 sm:px-12 lg:px-24"

const sure = () => window.confirm("Leave without saving your changes?")

/**
 * A large window over the admin for creating or editing one thing: its title stays at the top and
 * its buttons at the bottom while the middle scrolls. Closing it with unsaved changes asks first.
 */
export function FormWindow({
  title,
  changed,
  saving,
  short,
  top,
  foot,
  onClose,
  children,
}: {
  title: string
  changed: boolean
  saving: boolean
  /** Only as tall as what is in it, for forms with little to fill in. */
  short?: boolean
  /** Stays in view under the title, such as the steps of a longer form. */
  top?: ReactNode
  /** The buttons along the bottom. `leave` asks first, `close` does not. */
  foot: (buttons: { leave: () => void; close: () => void }) => ReactNode
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (!changed) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [changed])
  const mayClose = () => !saving && (!changed || sure())

  return (
    <FadeDialog
      label={title}
      onClose={onClose}
      mayClose={mayClose}
      className="m-auto max-h-none w-[min(84rem,calc(100vw-3rem))] max-w-none overflow-clip rounded-3xl bg-white p-0 text-[#111] shadow-2xl backdrop:bg-black/50 max-sm:w-screen max-sm:rounded-none"
    >
      {(close) => {
        const leave = () => mayClose() && close()
        return (
          <div
            className={`flex flex-col max-sm:h-dvh ${short ? "max-h-[calc(100dvh-3rem)] max-sm:max-h-none" : "h-[calc(100dvh-3rem)]"}`}
          >
            <div
              className={`flex items-center justify-between gap-4 border-b border-black/12 py-4 ${side}`}
            >
              <h2 className="min-w-0 truncate text-2xl font-bold tracking-tight">{title}</h2>
              <IconButton label="Close" onClick={leave}>
                {icons.close}
              </IconButton>
            </div>
            {top && <div className={`border-b border-black/12 py-4 ${side}`}>{top}</div>}
            <div
              data-scroll
              className={`relative min-h-0 flex-1 overflow-y-auto overscroll-contain py-8 ${side}`}
            >
              {children}
            </div>
            <div
              className={`flex flex-wrap items-center justify-end gap-3 border-t border-black/12 py-4 ${side}`}
            >
              {foot({ leave, close })}
            </div>
          </div>
        )
      }}
    </FadeDialog>
  )
}

/** A window with one form in it, and Cancel and Save along the bottom. */
export function FormDialog({
  missing,
  onSave,
  ready = true,
  ...rest
}: {
  title: string
  changed: boolean
  short?: boolean
  /** What still has to be filled in, shown when Save is pressed. */
  missing?: string | false
  /** False while there is nothing to save yet, which leaves out the Save button. */
  ready?: boolean
  onSave: () => Promise<unknown>
  onClose: () => void
  children: ReactNode
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const save = async (close: () => void) => {
    if (missing) return setError(missing)
    setSaving(true)
    setError("")
    try {
      await onSave()
      close()
    } catch (e) {
      setError(reason(e))
      setSaving(false)
    }
  }
  return (
    <FormWindow
      {...rest}
      saving={saving}
      foot={({ leave, close }) => (
        <>
          <Problem>{error}</Problem>
          <Button disabled={saving} onClick={leave}>
            Cancel
          </Button>
          {ready && (
            <Button solid disabled={saving || !rest.changed} onClick={() => void save(close)}>
              {saving ? "Saving" : "Save"}
            </Button>
          )}
        </>
      )}
    />
  )
}
