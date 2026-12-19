import { play } from "cuelume"
import { useMutation } from "convex/react"
import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { services } from "./data"
import { Button } from "./shell"

type Tone = "light" | "dark"

const fieldCls: Record<Tone, string> = {
  light: "border-red-deep/30 placeholder:text-red-deep/45 focus:border-red-deep",
  dark: "border-cream/35 placeholder:text-cream/55 focus:border-cream",
}

export function Input({ label, tone = "light", ...props }: { label: string; tone?: Tone } & ComponentProps<"input">) {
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

export function Select({
  label,
  tone = "light",
  children,
  ...props
}: { label: string; tone?: Tone; children: ReactNode } & ComponentProps<"select">) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select
        data-cuelume-tap=""
        className={`w-full appearance-none border-b bg-transparent py-3 text-base outline-none transition-colors ${fieldCls[tone]}`}
        {...props}
      >
        {children}
      </select>
    </label>
  )
}

export function Textarea({ label, ...props }: { label: string } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <textarea
        data-cuelume-type=""
        placeholder={label}
        rows={4}
        className={`w-full resize-none border-b bg-transparent py-3 text-base outline-none transition-colors ${fieldCls.light}`}
        {...props}
      />
    </label>
  )
}

export const emptyInspection = { firstName: "", lastName: "", phone: "", address: "", zip: "", service: "" }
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
  const bind = (k: keyof Inspection) => ({
    value: value[k],
    required: true,
    onChange: (e: { target: { value: string } }) => set({ ...value, [k]: e.target.value }),
  })
  return (
    <div className="grid grid-cols-2 gap-x-5">
      <Input tone={tone} label="First name" autoComplete="given-name" {...bind("firstName")} />
      <Input tone={tone} label="Last name" autoComplete="family-name" {...bind("lastName")} />
      <div className="col-span-2">
        <Input tone={tone} label="Phone number" type="tel" autoComplete="tel" {...bind("phone")} />
      </div>
      <Input tone={tone} label="Address" autoComplete="street-address" {...bind("address")} />
      <Input tone={tone} label="Zip code" inputMode="numeric" autoComplete="postal-code" {...bind("zip")} />
      <div className="col-span-2">
        <Select tone={tone} label="Service needed" {...bind("service")}>
          <option value="" disabled className="text-red-deep">
            Service needed
          </option>
          {services.map((s) => (
            <option key={s.slug} value={s.name} className="text-red-deep">
              {s.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  )
}

export function useSubmit<T>(fn: (v: T) => Promise<unknown>) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const submit = async (e: FormEvent, v: T) => {
    e.preventDefault()
    setState("sending")
    try {
      await fn(v)
      setState("sent")
      play("success")
    } catch {
      setState("error")
      play("error")
    }
  }
  return { state, submit, reset: () => setState("idle") }
}

/** The free inspection card on the hero. */
export function InspectionCard() {
  const [v, setV] = useState(emptyInspection)
  const send = useMutation(api.leads.submitInspection)
  const { state, submit } = useSubmit(send)

  return (
    <form
      onSubmit={(e) => void submit(e, v)}
      className="grain w-full max-w-[582px] rounded-sm bg-red-deep/85 p-9 text-cream backdrop-blur-md md:p-11 [&_input]:py-4 [&_input]:text-lg [&_select]:py-4 [&_select]:text-lg"
    >
      {state === "sent" ? (
        <div className="py-10">
          <h2 className="font-display text-3xl">Thank you</h2>
          <p className="mt-3 opacity-80">We will call you within one business day to book your inspection.</p>
        </div>
      ) : (
        <>
          <h2 className="font-display text-3xl leading-tight">Book a free roof inspection</h2>
          <p className="mt-3 text-base opacity-75">Fill out the form and we will call to schedule a visit.</p>
          <div className="mt-4">
            <InspectionFields value={v} set={setV} tone="dark" />
          </div>
          <div className="mt-9 flex items-center justify-between gap-4">
            <Button tone="cream" className="px-8 py-4 text-base" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Request inspection"}
            </Button>
            {state === "error" && <p className="text-sm">Something went wrong. Please call us.</p>}
          </div>
        </>
      )}
    </form>
  )
}
