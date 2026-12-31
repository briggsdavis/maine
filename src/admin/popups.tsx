import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { PopupCard } from "../site/popup"
import { ColorField, ReadingCheck } from "./colors"
import { LinkField } from "./link"
import { PromoCard } from "./marketing"
import { PhotoField, usePhotos, type Photo } from "./photos"
import { Button, Card, Field, FormPage, Heading, Problem, reason, Switch, TextArea } from "./ui"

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

/** Every pop-up, as visitors see it. */
export function Popups({ onDirty }: { onDirty: (dirty: boolean) => void }) {
  const popups = useQuery(api.popups.all)
  const activate = useMutation(api.popups.activate)
  const remove = useMutation(api.popups.remove)
  const [editing, setEditing] = useState<Popup | "new" | null>(null)
  const [error, setError] = useState("")

  if (editing)
    return (
      <PopupForm
        popup={editing === "new" ? undefined : editing}
        onDirty={onDirty}
        onClose={() => setEditing(null)}
      />
    )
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
      <ul className="mt-8 grid items-start gap-6 xl:grid-cols-2">
        {popups?.map((p) => (
          <PromoCard
            key={p.id}
            name={p.title}
            active={p.active}
            warning={
              p.email
                ? "Emails it collected are kept. This cannot be undone."
                : "This cannot be undone."
            }
            onActive={(active) => {
              setError("")
              activate({ id: p.id, active }).catch((e: unknown) => setError(reason(e)))
            }}
            onEdit={() => setEditing(p)}
            onDelete={() => remove({ id: p.id })}
          >
            <PopupCard popup={p} />
          </PromoCard>
        ))}
      </ul>
      {popups?.length === 0 && (
        <Card className="max-w-xl">You have no pop-ups yet. Create your first one.</Card>
      )}
    </div>
  )
}

const layouts: { id: Draft["layout"]; name: string; picture: ReactNode }[] = [
  { id: "none", name: "No photo", picture: null },
  { id: "left", name: "Photo left", picture: <rect width="24" height="32" /> },
  { id: "right", name: "Photo right", picture: <rect x="24" width="24" height="32" /> },
  { id: "top", name: "Photo on top", picture: <rect width="48" height="14" /> },
]

function PopupForm({
  popup,
  onDirty,
  onClose,
}: {
  popup?: Popup
  onDirty: (dirty: boolean) => void
  onClose: () => void
}) {
  const save = useMutation(api.popups.save)
  const photos = usePhotos()
  const [start] = useState<Draft>(popup ?? blank)
  const [p, setP] = useState(start)
  const set = (part: Partial<Draft>) => setP((d) => ({ ...d, ...part }))
  const setColor = (key: keyof Draft["colors"]) => (hex: string) =>
    set({ colors: { ...p.colors, [key]: hex } })
  const { button, email, colors } = p

  return (
    <FormPage
      title={popup ? `Edit ${popup.title}` : "Create pop-up"}
      changed={p !== start}
      missing={
        (!p.title.trim() && "Write a title.") ||
        (!p.text.trim() && "Write the text.") ||
        (button && !button.label.trim() && "Write the button's text.") ||
        (email && (!email.label.trim() || !email.thanks.trim()) && "Finish the email form.") ||
        (p.layout !== "none" && !p.photo && "Add a photo, or choose no photo.")
      }
      onDirty={onDirty}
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
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="space-y-6 max-xl:order-2">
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

          <fieldset>
            <legend className="text-sm font-semibold">Layout</legend>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2">
              {layouts.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={p.layout === l.id}
                  onClick={() => set({ layout: l.id })}
                  className={`rounded-2xl border p-3 text-sm transition-colors duration-200 ${p.layout === l.id ? "border-g-blue bg-g-blue/10 font-semibold" : "border-black/20 hover:bg-black/5"}`}
                >
                  <svg
                    viewBox="0 0 48 32"
                    className="mx-auto mb-2 h-10 rounded-md bg-black/10 fill-g-blue"
                    aria-hidden
                  >
                    {l.picture}
                  </svg>
                  {l.name}
                </button>
              ))}
            </div>
          </fieldset>
          {p.layout !== "none" && (
            <PhotoField
              label="Photo"
              photo={p.photo}
              photos={photos}
              onChange={(photo) => set({ photo })}
            />
          )}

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

        <div className="max-xl:order-1 xl:sticky xl:top-28">
          <p className="mb-2 text-sm font-semibold">Preview</p>
          <div className="grid min-h-80 place-items-center rounded-2xl bg-black/55 p-4 sm:p-8">
            <div
              inert
              className={`w-full shadow-2xl ${p.layout === "left" || p.layout === "right" ? "max-w-[52rem]" : "max-w-[34rem]"}`}
            >
              <PopupCard
                popup={{ ...p, title: p.title || "Your title", text: p.text || "Your text" }}
              />
            </div>
          </div>
        </div>
      </div>
    </FormPage>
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
