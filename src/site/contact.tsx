import { useMutation } from "convex/react"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { contact } from "./data"
import { emptyInspection, Input, InspectionFields, Textarea, useSubmit } from "./forms"
import { Rise, usePageMotion } from "./motion"
import { Button } from "./shell"

const types = [
  { id: "inspection", label: "Free inspection" },
  { id: "emergency", label: "Emergency repair" },
  { id: "general", label: "General question" },
] as const
type Kind = (typeof types)[number]["id"]

const emptyMessage = { name: "", email: "", phone: "", address: "", message: "" }

export function Contact() {
  const root = usePageMotion()
  const [kind, setKind] = useState<Kind>("inspection")
  const [insp, setInsp] = useState(emptyInspection)
  const [msg, setMsg] = useState(emptyMessage)
  const sendInspection = useMutation(api.leads.submitInspection)
  const sendMessage = useMutation(api.leads.submitMessage)
  const inspection = useSubmit(sendInspection)
  const message = useSubmit((v: typeof emptyMessage) => sendMessage({ ...v, kind: kind as "emergency" | "general" }))
  const active = kind === "inspection" ? inspection : message

  const bind = (k: keyof typeof emptyMessage) => ({
    value: msg[k],
    onChange: (e: { target: { value: string } }) => setMsg({ ...msg, [k]: e.target.value }),
  })

  return (
    <div ref={root} className="px-6 pb-32 pt-40 md:px-12 md:pt-48">
      <div className="grid gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <h1 className="font-display text-[2.625rem] leading-[0.95] md:text-[4.2rem]">
            <Rise>Get in</Rise>
            <Rise>touch</Rise>
          </h1>
          <p data-reveal className="mt-8 max-w-sm text-lg opacity-80">
            Book a free inspection, report storm damage or ask us anything. A real person answers every message.
          </p>
          <dl className="mt-14 space-y-7">
            {[
              ["Phone", <a data-cuelume-tap="" href={`tel:${contact.phone}`}>{contact.phone}</a>],
              ["Email", <a data-cuelume-tap="" href={`mailto:${contact.email}`}>{contact.email}</a>],
              ["Office", contact.address],
              ["Hours", contact.hours],
            ].map(([k, v]) => (
              <div key={k as string} data-reveal className="border-t border-red-deep/20 pt-4">
                <dt className="text-sm opacity-60">{k}</dt>
                <dd className="mt-1 text-xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <div data-reveal className="flex flex-wrap gap-2">
            {types.map((t) => (
              <button
                key={t.id}
                data-cuelume-tap=""
                onClick={() => {
                  setKind(t.id)
                  inspection.reset()
                  message.reset()
                }}
                className={`rounded-full border border-red px-5 py-2.5 text-sm transition-colors duration-500 ${
                  kind === t.id ? "bg-red text-cream" : "hover:bg-red hover:text-cream"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {active.state === "sent" ? (
            <div className="mt-16">
              <h2 className="font-display text-[1.575rem]">Thank you</h2>
              <p className="mt-3 opacity-80">We received your request and will be in touch within one business day.</p>
            </div>
          ) : (
            <form
              data-reveal
              className="mt-10"
              onSubmit={(e) => (kind === "inspection" ? void inspection.submit(e, insp) : void message.submit(e, msg))}
            >
              {kind === "inspection" ? (
                <InspectionFields value={insp} set={setInsp} />
              ) : (
                <div className="grid grid-cols-2 gap-x-5">
                  <div className="col-span-2">
                    <Input label="Full name" required autoComplete="name" {...bind("name")} />
                  </div>
                  <Input label="Email" type="email" required autoComplete="email" {...bind("email")} />
                  <Input label="Phone number" type="tel" required={kind === "emergency"} autoComplete="tel" {...bind("phone")} />
                  {kind === "emergency" && (
                    <div className="col-span-2">
                      <Input label="Property address" required autoComplete="street-address" {...bind("address")} />
                    </div>
                  )}
                  <div className="col-span-2">
                    <Textarea
                      label={kind === "emergency" ? "What happened to the roof" : "Your question"}
                      required
                      {...bind("message")}
                    />
                  </div>
                </div>
              )}
              <div className="mt-10 flex items-center gap-5">
                <Button disabled={active.state === "sending"}>{active.state === "sending" ? "Sending" : "Send"}</Button>
                {active.state === "error" && <p className="text-sm">Something went wrong. Please call us.</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
