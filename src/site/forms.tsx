import { play } from "cuelume"
import { useMutation } from "convex/react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { createPortal } from "react-dom"
import { api } from "../../convex/_generated/api"
import { useContent } from "./content"
import { useCatalog } from "./catalog"
import { edit, locked } from "./editing"
import { Button } from "./shell"

type Tone = "light" | "dark"

const fieldCls: Record<Tone, string> = {
  light: "border-red-deep/30 placeholder:text-red-deep/45 focus:border-red-deep",
  dark: "border-cream/50 placeholder:text-cream/80 focus:border-cream",
}

export function Input({
  label,
  tone = "light",
  ...props
}: { label: string; tone?: Tone } & ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        data-cuelume-type=""
        placeholder={label}
        className={`w-full border-b bg-transparent py-3 text-base outline-none transition-colors ${fieldCls[tone]}`}
        {...props}
      />
    </label>
  )
}

/*
 * The browser draws a native <select>'s open list itself, so it can't be styled. This is our own
 * dropdown: a button showing the choice and a boxed arrow, and a list in the brand colours. A
 * hidden required input keeps the browser's "please fill in this field" check.
 */
export function Dropdown({
  label,
  tone = "light",
  value,
  options,
  onChange,
  required,
}: {
  label: string
  tone?: Tone
  value: string
  options: string[]
  onChange: (v: string) => void
  required?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState<{ left: number; width: number; top?: number; bottom?: number }>({
    left: 0,
    width: 0,
  })
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const listRef = useRef<HTMLUListElement>(null)

  // the list lives in <body> (the page's sections would otherwise paint over it), so it follows
  // the button while open, below it or above it, whichever side has room
  const place = () => {
    const r = button.current!.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    const up = below < 300 && r.top > below
    setBox(
      up
        ? { left: r.left, width: r.width, bottom: window.innerHeight - r.top + 8 }
        : { left: r.left, width: r.width, top: r.bottom + 8 },
    )
  }
  useEffect(() => {
    if (!open) return
    let raf = 0
    const follow = () => {
      place()
      raf = requestAnimationFrame(follow)
    }
    follow()
    const away = (e: PointerEvent) =>
      !root.current?.contains(e.target as Node) &&
      !listRef.current?.contains(e.target as Node) &&
      setOpen(false)
    document.addEventListener("pointerdown", away)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener("pointerdown", away)
    }
  }, [open])

  const show = () => {
    place()
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const choose = (v: string) => {
    onChange(v)
    setOpen(false)
    button.current?.focus()
  }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault()
        show()
      }
      return
    }
    if (e.key === "Escape") setOpen(false)
    else if (e.key === "ArrowDown") setActive((i) => Math.min(options.length - 1, i + 1))
    else if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1))
    else if (e.key === "Enter" || e.key === " ") choose(options[active])
    else if (e.key === "Tab") setOpen(false)
    else return
    e.preventDefault()
  }

  const list =
    tone === "dark"
      ? "border-cream/40 bg-red-deep text-cream"
      : "border-red-deep/30 bg-cream text-red-deep"
  const hover = tone === "dark" ? "bg-cream text-red-deep" : "bg-red-bright text-cream"
  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        data-field=""
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={value ? `${label}: ${value}` : label}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={`group flex w-full items-center justify-between gap-4 border-b bg-transparent py-3 text-left text-base outline-none transition-colors ${fieldCls[tone]}`}
      >
        <span className={value ? "" : tone === "dark" ? "opacity-80" : "opacity-55"}>
          {value || label}
        </span>
        <span
          aria-hidden
          className="grid h-7 w-7 shrink-0 place-items-center border border-current transition-colors duration-300 group-hover:bg-current/10"
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.4"
            className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 0v9M1.6 5 6 9.4 10.4 5" />
          </svg>
        </span>
      </button>
      <input
        tabIndex={-1}
        aria-hidden
        required={required}
        value={value}
        onChange={() => {}}
        onFocus={() => button.current?.focus()}
        className="pointer-events-none absolute bottom-0 left-4 h-px w-px opacity-0"
      />
      {typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listRef}
            id={id}
            role="listbox"
            aria-label={label}
            style={box}
            className={`fixed z-[90] max-h-72 overflow-y-auto border py-1 shadow-[0_14px_30px_-14px_rgba(76,28,15,0.6)] transition-[opacity,transform] duration-200 ${list} ${
              box.bottom !== undefined ? "origin-bottom" : "origin-top"
            } ${open ? "scale-y-100 opacity-100" : "pointer-events-none invisible scale-y-95 opacity-0"}`}
          >
            {options.map((o, i) => (
              <li
                key={o}
                role="option"
                aria-selected={o === value}
                data-cuelume-tap=""
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(o)}
                className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm transition-colors duration-200 ${
                  i === active ? hover : ""
                }`}
              >
                {o}
                {o === value && (
                  <span className="text-[11px] uppercase tracking-[0.2em] opacity-70">
                    Selected
                  </span>
                )}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  )
}

export function Textarea({
  label,
  tone = "light",
  ...props
}: { label: string; tone?: Tone } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <textarea
        data-cuelume-type=""
        placeholder={label}
        rows={4}
        className={`w-full resize-none border-b bg-transparent py-3 text-base outline-none transition-colors ${fieldCls[tone]}`}
        {...props}
      />
    </label>
  )
}

export const emptyInspection = {
  firstName: "",
  lastName: "",
  phone: "",
  address: "",
  zip: "",
  service: "",
}
export type Inspection = typeof emptyInspection

export function InspectionFields({
  value,
  set,
  tone = "light",
}: {
  value: Inspection
  set: (v: Inspection) => void
  tone?: Tone
}) {
  const { services } = useCatalog()
  const bind = (k: keyof Inspection) => ({
    value: value[k],
    required: true,
    onChange: (e: { target: { value: string } }) => set({ ...value, [k]: e.target.value }),
  })
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-6">
      <Input tone={tone} label="First name" autoComplete="given-name" {...bind("firstName")} />
      <Input tone={tone} label="Last name" autoComplete="family-name" {...bind("lastName")} />
      <div className="col-span-2">
        <Input tone={tone} label="Phone number" type="tel" autoComplete="tel" {...bind("phone")} />
      </div>
      <Input tone={tone} label="Address" autoComplete="street-address" {...bind("address")} />
      <Input
        tone={tone}
        label="Zip code"
        inputMode="numeric"
        autoComplete="postal-code"
        {...bind("zip")}
      />
      <div className="col-span-2">
        <Dropdown
          tone={tone}
          label="Service needed"
          required
          value={value.service}
          options={services.map((x) => x.name)}
          onChange={(service) => set({ ...value, service })}
        />
      </div>
    </div>
  )
}

export function useSubmit<T>(fn: (v: T) => Promise<unknown>) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const submit = async (e: FormEvent, v: T) => {
    e.preventDefault()
    setState("sending")
    // the same ding as a found address inside the service area, as soon as the form goes
    play("success", { emphasis: "subtle" })
    try {
      await fn(v)
      setState("sent")
    } catch {
      setState("error")
      play("error")
    }
  }
  return { state, submit, reset: () => setState("idle") }
}

/** The free inspection card on the hero. No paper grain here: it would dull the bright red. */
export function InspectionCard() {
  const [v, setV] = useState(emptyInspection)
  const send = useMutation(api.leads.submitInspection)
  const { state, submit } = useSubmit(send)
  const { t } = useContent()

  return (
    <form
      {...locked("The form's fields are fixed. Its title, text and button can be edited.")}
      onSubmit={(e) => void submit(e, v)}
      className="flex w-full max-w-[582px] flex-col bg-red-bright p-6 text-cream sm:p-9 md:min-h-[min(680px,calc(100svh-13rem))] md:p-11 [&_[data-field]>span]:opacity-100 [&_[data-field]]:border-cream/60 [&_[data-field]]:py-4 [&_[data-field]]:text-lg [&_input]:border-cream/60 [&_input]:py-4 [&_input]:text-lg [&_input]:placeholder:text-cream"
    >
      {state === "sent" ? (
        <div className="py-10">
          <h2 className="font-display text-3xl">Thank you</h2>
          <p className="mt-3 whitespace-pre-line">{t("home.form.text")}</p>
        </div>
      ) : (
        <>
          <h2
            {...edit("home.form.title")}
            className="whitespace-pre-line font-display text-3xl leading-tight"
          >
            {t("home.form.title")}
          </h2>
          <p {...edit("home.form.text")} className="mt-3 whitespace-pre-line text-lg">
            {t("home.form.text")}
          </p>
          {/* the fields spread out to fill the card's height */}
          <div className="mt-4 flex flex-1 flex-col [&>div]:flex-1 [&>div]:content-between">
            <InspectionFields value={v} set={setV} tone="dark" />
          </div>
          <div className="mt-9 flex flex-col gap-4">
            <Button
              tone="cream"
              className="w-full !justify-between whitespace-nowrap max-sm:tracking-[0.12em]"
              disabled={state === "sending"}
              {...edit("home.form.button", "label")}
            >
              {state === "sending" ? "Sending" : t("home.form.button.label")}
            </Button>
            {state === "error" && <p className="text-sm">Something went wrong. Please call us.</p>}
          </div>
        </>
      )}
    </form>
  )
}
