import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { PopupCard } from "../site/popup"
import { ColorField, ReadingCheck } from "./colors"
import { FormDialog } from "./form-dialog"
import { LinkField } from "./link"
import { Row } from "./lists"
import { PhotoField, usePhotos, type Photo } from "./photos"
import { Fit } from "./preview"
import { Button, Card, Field, Heading, Problem, reason, Switch, TextArea } from "./ui"

type Popup = FunctionReturnType<typeof api.popups.all>[number]
type Draft = Omit<Popup, "id" | "active" | "photo"> & { photo?: Photo }

const blank: Draft = {
  title: "",
  text: "",
  button: { label: "Book now", link: "/contact" },
  layout: "none",
  colors: { background: "#930001", text: "#e5d79a", button: "#e5d79a", buttonText: "#4c1c0f" },
}
const blankButton = blank.button!
const blankEmail = { label: "Sign up", thanks: "Thank you. We will be in touch." }

const sides = (layout: Draft["layout"]) => layout === "left" || layout === "right"
/** How wide a pop-up opens on a computer. */
const widthOf = (layout: Draft["layout"]) => (sides(layout) ? 832 : 544)

/** Every pop-up in a row of its own, with a small picture of it. */
export function Popups() {
  const popups = useQuery(api.popups.all)
  const activate = useMutation(api.popups.activate)
  const remove = useMutation(api.popups.remove)
  const [editing, setEditing] = useState<Popup | "new" | null>(null)
  const [error, setError] = useState("")

  return (
    <div>
      <Heading
        title="Pop-ups"
        text="Shown 8 seconds after someone arrives, on every page but Contact. One can be live at a time. Someone who closes it does not see it again for 7 days."
      >
        <Button solid onClick={() => setEditing("new")}>
          Create pop-up
        </Button>
      </Heading>
      <Problem>{error}</Problem>
      <ul className="mt-8 space-y-2.5">
        {popups?.map((p) => (
          <li key={p.id}>
            <Row
              picture={
                <Fit width={widthOf(p.layout)} className="h-20 w-32 rounded-xl bg-black/10">
                  <PopupCard popup={p} />
                </Fit>
              }
              name={p.title}
              detail={p.text}
              live={p.active}
              onLive={(active) => {
                setError("")
                activate({ id: p.id, active }).catch((e: unknown) => setError(reason(e)))
              }}
              warning={
                p.email
                  ? "Emails it collected are kept. This cannot be undone."
                  : "This cannot be undone."
              }
              onEdit={() => setEditing(p)}
              onDelete={() => remove({ id: p.id })}
            />
          </li>
        ))}
      </ul>
      {popups?.length === 0 && (
        <Card className="max-w-xl">You have no pop-ups yet. Create your first one.</Card>
      )}
      {editing && (
        <PopupForm
          popup={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

const layouts: { id: Draft["layout"]; name: string }[] = [
  { id: "left", name: "Photo left" },
  { id: "right", name: "Photo right" },
  { id: "top", name: "Photo on top" },
  { id: "none", name: "No photo" },
]
const sample = {
  ...blank,
  title: "Your title",
  text: "A sentence or two about your offer goes here.",
  photo: { url: "/images/work/highland-park-victorian.jpg" },
}

/** Holds the photo's place in the preview until there is one. */
const noPhoto = {
  url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><path fill="#d5d5d5" d="M0 0h400v300H0z"/><text x="200" y="157" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#333">Your photo</text></svg>')}`,
}

/** Every layout as a small pop-up to pick from. */
function Layouts({
  value,
  large,
  onChange,
}: {
  value?: Draft["layout"]
  large?: boolean
  onChange: (layout: Draft["layout"]) => void
}) {
  return (
    <div className={`grid grid-cols-2 ${large ? "gap-5 max-sm:gap-3" : "gap-2.5"}`}>
      {layouts.map((l) => (
        <div
          key={l.id}
          className={`relative rounded-2xl border transition-colors duration-200 ${large ? "p-3 pb-4 sm:p-5" : "p-2 text-sm"} ${value === l.id ? "border-g-blue bg-g-blue/10" : "border-black/20 hover:border-g-blue hover:bg-g-blue/5"}`}
        >
          <Fit
            width={widthOf(l.id)}
            className={`mb-2.5 ${large ? "h-28 sm:h-[min(13.5rem,24dvh)]" : "h-20"}`}
          >
            <PopupCard popup={{ ...sample, layout: l.id }} />
          </Fit>
          {/* stretched over the whole card, as the small pop-up holds buttons of its own */}
          <button
            type="button"
            aria-pressed={value === l.id}
            onClick={() => onChange(l.id)}
            className={`w-full text-center after:absolute after:inset-0 after:rounded-2xl ${large || value === l.id ? "font-semibold" : ""}`}
          >
            {l.name}
          </button>
        </div>
      ))}
    </div>
  )
}

function PopupForm({ popup, onClose }: { popup?: Popup; onClose: () => void }) {
  const save = useMutation(api.popups.save)
  const photos = usePhotos()
  const [start] = useState<Draft>(popup ?? blank)
  const [p, setP] = useState(start)
  const set = (part: Partial<Draft>) => setP((d) => ({ ...d, ...part }))
  const setColor = (key: keyof Draft["colors"]) => (hex: string) =>
    set({ colors: { ...p.colors, [key]: hex } })
  const { button, email, colors } = p

  // a new one starts with how it is laid out, which everything else follows from
  const [picked, setPicked] = useState(!!popup)
  if (!picked)
    return (
      <FormDialog
        key="layout"
        title="Create pop-up"
        changed={false}
        ready={false}
        onSave={async () => {}}
        onClose={onClose}
      >
        <div className="mx-auto max-w-4xl">
          <h3 className="mb-5 text-xl font-bold">Choose a layout</h3>
          <Layouts
            large
            onChange={(layout) => {
              set({ layout })
              setPicked(true)
            }}
          />
        </div>
      </FormDialog>
    )

  return (
    <FormDialog
      title={popup ? `Edit ${popup.title}` : "Create pop-up"}
      changed={p !== start}
      missing={
        (!p.title.trim() && "Write a title.") ||
        (!p.text.trim() && "Write the text.") ||
        (button && !button.label.trim() && "Write the button's text.") ||
        (email && (!email.label.trim() || !email.thanks.trim()) && "Finish the email form.") ||
        (p.layout !== "none" && !p.photo && "Add a photo, or choose no photo.")
      }
      onSave={async () =>
        save({
          id: popup?.id,
          popup: {
            title: p.title,
            text: p.text,
            button,
            email,
            layout: p.layout,
            photo: p.layout !== "none" && p.photo ? await photos.store(p.photo.id) : undefined,
            colors,
          },
        })
      }
      onClose={onClose}
    >
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="space-y-6 max-lg:order-2">
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Layout</legend>
            <Layouts value={p.layout} onChange={(layout) => set({ layout })} />
          </fieldset>
          {p.layout !== "none" && (
            <PhotoField
              label="Photo"
              photo={p.photo}
              photos={photos}
              onChange={(photo) => set({ photo })}
            />
          )}
          <Field
            label="Title"
            placeholder="Free roof inspection"
            value={p.title}
            maxLength={100}
            onChange={(title) => set({ title })}
          />
          <TextArea
            label="Text"
            value={p.text}
            maxLength={600}
            onChange={(text) => set({ text })}
          />

          <Part
            name="Button"
            on={!!button}
            onChange={(on) => set({ button: on ? (start.button ?? blankButton) : undefined })}
          >
            {button && (
              <>
                <Field
                  label="Button text"
                  value={button.label}
                  maxLength={40}
                  onChange={(label) => set({ button: { ...button, label } })}
                />
                <LinkField
                  label="Goes to"
                  value={button.link}
                  onChange={(link) => set({ button: { ...button, link } })}
                />
              </>
            )}
          </Part>
          <Part
            name="Ask for an email address"
            on={!!email}
            onChange={(on) => set({ email: on ? (start.email ?? blankEmail) : undefined })}
          >
            {email && (
              <>
                <Field
                  label="Email button text"
                  value={email.label}
                  maxLength={40}
                  onChange={(label) => set({ email: { ...email, label } })}
                />
                <Field
                  label="Shown after signing up"
                  value={email.thanks}
                  maxLength={200}
                  onChange={(thanks) => set({ email: { ...email, thanks } })}
                />
              </>
            )}
          </Part>

          <div className="grid gap-6 sm:grid-cols-2">
            <ColorField
              label="Background"
              value={colors.background}
              onChange={setColor("background")}
            />
            <ColorField label="Text" value={colors.text} onChange={setColor("text")} />
            {(button || email) && (
              <>
                <ColorField label="Button" value={colors.button} onChange={setColor("button")} />
                <ColorField
                  label="Button text"
                  value={colors.buttonText}
                  onChange={setColor("buttonText")}
                />
              </>
            )}
          </div>
          <ReadingCheck text={colors.text} behind={colors.background} what="The text" />
          {(button || email) && (
            <ReadingCheck text={colors.buttonText} behind={colors.button} what="The button" />
          )}
        </div>

        <div className="max-lg:order-1 lg:sticky lg:top-0">
          <p className="mb-2 text-sm font-semibold">Preview</p>
          <div className="grid min-h-80 place-items-center rounded-2xl bg-black/55 p-4 sm:p-8">
            <div
              inert
              className={`w-full shadow-2xl ${sides(p.layout) ? "max-w-[52rem]" : "max-w-[34rem]"}`}
            >
              <PopupCard
                popup={{
                  ...p,
                  photo: p.photo ?? noPhoto,
                  title: p.title || "Your title",
                  text: p.text || "Your text",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </FormDialog>
  )
}

/** An optional part of the pop-up, with a switch that unfolds its fields. */
function Part({
  name,
  on,
  onChange,
  children,
}: {
  name: string
  on: boolean
  onChange: (on: boolean) => void
  children: ReactNode
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-4">
        <p className="font-semibold">{name}</p>
        <Switch on={on} label={name} onChange={onChange} />
      </div>
      {on && <div className="fade-in mt-4 space-y-4">{children}</div>}
    </Card>
  )
}
