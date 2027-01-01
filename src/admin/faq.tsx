import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useEffect, useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import { FormDialog } from "./form-dialog"
import { Sortable } from "./sortable"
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
  StarButton,
  TextArea,
} from "./ui"

type Section = FunctionReturnType<typeof api.faqs.all>[number]
type Question = Section["items"][number]

const MAX_STARS = 5
const MAX_ITEMS = 50

const starsIn = (sections: Section[]) => sections.flatMap((s) => s.items).filter((f) => f.starred)
const newQuestion = (): Question => ({ id: crypto.randomUUID(), q: "", a: "", starred: false })

/** The questions as cards, one for each section, just as they are grouped on the FAQ page. */
export function FaqSections({ children }: { children?: ReactNode }) {
  const sections = useQuery(api.faqs.all)
  const save = useMutation(api.faqs.save)
  const reorder = useMutation(api.faqs.reorder)
  const remove = useMutation(api.faqs.remove)
  const [editing, setEditing] = useState<Id<"faqSections"> | "new" | null>(null)
  const [error, setError] = useState("")
  const run = (work: Promise<unknown>) => {
    setError("")
    work.catch((e: unknown) => setError(reason(e)))
  }

  const all = sections ?? []
  return (
    <div>
      <Heading
        title="FAQ"
        text="Your questions, grouped into sections. Starred questions also show on the Home and Contact pages."
      >
        <div className="flex flex-wrap gap-3">
          {children}
          <Button solid onClick={() => setEditing("new")}>
            Add section
          </Button>
        </div>
      </Heading>
      <p className="mt-6 text-sm text-black/65">
        {sections
          ? `${starsIn(all).length} of ${MAX_STARS} questions starred. Drag a section to reorder.`
          : "Loading"}
      </p>
      <Problem>{error}</Problem>
      <Sortable
        items={all}
        nameOf={(s) => s.title}
        onReorder={(ids) => run(reorder({ ids: ids as Id<"faqSections">[] }))}
        className="mt-4 space-y-5"
      >
        {(s, handle) => (
          <Card className="!p-0">
            <div className="flex flex-wrap items-center gap-2 border-b border-black/12 p-3 sm:flex-nowrap">
              {handle}
              <h2 className="min-w-0 flex-1 truncate text-lg font-bold">{s.title}</h2>
              <span className="mr-2 whitespace-nowrap text-sm text-black/60">
                {s.items.length} {s.items.length === 1 ? "question" : "questions"}
              </span>
              <Button small onClick={() => setEditing(s.id)}>
                Edit
              </Button>
              <DeleteButton
                what={s.title}
                warning={`This deletes the section and its ${s.items.length} ${s.items.length === 1 ? "question" : "questions"}. It cannot be undone.`}
                onDelete={() => remove({ id: s.id })}
              />
            </div>
            <ul className="divide-y divide-black/8">
              {s.items.map((f) => (
                <li key={f.id} className="flex items-start gap-3 py-3.5 pl-5 pr-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{f.q}</p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-black/65">{f.a}</p>
                  </div>
                  <StarButton
                    on={f.starred}
                    label={`Show "${f.q}" on the home page`}
                    onChange={(starred) =>
                      run(
                        save({
                          id: s.id,
                          title: s.title,
                          items: s.items.map((x) => (x === f ? { ...x, starred } : x)),
                        }),
                      )
                    }
                  />
                </li>
              ))}
              {!s.items.length && (
                <li className="px-5 py-4 text-sm text-black/60">No questions yet.</li>
              )}
            </ul>
          </Card>
        )}
      </Sortable>
      {editing && (
        <FaqSectionForm
          id={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

/**
 * The form for a section and its questions, or for a new one without an id. `question` is the one
 * to start at.
 */
export function FaqSectionForm({
  id,
  question,
  onClose,
}: {
  id?: Id<"faqSections">
  question?: string
  onClose: () => void
}) {
  const sections = useQuery(api.faqs.all)
  const section = sections?.find((s) => s.id === id)
  if (!sections || (id && !section)) return null
  return (
    <SectionFields
      section={section}
      starsElsewhere={starsIn(sections.filter((s) => s !== section)).length}
      question={question}
      onClose={onClose}
    />
  )
}

const boxId = (question: string) => `question-${question}`

function SectionFields({
  section,
  starsElsewhere,
  question,
  onClose,
}: {
  section?: Section
  starsElsewhere: number
  question?: string
  onClose: () => void
}) {
  const save = useMutation(api.faqs.save)
  const [start] = useState(() => ({
    title: section?.title ?? "",
    items: section?.items ?? [newQuestion()],
  }))
  const [s, setS] = useState(start)
  const setItems = (items: Question[]) => setS({ ...s, items })
  const change = (id: string, part: Partial<Question>) =>
    setItems(s.items.map((f) => (f.id === id ? { ...f, ...part } : f)))
  const numberOf = (f: Question) => s.items.indexOf(f) + 1
  const stars = starsElsewhere + s.items.filter((f) => f.starred).length

  useEffect(() => {
    const box = question && document.getElementById(boxId(question))
    if (!box) return
    box.scrollIntoView({ block: "start", behavior: "instant" })
    box.querySelector("input")?.focus({ preventScroll: true })
  }, [question])

  return (
    <FormDialog
      title={section ? `Edit ${section.title}` : "Add a section"}
      changed={s !== start}
      missing={
        (!s.title.trim() && "Give the section a name.") ||
        (s.items.some((f) => !f.q.trim() || !f.a.trim()) &&
          "Every question needs an answer. Fill in both, or remove it.") ||
        (stars > MAX_STARS && `Only ${MAX_STARS} questions can be starred.`)
      }
      onSave={() => save({ id: section?.id, ...s })}
      onClose={onClose}
    >
      <div className="mx-auto max-w-3xl">
        <Field
          label="Section name"
          placeholder="Cost and insurance"
          value={s.title}
          maxLength={80}
          onChange={(title) => setS({ ...s, title })}
        />
        <Sortable
          items={s.items}
          nameOf={(f) => f.q || `question ${numberOf(f)}`}
          onReorder={(ids) => setItems(ids.map((id) => s.items.find((f) => f.id === id)!))}
          className="mt-8 space-y-5"
        >
          {(f, handle) => (
            <Card>
              <div className="mb-3 flex items-center gap-1">
                {handle}
                <p className="flex-1 pl-1 font-bold">Question {numberOf(f)}</p>
                <StarButton
                  on={f.starred}
                  label="Show on the home page"
                  onChange={(starred) => change(f.id, { starred })}
                />
                <IconButton
                  label="Remove question"
                  onClick={() => setItems(s.items.filter((x) => x !== f))}
                >
                  {icons.remove}
                </IconButton>
              </div>
              <div id={boxId(f.id)} className="scroll-mt-16 space-y-4">
                <Field
                  label="Question"
                  placeholder="How much does a new roof cost?"
                  value={f.q}
                  maxLength={300}
                  onChange={(q) => change(f.id, { q })}
                />
                <TextArea
                  label="Answer"
                  value={f.a}
                  maxLength={5000}
                  onChange={(a) => change(f.id, { a })}
                />
              </div>
            </Card>
          )}
        </Sortable>
        {s.items.length < MAX_ITEMS && (
          <Button className="mt-5" onClick={() => setItems([...s.items, newQuestion()])}>
            + Add question
          </Button>
        )}
      </div>
    </FormDialog>
  )
}
