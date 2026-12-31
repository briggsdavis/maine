import { ConvexError } from "convex/values"
import { useEffect, useState, type ComponentProps, type ReactNode } from "react"
import { FadeDialog } from "../site/dialog"

/** The space between the admin and the edges of the screen, the same on both sides. */
export const margin = "px-6 md:px-12"

/** What to tell someone when saving fails: the reason if the database gave one. */
export const reason = (e: unknown) =>
  e instanceof ConvexError ? String(e.data) : "Could not save. Please try again."

/* ---------- buttons ---------- */

type Look = "solid" | "danger" | "plain"
const looks: Record<Look, string> = {
  solid:
    "border-g-blue bg-g-blue text-white hover:border-[#1558b0] hover:bg-[#1558b0] disabled:border-transparent disabled:bg-black/8 disabled:text-black/45",
  danger: "border-[#d93025] bg-[#d93025] text-white hover:border-[#a50e0e] hover:bg-[#a50e0e]",
  plain:
    "border-black/20 bg-white text-[#111] hover:bg-g-blue/8 hover:border-g-blue disabled:border-black/12 disabled:bg-white disabled:text-black/45",
}

export const buttonClass = (look: Look = "plain", small = false) =>
  `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border font-semibold transition-colors duration-200 disabled:cursor-default ${
    small ? "h-9 px-4 text-sm" : "h-11 px-6 text-sm"
  } ${looks[look]}`

export function Button({
  solid,
  danger,
  small,
  className = "",
  ...props
}: { solid?: boolean; danger?: boolean; small?: boolean } & ComponentProps<"button">) {
  const look = solid ? "solid" : danger ? "danger" : "plain"
  return <button type="button" className={`${buttonClass(look, small)} ${className}`} {...props} />
}

/** A round button holding only a picture, named for screen readers and on hover. */
export function IconButton({
  label,
  className = "",
  children,
  ...props
}: { label: string } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-200 hover:bg-black/8 disabled:cursor-default disabled:opacity-35 ${className}`}
      {...props}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  )
}

export const icons = {
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  remove: <path d="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
}

/** An on and off switch: green when on. */
export function Switch({
  on,
  label,
  onChange,
  ...props
}: { on: boolean; label: string; onChange: (on: boolean) => void } & Omit<
  ComponentProps<"button">,
  "onChange"
>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-g-green" : "bg-black/35"}`}
      {...props}
    >
      <span
        className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-300 ${on ? "translate-x-5" : ""}`}
      />
    </button>
  )
}

export function Star({ on, className = "h-6 w-6" }: { on: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      strokeWidth="1.8"
      strokeLinejoin="round"
      className={`transition-colors duration-200 ${on ? "fill-g-yellow stroke-[#e29a00]" : "fill-none stroke-black/50"} ${className}`}
      aria-hidden
    >
      <path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5l-4.7-4.6 6.5-.9z" />
    </svg>
  )
}

export function StarButton({
  on,
  label,
  onChange,
}: {
  on: boolean
  label: string
  onChange: (on: boolean) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => onChange(!on)}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-200 hover:bg-g-yellow/20"
    >
      <Star on={on} />
    </button>
  )
}

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden
      className={`h-3 w-3 ${className}`}
    >
      <path d="M1.5 4l4.5 4.5L10.5 4" />
    </svg>
  )
}

/* ---------- layout ---------- */

/** The name of a page in the admin, a line about it, and its buttons on the right. */
export function Heading({
  title,
  text,
  children,
}: {
  title: string
  text?: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-black/65">{text}</p>}
      </div>
      {children}
    </div>
  )
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-2xl border border-black/12 bg-white p-5 ${className}`}>
      {children}
    </div>
  )
}

/** Shown in place of private data where the admin has not been opened up. */
export function Locked({ what }: { what: string }) {
  return (
    <Card className="mt-10 max-w-xl">
      {what} are locked here. This admin has no login yet, so private details stay hidden until one
      is added.
    </Card>
  )
}

/** Something that went wrong, read out to screen readers too. */
export function Problem({ children }: { children?: ReactNode }) {
  return (
    <p role="alert" className="text-sm font-semibold text-[#c5221f] empty:hidden">
      {children}
    </p>
  )
}

/* ---------- form fields ---------- */

export const inputClass =
  "block w-full rounded-xl border border-black/25 bg-white px-3.5 py-2.5 text-base outline-none transition-colors placeholder:text-black/45 focus:border-g-blue focus:ring-1 focus:ring-g-blue"

function Labelled({
  label,
  hint,
  children,
}: {
  label: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="block text-sm text-black/60">{hint}</span>}
      <span className="mt-1.5 block">{children}</span>
    </label>
  )
}

type FieldProps = {
  label: string
  hint?: ReactNode
  value: string
  onChange: (value: string) => void
}

export function Field({
  label,
  hint,
  onChange,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "onChange">) {
  return (
    <Labelled label={label} hint={hint}>
      <input className={inputClass} onChange={(e) => onChange(e.target.value)} {...props} />
    </Labelled>
  )
}

/** A box for longer text that grows as it is typed in. */
export function TextArea({
  label,
  hint,
  onChange,
  ...props
}: FieldProps & Omit<ComponentProps<"textarea">, "onChange">) {
  return (
    <Labelled label={label} hint={hint}>
      <textarea
        rows={3}
        className={`${inputClass} resize-y [field-sizing:content] min-h-24`}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </Labelled>
  )
}

export function Select({
  label,
  hint,
  onChange,
  children,
  ...props
}: FieldProps & Omit<ComponentProps<"select">, "onChange">) {
  return (
    <Labelled label={label} hint={hint}>
      <span className="relative block">
        <select
          className={`${inputClass} appearance-none truncate !pr-9`}
          onChange={(e) => onChange(e.target.value)}
          {...props}
        >
          {children}
        </select>
        <Chevron className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
      </span>
    </Labelled>
  )
}

/* ---------- asking first ---------- */

/** A bin button that asks before it deletes. */
export function DeleteButton({
  what,
  warning = "This cannot be undone.",
  onDelete,
}: {
  /** What is being deleted, such as its title. */
  what: string
  warning?: string
  onDelete: () => Promise<unknown>
}) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <IconButton
        label={`Delete ${what}`}
        onClick={() => setAsking(true)}
        className="hover:!bg-g-red/12 hover:text-[#c5221f]"
      >
        {icons.remove}
      </IconButton>
      {asking && (
        <Ask what={what} warning={warning} onDelete={onDelete} onClose={() => setAsking(false)} />
      )}
    </>
  )
}

function Ask({
  what,
  warning,
  onDelete,
  onClose,
}: {
  what: string
  warning: string
  onDelete: () => Promise<unknown>
  onClose: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  return (
    <FadeDialog
      label={`Delete ${what}?`}
      onClose={onClose}
      className="m-auto w-[min(26rem,calc(100vw-3rem))] rounded-3xl bg-white p-0 text-[#111] shadow-2xl backdrop:bg-black/45"
    >
      {(close) => (
        <div className="p-7">
          <h2 className="break-words text-xl font-bold">Delete {what}?</h2>
          <p className="mt-2 text-black/65">{warning}</p>
          <Problem>{error}</Problem>
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={close}>Keep it</Button>
            <Button
              danger
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  await onDelete()
                  close()
                } catch (e) {
                  setError(reason(e))
                  setBusy(false)
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      )}
    </FadeDialog>
  )
}

/* ---------- a form on a page of its own ---------- */

/** Tells the menu whether there is something unsaved for as long as this is on screen. */
export function useDirty(dirty: boolean, onDirty: (dirty: boolean) => void) {
  useEffect(() => {
    onDirty(dirty)
    return () => onDirty(false)
  }, [dirty, onDirty])
}

/** A page for creating or editing one thing, with Cancel and Save beside its title. */
export function FormPage({
  title,
  changed,
  missing,
  onDirty,
  onSave,
  onClose,
  children,
}: {
  title: string
  changed: boolean
  /** What still has to be filled in, shown when Save is pressed. */
  missing: string | false
  onDirty: (dirty: boolean) => void
  onSave: () => Promise<unknown>
  onClose: () => void
  children: ReactNode
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  useDirty(changed, onDirty)
  return (
    <div>
      <Heading title={title}>
        <div className="flex flex-wrap items-center gap-3">
          <Problem>{error}</Problem>
          <Button
            disabled={saving}
            onClick={() =>
              (!changed || window.confirm("Leave without saving your changes?")) && onClose()
            }
          >
            Cancel
          </Button>
          <Button
            solid
            disabled={saving || !changed}
            onClick={async () => {
              if (missing) return setError(missing)
              setSaving(true)
              setError("")
              try {
                await onSave()
                onClose()
              } catch (e) {
                setError(reason(e))
                setSaving(false)
              }
            }}
          >
            {saving ? "Saving" : "Save"}
          </Button>
        </div>
      </Heading>
      <div className="mt-8">{children}</div>
    </div>
  )
}
