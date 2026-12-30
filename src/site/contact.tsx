import { useMutation } from "convex/react"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { contact } from "./data"
import { FormHouse } from "./form-house"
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

const phoneDone = (v: string) => v.replace(/\D/g, "").length >= 10
const some = (v: string) => v.trim().length > 1
/** Which fields of the form are filled in. */
const parts = {
  inspection: (v: typeof emptyInspection) => [
    some(v.firstName),
    some(v.lastName),
    phoneDone(v.phone),
    v.address.trim().length > 4,
    /^\d{5}(-\d{4})?$/.test(v.zip.trim()),
    !!v.service,
  ],
  message: (v: typeof emptyMessage, emergency: boolean) => [
    some(v.name),
    /^\S+@\S+\.\S+$/.test(v.email.trim()),
    phoneDone(v.phone),
    ...(emergency ? [v.address.trim().length > 4] : []),
    v.message.trim().length > 4,
  ],
}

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

  const filled =
    kind === "inspection" ? parts.inspection(insp) : parts.message(msg, kind === "emergency")
  const done = filled.filter(Boolean).length
  // the house appears beside the form at the first letter, and stays
  const typed = Object.values(kind === "inspection" ? insp : msg).some(Boolean)
  const [started, setStarted] = useState(false)
  if (typed && !started) setStarted(true)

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
          <div
            data-started={started}
            className="contact-columns grid md:grid-cols-2 md:grid-rows-[auto_auto_1fr] xl:grid-rows-[auto_1fr] max-xl:md:gap-x-16"
          >
            <div className="min-w-0 max-md:mb-10 md:row-span-full">
              <EchoTitle
                text="Contact"
                on="red"
                className="text-[2.625rem] leading-[0.95] md:text-[3.6rem] lg:text-[4.2rem]"
              />
              <p data-reveal className="mt-8 text-lg">
                Book a free roof inspection in Pittsburgh, report storm damage or ask us anything. A
                real person answers every message.
              </p>
              <div className="mt-10 md:mt-14">
                <InfoGrid
                  tone="dark"
                  valueClassName="[&>a]:whitespace-nowrap xl:max-2xl:!text-[15px] xl:max-2xl:!tracking-[0.03em] text-[min(0.875rem,3.6vw)] uppercase tracking-[0.08em] md:text-base md:tracking-[0.12em]"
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
            <div className="min-w-0 md:col-start-2 md:pt-[11px]">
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
            </div>
            {/* above the form, or on wide screens in a column of its own, which opens once typing
                starts. There it is always exactly as tall as the form beside it */}
            <div data-started={started} className="contact-house relative mt-4 md:col-start-2">
              <FormHouse
                kind={kind}
                done={done}
                sent={active.state === "sent"}
                className="max-xl:aspect-[5/4] xl:!absolute xl:inset-y-0 xl:left-0 xl:w-[var(--third)]"
              />
            </div>
            <div className="contact-form mt-4 flex min-w-0 flex-col self-start md:col-start-2">
              {/* as tall for every topic, and once sent, so nothing beside it moves */}
              <div
                data-reveal
                className="flex flex-1 flex-col bg-red p-6 md:p-9 xl:min-h-[35.5rem]"
              >
                <Progress
                  done={active.state === "sent" ? filled.length : done}
                  of={filled.length}
                />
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

/** How far along the form is. The first fields move it the most, so the end soon feels close. */
function Progress({ done, of }: { done: number; of: number }) {
  // with six fields: 1.4, 2.7, 3.8, 4.8, 5.6 and 6 sixths
  const full = 1 - (1 - done / of) ** 1.457
  return (
    <div
      role="progressbar"
      aria-label="Form filled in"
      aria-valuemin={0}
      aria-valuemax={of}
      aria-valuenow={done}
      className="mb-6 h-3 -skew-x-[10deg] overflow-hidden border border-cream/70"
    >
      <span
        className="block h-full origin-left bg-cream transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${full})` }}
      />
    </div>
  )
}
