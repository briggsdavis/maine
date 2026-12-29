import { useMutation } from "convex/react"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { contact } from "./data"
import { emptyInspection, Input, InspectionFields, Textarea, useSubmit } from "./forms"
import { FaqSection } from "./home"
import { EchoTitle, usePageMotion } from "./motion"
import { drawings, Plan } from "./plans"
import { Button, EmailLink, InfoGrid, PhoneLink } from "./shell"
import { Testimonials } from "./testimonials"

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
  const message = useSubmit((v: typeof emptyMessage) =>
    sendMessage({ ...v, kind: kind as "emergency" | "general" }),
  )
  const active = kind === "inspection" ? inspection : message

  const bind = (k: keyof typeof emptyMessage) => ({
    value: msg[k],
    onChange: (e: { target: { value: string } }) => setMsg({ ...msg, [k]: e.target.value }),
  })

  return (
    <div ref={root}>
      <div data-theme="dark" className="grain min-h-svh overflow-clip bg-red-bright text-cream">
        <Plan
          drawing={drawings.gableSection}
          onLoad
          className="left-[27vw] top-[3rem] w-[21vw] max-w-[340px]"
        />
        <Plan
          drawing={drawings.truss}
          onLoad
          className="bottom-[2%] left-[2vw] w-[42vw] max-w-[640px]"
        />
        <Plan
          drawing={drawings.elevation}
          onLoad
          className="bottom-[1%] right-[16vw] w-[30vw] max-w-[460px]"
        />
        <div data-leave className="px-6 pb-16 pt-40 md:px-12 md:pb-24 md:pt-48">
          {/* the topic buttons start level with the top of the title, with the form right under them */}
          <div className="grid gap-x-16 gap-y-10 md:grid-cols-2">
            <div>
              <EchoTitle
                text="Contact"
                on="red"
                className="text-[2.625rem] leading-[0.95] md:text-[4.2rem]"
              />
              <p data-reveal className="mt-8 text-lg">
                Book a free inspection, report storm damage or ask us anything. A real person
                answers every message.
              </p>
              <div className="mt-10 md:mt-14">
                <InfoGrid
                  tone="dark"
                  valueClassName="text-[min(0.875rem,3.6vw)] uppercase tracking-[0.08em] md:text-base md:tracking-[0.12em]"
                  items={[
                    {
                      label: "Phone",
                      value: <PhoneLink />,
                      accent: true,
                    },
                    { label: "Hours", value: contact.hours },
                    {
                      label: "Email",
                      value: <EmailLink />,
                      wide: true,
                    },
                    { label: "Office", value: contact.address, wide: true },
                  ]}
                />
              </div>
            </div>

            {/* nudged down to the top of the title's letters, which sit a little inside its line */}
            <div className="md:pt-[11px]">
              <div data-reveal className="grid grid-cols-3 gap-3">
                {types.map((t) => (
                  <button
                    key={t.id}
                    data-cuelume-tap=""
                    onClick={() => {
                      setKind(t.id)
                      inspection.reset()
                      message.reset()
                    }}
                    className={`border border-cream px-1 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] md:px-3 md:text-xs md:tracking-[0.14em] transition-colors duration-500 ${
                      kind === t.id ? "bg-cream text-dirt" : "hover:bg-cream hover:text-dirt"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div data-reveal className="mt-4 flex flex-col bg-red p-6 md:p-9">
                {active.state === "sent" ? (
                  <div>
                    <h2 className="font-display text-[1.575rem]">Thank you</h2>
                    <p className="mt-3">
                      We received your request and will be in touch within one business day.
                    </p>
                  </div>
                ) : (
                  <form
                    className="flex flex-1 flex-col [&>div:first-child]:flex-1 [&>div:first-child]:content-between"
                    onSubmit={(e) =>
                      kind === "inspection"
                        ? void inspection.submit(e, insp)
                        : void message.submit(e, msg)
                    }
                  >
                    {kind === "inspection" ? (
                      <InspectionFields tone="dark" value={insp} set={setInsp} />
                    ) : (
                      <div className="grid grid-cols-2 gap-x-5 gap-y-6">
                        <div className="col-span-2">
                          <Input
                            tone="dark"
                            label="Full name"
                            required
                            autoComplete="name"
                            {...bind("name")}
                          />
                        </div>
                        <Input
                          tone="dark"
                          label="Email"
                          type="email"
                          required
                          autoComplete="email"
                          {...bind("email")}
                        />
                        <Input
                          tone="dark"
                          label="Phone number"
                          type="tel"
                          required={kind === "emergency"}
                          autoComplete="tel"
                          {...bind("phone")}
                        />
                        {kind === "emergency" && (
                          <div className="col-span-2">
                            <Input
                              tone="dark"
                              label="Property address"
                              required
                              autoComplete="street-address"
                              {...bind("address")}
                            />
                          </div>
                        )}
                        <div className="col-span-2">
                          <Textarea
                            tone="dark"
                            label={
                              kind === "emergency" ? "What happened to the roof" : "Your question"
                            }
                            required
                            {...bind("message")}
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex flex-col gap-4 pt-8">
                      <Button
                        tone="cream"
                        className="w-full !justify-between"
                        disabled={active.state === "sending"}
                      >
                        {active.state === "sending" ? "Sending" : "Send"}
                      </Button>
                      {active.state === "error" && (
                        <p className="text-sm">Something went wrong. Please call us.</p>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Testimonials />
      <FaqSection />
    </div>
  )
}
