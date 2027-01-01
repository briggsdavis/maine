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
  const body = useRef<HTMLDivElement>(null)

  // the furthest step that can be opened: everything before it is filled in
  const stuck = steps.findIndex((s) => s.missing)
  const reach = stuck < 0 ? steps.length - 1 : stuck
  const last = at === steps.length - 1
  const go = (to: number) => {
    if (to > reach) return setTried(true)
    setTried(false)
    setError("")
    setAt(to)
    body.current?.closest("[data-scroll]")?.scrollTo({ top: 0, behavior: "instant" })
    body.current?.focus({ preventScroll: true })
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
      top={<Timeline steps={steps} at={at} reach={reach} disabled={saving} onPick={go} />}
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
      <div ref={body} tabIndex={-1} className="outline-none">
        {steps[at].body}
      </div>
    </FormWindow>
  )
}

/** The steps as a line from one side to the other, filled in as far as the form has come. */
function Timeline({
  steps,
  at,
  reach,
  disabled,
  onPick,
}: {
  steps: Step[]
  at: number
  reach: number
  disabled: boolean
  onPick: (step: number) => void
}) {
  return (
    <ol aria-label="Steps" className="flex items-center gap-1.5 max-[360px]:gap-0.5 sm:gap-4">
      {steps.map((s, i) => {
        const here = i === at
        const done = !here && i <= reach && !s.missing
        return (
          <li
            key={s.name}
            className={`flex items-center gap-1.5 max-[360px]:gap-0.5 sm:gap-4 ${i < steps.length - 1 ? "flex-1" : ""}`}
          >
            <button
              type="button"
              aria-current={here ? "step" : undefined}
              disabled={i > reach || disabled}
              onClick={() => onPick(i)}
              className="group flex items-center gap-1.5 rounded-full text-sm sm:gap-2.5 font-semibold disabled:cursor-default"
            >
              <span
                className={`grid h-7 w-7 shrink-0 sm:h-9 sm:w-9 place-items-center rounded-full border-2 transition-colors duration-300 ${
                  here
                    ? "border-g-blue bg-g-blue text-white"
                    : done
                      ? "border-[#1e8e3e] bg-[#1e8e3e] text-white"
                      : "border-black/20 text-black/60"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              {/* phones only have room for the name of the step they are on */}
              <span
                className={`whitespace-nowrap ${here ? "text-[#0b57d0]" : `max-md:sr-only ${i > reach ? "text-black/55" : "group-hover:underline"}`}`}
              >
                {s.name}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className="h-0.5 min-w-1 flex-1 overflow-hidden rounded-full bg-black/12"
              >
                <span
                  className={`block h-full origin-left bg-[#1e8e3e] transition-transform duration-500 ease-out motion-reduce:transition-none ${i < at ? "" : "scale-x-0"}`}
                />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
