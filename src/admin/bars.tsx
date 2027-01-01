import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { BarView, type BarLook } from "../site/announcement-bar"
import { heroImage } from "../site/data"
import { ColorField, ReadingCheck } from "./colors"
import { FormDialog } from "./form-dialog"
import { LinkField } from "./link"
import {
  Button,
  Card,
  DeleteButton,
  Field,
  Heading,
  IconButton,
  icons,
  Problem,
  reason,
  Switch,
} from "./ui"

type Bar = FunctionReturnType<typeof api.bars.all>[number]

const blank: BarLook = {
  text: "",
  bold: "",
  link: "/contact",
  textColor: "#e5d79a",
  barColor: "#930001",
}

/** Every announcement bar, as visitors see it. */
export function Bars() {
  const bars = useQuery(api.bars.all)
  const activate = useMutation(api.bars.activate)
  const remove = useMutation(api.bars.remove)
  const [editing, setEditing] = useState<Bar | "new" | null>(null)
  const [error, setError] = useState("")

  return (
    <div>
      <Heading
        title="Announcement bars"
        text="A thin bar across the top of every page. One can be live at a time, so switching one on switches the other off."
      >
        <Button solid onClick={() => setEditing("new")}>
          Create bar
        </Button>
      </Heading>
      <Problem>{error}</Problem>
      <ul className="mt-8 space-y-5">
        {bars?.map((b) => (
          <li
            key={b.id}
            className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-300 ${b.active ? "border-g-green" : "border-black/12"}`}
          >
            {/* a preview, so nothing in it can be used */}
            <div
              inert
              className={`transition-opacity duration-300 ${b.active ? "" : "opacity-65"}`}
            >
              <BarView bar={b} />
            </div>
            <div className="flex items-center gap-2 border-t border-black/12 px-4 py-2.5">
              <Switch
                on={b.active}
                label={`Show ${b.text} on the site`}
                onChange={(active) => {
                  setError("")
                  activate({ id: b.id, active }).catch((e: unknown) => setError(reason(e)))
                }}
              />
              <span
                className={`ml-1 flex-1 text-sm ${b.active ? "font-semibold text-[#137333]" : "text-black/60"}`}
              >
                {b.active ? "Live on your site" : "Off"}
              </span>
              <IconButton label={`Edit ${b.text}`} onClick={() => setEditing(b)}>
                {icons.edit}
              </IconButton>
              <DeleteButton what={b.text} onDelete={() => remove({ id: b.id })} />
            </div>
          </li>
        ))}
      </ul>
      {bars?.length === 0 && (
        <Card className="max-w-xl">You have no announcement bars yet. Create your first one.</Card>
      )}
      {editing && (
        <BarForm bar={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}

function BarForm({ bar, onClose }: { bar?: Bar; onClose: () => void }) {
  const save = useMutation(api.bars.save)
  const [start] = useState<BarLook>(() => {
    const { text, bold, link, textColor, barColor } = bar ?? blank
    return { text, bold, link, textColor, barColor }
  })
  const [b, setB] = useState(start)
  const set = (part: Partial<BarLook>) => setB({ ...b, ...part })
  // until something is typed the preview shows what goes where
  const empty = !b.text && !b.bold
  return (
    <FormDialog
      short
      title={bar ? "Edit announcement bar" : "Create announcement bar"}
      changed={b !== start}
      missing={!b.text.trim() && "Write the text."}
      onSave={() => save({ id: bar?.id, bar: b })}
      onClose={onClose}
    >
      {/* the bar where it goes: across the top of the site */}
      <div inert className="overflow-hidden rounded-2xl border border-black/12">
        <BarView bar={empty ? { ...b, text: "Your text", bold: "Your bold text" } : b} />
        <img src={heroImage} alt="" className="h-40 w-full object-cover sm:h-52" />
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <Field
          label="Text"
          placeholder="Big New Year discount"
          value={b.text}
          maxLength={120}
          onChange={(text) => set({ text })}
        />
        <Field
          label="Bold text, right after it (optional)"
          placeholder="SIGN UP NOW"
          value={b.bold}
          maxLength={60}
          onChange={(bold) => set({ bold })}
        />
        <ColorField
          label="Text color"
          value={b.textColor}
          onChange={(textColor) => set({ textColor })}
        />
        <ColorField
          label="Bar color"
          value={b.barColor}
          onChange={(barColor) => set({ barColor })}
        />
        <LinkField label="Goes to when clicked" value={b.link} onChange={(link) => set({ link })} />
        <div className="self-end">
          <ReadingCheck text={b.textColor} behind={b.barColor} what="The text" />
        </div>
      </div>
    </FormDialog>
  )
}
