import { useRef, useState, type ReactNode } from "react"
import { Button, Heading, Problem, reason, useDirty } from "./ui"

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
  onDirty,
  onSave,
  onClose,
}: {
  title: string
  steps: Step[]
  isNew: boolean
  changed: boolean
  onDirty: (dirty: boolean) => void
  /** Saves everything; the form closes once it has. */
  onSave: () => Promise<unknown>
  onClose: () => void
}) {
  const [at, setAt] = useState(0)
  const [tried, setTried] = useState(false)
  const [state, setState] = useState<"idle" | "saving">("idle")
  const [error, setError] = useState("")
  const top = useRef<HTMLDivElement>(null)

  useDirty(changed, onDirty)

  // the furthest step that can be opened: everything before it is filled in
  const stuck = steps.findIndex((s) => s.missing)
  const reach = stuck < 0 ? steps.length - 1 : stuck
  const last = at === steps.length - 1
  const go = (to: number) => {
    if (to > reach) return setTried(true)
    setTried(false)
    setError("")
    setAt(to)
    window.scrollTo({ top: 0, behavior: "instant" })
    top.current?.focus({ preventScroll: true })
  }

  const save = async () => {
    setState("saving")
    setError("")
    try {
      await onSave()
      onClose()
    } catch (e) {
      setError(reason(e))
      setState("idle")
    }
  }
  const saving = state === "saving"

  return (
    <div>
      <Heading title={title}>
        <Button
          disabled={saving}
          onClick={() =>
            (!changed || window.confirm("Leave without saving your changes?")) && onClose()
          }
        >
          Cancel
        </Button>
      </Heading>

      <ol className="mt-7 flex flex-wrap gap-2">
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

      <div className="sticky bottom-0 z-20 -mx-2 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/12 bg-white px-2 py-4">
        <Button disabled={at === 0 || saving} onClick={() => go(at - 1)}>
          Back
        </Button>
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Problem>{error || (tried && steps[at].missing)}</Problem>
          {!last && !isNew && stuck < 0 && (
            <Button disabled={!changed || saving} onClick={() => void save()}>
              {saving ? "Saving" : "Save changes"}
            </Button>
          )}
          {last ? (
            <Button solid disabled={saving || (!isNew && !changed)} onClick={() => void save()}>
              {saving ? "Saving" : isNew ? "Publish" : "Save changes"}
            </Button>
          ) : (
            <Button solid disabled={saving} onClick={() => go(at + 1)}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
