import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import { ServicePhoto } from "../site/before-after"
import { cardClass, ServiceCard, ServiceText } from "../site/services"
import { LiveChoice, Row, RowPhoto } from "./lists"
import { PhotoField, usePhotos, type Photo } from "./photos"
import { PreviewPart } from "./preview"
import { Sortable } from "./sortable"
import { Steps } from "./steps"
import { Button, Field, Heading, IconButton, icons, Problem, reason, TextArea } from "./ui"

type Service = FunctionReturnType<typeof api.services.all>[number]
type Draft = Omit<Service, "id" | "slug" | "photo" | "after"> & { photo?: Photo; after?: Photo }

const MAX_FACTS = 4
/** Details offered by name; any other can be typed in. */
const suggested = [
  "Timeline",
  "Warranty",
  "Estimate",
  "Materials",
  "Cost",
  "Inspection",
  "Insurance",
  "Financing",
  "Response",
]

const blank: Draft = { name: "", blurb: "", facts: [], description: "", live: false }

/** Every service: create, edit, delete, reorder and switch on or off. */
export function Services({ children }: { children?: ReactNode }) {
  const services = useQuery(api.services.all)
  const reorder = useMutation(api.services.reorder)
  const setLive = useMutation(api.services.setLive)
  const remove = useMutation(api.services.remove)
  const [editing, setEditing] = useState<Id<"services"> | "new" | null>(null)
  const [error, setError] = useState("")
  const run = (work: Promise<unknown>) => {
    setError("")
    work.catch((e: unknown) => setError(reason(e)))
  }

  return (
    <div>
      <Heading
        title="Services"
        text="Drag to reorder. The menu, footer, contact form and service cards all follow this list."
      >
        <div className="flex flex-wrap gap-3">
          {children}
          <Button solid onClick={() => setEditing("new")}>
            Add service
          </Button>
        </div>
      </Heading>
      <p className="mt-6 text-sm text-black/65">
        {services
          ? `${services.length} ${services.length === 1 ? "service" : "services"}, ${services.filter((s) => s.live).length} live`
          : "Loading"}
      </p>
      <Problem>{error}</Problem>
      <Sortable
        items={services ?? []}
        nameOf={(s) => s.name}
        onReorder={(ids) => run(reorder({ ids: ids as Id<"services">[] }))}
        className="mt-3 space-y-2.5"
      >
        {(s, handle) => (
          <Row
            picture={<RowPhoto src={(s.after ?? s.photo).url} />}
            name={s.name}
            detail={s.facts.map((f) => `${f.label}: ${f.value}`).join(" · ")}
            handle={handle}
            live={s.live}
            onLive={(live) => run(setLive({ id: s.id, live }))}
            warning="Its page goes too, and it comes off any project that lists it. This cannot be undone."
            onEdit={() => setEditing(s.id)}
            onDelete={() => remove({ id: s.id })}
          />
        )}
      </Sortable>
      {editing && (
        <ServiceForm
          id={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

/** The form for a service, or for a new one without an id. */
export function ServiceForm({ id, onClose }: { id?: Id<"services">; onClose: () => void }) {
  const service = useQuery(api.services.all)?.find((s) => s.id === id)
  return !id || service ? <ServiceSteps service={service} onClose={onClose} /> : null
}

function ServiceSteps({ service, onClose }: { service?: Service; onClose: () => void }) {
  const save = useMutation(api.services.save)
  const photos = usePhotos()
  const [start] = useState<Draft>(service ?? blank)
  const [s, setS] = useState(start)
  const [both, setBoth] = useState(!!start.after)
  const set = (part: Partial<Draft>) => setS((d) => ({ ...d, ...part }))
  const after = both ? s.after : undefined
  const shown = s.photo && { ...s, photo: s.photo, after, slug: service?.slug ?? "new" }

  return (
    <Steps
      title={service ? `Edit ${service.name}` : "Add a service"}
      isNew={!service}
      changed={s !== start || both !== !!start.after}
      onClose={onClose}
      onSave={async () =>
        save({
          id: service?.id,
          service: {
            name: s.name,
            blurb: s.blurb,
            facts: s.facts,
            description: s.description,
            live: s.live,
            photo: await photos.store(s.photo!.id),
            after: after && (await photos.store(after.id)),
          },
        })
      }
      steps={[
        {
          name: "Photo",
          missing:
            (!s.photo && (both ? "Add the before photo." : "Add a photo.")) ||
            (both && !s.after && "Add the after photo."),
          body: (
            <div>
              <div
                role="radiogroup"
                aria-label="Kind of photo"
                className="inline-flex rounded-full bg-black/6 p-1"
              >
                {[
                  ["One photo", false],
                  ["Before and after", true],
                ].map(([label, value]) => (
                  <button
                    key={String(label)}
                    type="button"
                    role="radio"
                    aria-checked={both === value}
                    onClick={() => setBoth(!!value)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-200 ${both === value ? "bg-white text-[#0b57d0] shadow" : "text-black/65 hover:text-black"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <PhotoField
                  label={both ? "Before" : "Photo"}
                  photo={s.photo}
                  photos={photos}
                  onChange={(photo) => set({ photo })}
                />
                {both && (
                  <PhotoField
                    label="After"
                    photo={s.after}
                    photos={photos}
                    onChange={(photo) => set({ after: photo })}
                  />
                )}
              </div>
            </div>
          ),
        },
        {
          name: "Details",
          missing:
            (!s.name.trim() && "Give it a title.") ||
            (s.facts.some((f) => !f.label.trim() || !f.value.trim()) &&
              "Fill in each detail, or remove it."),
          body: (
            <div className="space-y-8">
              <Field
                label="Title"
                value={s.name}
                maxLength={80}
                placeholder="Roof Repair"
                onChange={(name) => set({ name })}
              />
              <Facts facts={s.facts} onChange={(facts) => set({ facts })} />
            </div>
          ),
        },
        {
          name: "Description",
          missing:
            (!s.blurb.trim() && "Add the card sentence.") ||
            (!s.description.trim() && "Add the description."),
          body: (
            <div className="space-y-6">
              <TextArea
                label="Card sentence"
                hint="One sentence, shown on the service's card."
                value={s.blurb}
                maxLength={300}
                onChange={(blurb) => set({ blurb })}
              />
              <TextArea
                label="Description"
                hint="Shown on the service's own page. Leave an empty line between paragraphs."
                value={s.description}
                maxLength={5000}
                onChange={(description) => set({ description })}
              />
            </div>
          ),
        },
        {
          name: "Preview",
          body: shown && (
            <div>
              <LiveChoice live={s.live} onChange={(live) => set({ live })} />
              <PreviewPart title="Service card" text="On the home page and the Services page.">
                <div className="bg-red-bright p-6 text-cream md:p-12" data-theme="dark">
                  <div className={`${cardClass} mx-auto !h-auto max-w-md`}>
                    <ServiceCard service={shown} as="h3" />
                  </div>
                </div>
              </PreviewPart>
              <PreviewPart title="Service page" text="What opens when someone clicks the card.">
                <div
                  className="grid gap-12 bg-red-bright p-6 text-cream md:p-12 md:grid-cols-2"
                  data-theme="dark"
                >
                  <ServicePhoto
                    service={shown}
                    control
                    className="relative h-[40rem] overflow-hidden"
                  />
                  <ServiceText service={shown} />
                </div>
              </PreviewPart>
            </div>
          ),
        },
      ]}
    />
  )
}

/** Up to four short details, picked by name or made up. */
function Facts({
  facts,
  onChange,
}: {
  facts: Draft["facts"]
  onChange: (facts: Draft["facts"]) => void
}) {
  const used = new Set(facts.map((f) => f.label))
  const add = (label: string) => onChange([...facts, { label, value: "" }])
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Details</legend>
      <p className="text-sm text-black/60">
        Up to {MAX_FACTS} short facts, such as Timeline: 1 to 3 days.
      </p>
      <ul className="mt-3 space-y-3">
        {facts.map((f, i) => {
          const change = (part: Partial<typeof f>) =>
            onChange(facts.map((y, j) => (j === i ? { ...y, ...part } : y)))
          return (
            <li key={i} className="flex items-end gap-3">
              <div className="grid flex-1 grid-cols-2 gap-3">
                <Field
                  label="Name"
                  value={f.label}
                  maxLength={80}
                  onChange={(label) => change({ label })}
                />
                <Field
                  label="Detail"
                  value={f.value}
                  maxLength={60}
                  onChange={(value) => change({ value })}
                />
              </div>
              <IconButton
                label={`Remove ${f.label || "this detail"}`}
                onClick={() => onChange(facts.filter((_, j) => j !== i))}
                className="mb-1"
              >
                {icons.remove}
              </IconButton>
            </li>
          )
        })}
      </ul>
      {facts.length < MAX_FACTS && (
        <div className="mt-4 flex flex-wrap gap-2">
          {suggested
            .filter((label) => !used.has(label))
            .map((label) => (
              <Button key={label} small onClick={() => add(label)}>
                + {label}
              </Button>
            ))}
          <Button small onClick={() => add("")}>
            + Your own
          </Button>
        </div>
      )}
    </fieldset>
  )
}
