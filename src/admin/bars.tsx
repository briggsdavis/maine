import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { BarView, type BarLook } from "../site/announcement-bar"
import { ColorField, ReadingCheck } from "./colors"
import { LinkField } from "./link"
import { PromoCard } from "./marketing"
import { Button, Card, Field, FormPage, Heading, Problem, reason } from "./ui"

type Bar = FunctionReturnType<typeof api.bars.all>[number]

const blank: BarLook = {
  text: "",
  bold: "",
  link: "/contact",
  textColor: "#e5d79a",
  barColor: "#930001",
}

/** Every announcement bar, as visitors see it. */
export function Bars({ onDirty }: { onDirty: (dirty: boolean) => void }) {
  const bars = useQuery(api.bars.all)
  const activate = useMutation(api.bars.activate)
  const remove = useMutation(api.bars.remove)
  const [editing, setEditing] = useState<Bar | "new" | null>(null)
  const [error, setError] = useState("")

  if (editing)
    return (
      <BarForm
        bar={editing === "new" ? undefined : editing}
        onDirty={onDirty}
        onClose={() => setEditing(null)}
      />
    )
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
          <PromoCard
            key={b.id}
            name={b.text}
            active={b.active}
            onActive={(active) => {
              setError("")
              activate({ id: b.id, active }).catch((e: unknown) => setError(reason(e)))
            }}
            onEdit={() => setEditing(b)}
            onDelete={() => remove({ id: b.id })}
          >
            <BarView bar={b} />
          </PromoCard>
        ))}
      </ul>
      {bars?.length === 0 && (
        <Card className="max-w-xl">You have no announcement bars yet. Create your first one.</Card>
      )}
    </div>
  )
}

function BarForm({
  bar,
  onDirty,
  onClose,
}: {
  bar?: Bar
  onDirty: (dirty: boolean) => void
  onClose: () => void
}) {
  const save = useMutation(api.bars.save)
  const [start] = useState<BarLook>(() => {
    const { text, bold, link, textColor, barColor } = bar ?? blank
    return { text, bold, link, textColor, barColor }
  })
  const [b, setB] = useState(start)
  const set = (part: Partial<BarLook>) => setB({ ...b, ...part })
  const boldMissing = !!b.bold.trim() && !b.text.includes(b.bold.trim())
  return (
    <FormPage
      title={bar ? "Edit announcement bar" : "Create announcement bar"}
      changed={b !== start}
      missing={
        (!b.text.trim() && "Write the text.") ||
        (boldMissing && "The bold part has to be words from the text.")
      }
      onDirty={onDirty}
      onSave={() => save({ id: bar?.id, bar: b })}
      onClose={onClose}
    >
      <div inert className="overflow-hidden rounded-2xl border border-black/12">
        <BarView bar={{ ...b, bold: b.bold.trim(), text: b.text || "Your announcement" }} />
      </div>
      <div className="mt-8 grid max-w-3xl gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field
            label="Text"
            placeholder="Free roof inspections this spring. Book yours today."
            value={b.text}
            maxLength={120}
            onChange={(text) => set({ text })}
          />
        </div>
        <div>
          <Field
            label="Part in bold"
            hint="Optional. Copy the words from the text."
            value={b.bold}
            maxLength={120}
            onChange={(bold) => set({ bold })}
          />
          <Problem>{boldMissing && "Those words are not in the text."}</Problem>
        </div>
        <LinkField label="Goes to when clicked" value={b.link} onChange={(link) => set({ link })} />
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
        <div className="sm:col-span-2">
          <ReadingCheck text={b.textColor} behind={b.barColor} what="The text" />
        </div>
      </div>
    </FormPage>
  )
}
