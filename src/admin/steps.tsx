import { useRef, useState, type ReactNode } from "react"
import { FormWindow } from "./form-dialog"
import { Button, Problem, reason } from "./ui"

export type Step = {
  name: string
  /** What is still missing, if anything. The steps after this one wait for it. */
  missing?: string | false
  body: ReactNode
}

/** A form filled in one step at a time, ending with a look at the result. */
export function Steps({
  title,
  steps,
  isNew,
  changed,
  onSave,
  onClose,
}: {
  title: string
  steps: Step[]
  isNew: boolean
  changed: boolean
  /** Saves everything; the form closes once it has. */
  onSave: () => Promise<unknown>
  onClose: () => void
}) {
  const [at, setAt] = useState(0)
  const [tried, setTried] = useState(false)
  const [state, setState] = useState<"idle" | "saving">("idle")
  const [error, setError] = useState("")
  const top = useRef<HTMLDivElement>(null)

  // the furthest step that can be opened: everything before it is filled in
  const stuck = steps.findIndex((s) => s.missing)
  const reach = stuck < 0 ? steps.length - 1 : stuck
  const last = at === steps.length - 1
  const go = (to: number) => {
    if (to > reach) return setTried(true)
    setTried(false)
    setError("")
    setAt(to)
    top.current?.closest("[data-scroll]")?.scrollTo({ top: 0, behavior: "instant" })
    top.current?.focus({ preventScroll: true })
  }

  const save = async (close: () => void) => {
    setState("saving")
    setError("")
    try {
      await onSave()
      close()
    } catch (e) {
      setError(reason(e))
      setState("idle")
    }
  }
  const saving = state === "saving"

  return (
    <FormWindow
      title={title}
      changed={changed}
      saving={saving}
      onClose={onClose}
      foot={({ close }) => (
        <>
          <Button className="mr-auto" disabled={at === 0 || saving} onClick={() => go(at - 1)}>
            Back
          </Button>
          <Problem>{error || (tried && steps[at].missing)}</Problem>
          {!last && !isNew && stuck < 0 && (
            <Button disabled={!changed || saving} onClick={() => void save(close)}>
              {saving ? "Saving" : "Save changes"}
            </Button>
          )}
          {last ? (
            <Button
              solid
              disabled={saving || (!isNew && !changed)}
              onClick={() => void save(close)}
            >
              {saving ? "Saving" : isNew ? "Publish" : "Save changes"}
            </Button>
          ) : (
            <Button solid disabled={saving} onClick={() => go(at + 1)}>
              Next
            </Button>
          )}
        </>
      )}
    >
      <ol className="flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <li key={s.name}>
            <button
              type="button"
              aria-current={i === at ? "step" : undefined}
              disabled={i > reach || saving}
              onClick={() => go(i)}
              className={`flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors duration-200 disabled:cursor-default ${
                i === at
                  ? "border-g-blue bg-g-blue/10 text-[#0b57d0]"
                  : i > reach
                    ? "border-black/12 text-black/45"
                    : "border-black/20 hover:bg-black/5"
              }`}
            >
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-xs ${i === at ? "bg-g-blue text-white" : i <= reach && !s.missing ? "bg-[#1e8e3e] text-white" : "bg-black/12"}`}
              >
                {i === at || i > reach || s.missing ? i + 1 : "✓"}
              </span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>

      <div ref={top} tabIndex={-1} className="mt-8 outline-none">
        {steps[at].body}
      </div>
    </FormWindow>
  )
}
