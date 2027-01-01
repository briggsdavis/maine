import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import { monthName } from "../site/catalog"
import { ProjectArticle } from "../site/project"
import { ProjectRow } from "../site/work"
import { LiveChoice, Row, RowPhoto } from "./lists"
import { PhotoDrop, usePhotos } from "./photos"
import { PreviewPart } from "./preview"
import { Sortable } from "./sortable"
import { Steps } from "./steps"
import {
  Button,
  Field,
  Heading,
  IconButton,
  icons,
  inputClass,
  Problem,
  reason,
  StarButton,
  TextArea,
} from "./ui"

type Project = FunctionReturnType<typeof api.projects.all>[number]
type Draft = Omit<Project, "id" | "slug" | "serviceNames" | "starred">

const MAX_PHOTOS = 5
const MAX_EXTRA = 10
const MAX_STARS = 10

const blank: Draft = {
  name: "",
  services: [],
  location: "",
  date: "",
  length: "",
  summary: "",
  problem: "",
  solution: "",
  materials: "",
  extra: [],
  photos: [],
  live: false,
}

/** Every project: create, edit, delete, reorder, star for the home page and switch on or off. */
export function Projects({ children }: { children?: ReactNode }) {
  const projects = useQuery(api.projects.all)
  const reorder = useMutation(api.projects.reorder)
  const setLive = useMutation(api.projects.setLive)
  const star = useMutation(api.projects.star)
  const remove = useMutation(api.projects.remove)
  const [editing, setEditing] = useState<Id<"projects"> | "new" | null>(null)
  const [error, setError] = useState("")
  const run = (work: Promise<unknown>) => {
    setError("")
    work.catch((e: unknown) => setError(reason(e)))
  }

  const stars = projects?.filter((p) => p.starred).length ?? 0
  return (
    <div>
      <Heading
        title="Past work"
        text="Drag to reorder. Starred projects show on the home page, in this same order."
      >
        <div className="flex flex-wrap gap-3">
          {children}
          <Button solid onClick={() => setEditing("new")}>
            Add project
          </Button>
        </div>
      </Heading>
      <p className="mt-6 text-sm text-black/65">
        {projects
          ? `${projects.length} ${projects.length === 1 ? "project" : "projects"}, ${stars} of ${MAX_STARS} starred for the home page`
          : "Loading"}
      </p>
      <Problem>{error}</Problem>
      <Sortable
        items={projects ?? []}
        nameOf={(p) => p.name}
        onReorder={(ids) => run(reorder({ ids: ids as Id<"projects">[] }))}
        className="mt-3 space-y-2.5"
      >
        {(p, handle) => (
          <Row
            picture={<RowPhoto src={p.photos[0].url} />}
            name={p.name}
            detail={[p.serviceNames.join(", "), p.location, monthName(p.date)]
              .filter(Boolean)
              .join(" · ")}
            handle={handle}
            star={
              <StarButton
                on={p.starred}
                label={`Show ${p.name} on the home page`}
                onChange={(starred) => run(star({ id: p.id, starred }))}
              />
            }
            live={p.live}
            onLive={(live) => run(setLive({ id: p.id, live }))}
            onEdit={() => setEditing(p.id)}
            onDelete={() => remove({ id: p.id })}
          />
        )}
      </Sortable>
      {editing && (
        <ProjectForm
          id={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

/** The form for a project, or for a new one without an id. */
export function ProjectForm({ id, onClose }: { id?: Id<"projects">; onClose: () => void }) {
  const project = useQuery(api.projects.all)?.find((p) => p.id === id)
  return !id || project ? <ProjectSteps project={project} onClose={onClose} /> : null
}

function ProjectSteps({ project, onClose }: { project?: Project; onClose: () => void }) {
  const services = useQuery(api.services.all) ?? []
  const save = useMutation(api.projects.save)
  const photos = usePhotos()
  const [start] = useState<Draft>(project ?? blank)
  const [p, setP] = useState(start)
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setP((d) => ({ ...d, [key]: value }))
  const bind = (
    key: "name" | "location" | "length" | "summary" | "problem" | "solution" | "materials",
  ) => ({
    value: p[key],
    onChange: (v: string) => set(key, v),
  })
  const empty = (key: keyof Draft) => !String(p[key]).trim()
  const shown = {
    ...p,
    slug: project?.slug ?? "new",
    serviceNames: p.services.flatMap((id) => services.find((s) => s.id === id)?.name ?? []),
  }

  return (
    <Steps
      title={project ? `Edit ${project.name}` : "Add a project"}
      isNew={!project}
      changed={p !== start}
      onClose={onClose}
      onSave={async () =>
        save({
          id: project?.id,
          project: {
            name: p.name,
            services: p.services,
            location: p.location,
            date: p.date,
            length: p.length,
            summary: p.summary,
            problem: p.problem,
            solution: p.solution,
            materials: p.materials,
            extra: p.extra,
            live: p.live,
            photos: await Promise.all(p.photos.map((x) => photos.store(x.id))),
          },
        })
      }
      steps={[
        {
          name: "Photos",
          missing: !p.photos.length && "Add at least one photo.",
          body: (
            <div>
              <h2 className="text-xl font-bold">Add up to {MAX_PHOTOS} photos</h2>
              <p className="mt-1 text-black/65">
                The first one is the large photo at the top. Drag to change the order.
              </p>
              <Sortable
                items={p.photos}
                nameOf={(x) => `photo ${p.photos.indexOf(x) + 1}`}
                onReorder={(ids) =>
                  set(
                    "photos",
                    ids.map((id) => p.photos.find((x) => x.id === id)!),
                  )
                }
                className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3"
              >
                {(photo, handle) => (
                  <div className="overflow-hidden rounded-2xl border border-black/12 bg-white">
                    <img
                      src={photo.url}
                      alt=""
                      draggable={false}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 p-2">
                      {handle}
                      <span className="text-sm font-semibold">
                        {photo === p.photos[0] ? "Main photo" : ""}
                      </span>
                      <IconButton
                        label="Remove photo"
                        onClick={() =>
                          set(
                            "photos",
                            p.photos.filter((x) => x !== photo),
                          )
                        }
                      >
                        {icons.close}
                      </IconButton>
                    </div>
                  </div>
                )}
              </Sortable>
              {p.photos.length < MAX_PHOTOS && (
                <div className="mt-4">
                  <PhotoDrop
                    label="Add photos"
                    photos={photos}
                    max={MAX_PHOTOS - p.photos.length}
                    onAdd={(added) =>
                      setP((d) => ({ ...d, photos: [...d.photos, ...added].slice(0, MAX_PHOTOS) }))
                    }
                    className="min-h-36"
                  >
                    <span className="block font-normal text-black/60">or drop them here</span>
                  </PhotoDrop>
                </div>
              )}
            </div>
          ),
        },
        {
          name: "Basics",
          missing:
            (empty("name") && "Give it a title.") ||
            (!p.date && "Pick the month it was finished.") ||
            (empty("length") && "Say how long the job took.") ||
            (empty("location") && "Say where it was.") ||
            (!p.services.length && "Pick at least one service."),
          body: (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  label="Title"
                  placeholder="Highland Park Victorian"
                  maxLength={80}
                  {...bind("name")}
                />
              </div>
              <MonthField value={p.date} onChange={(v) => set("date", v)} />
              <Field label="Job length" placeholder="4 days" maxLength={40} {...bind("length")} />
              <div className="sm:col-span-2">
                <Field
                  label="Location"
                  placeholder="Highland Park"
                  maxLength={80}
                  {...bind("location")}
                />
              </div>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-semibold">Services provided</legend>
                <p className="text-sm text-black/60">The first one you pick is the main one.</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {services.map((s) => {
                    const at = p.services.indexOf(s.id)
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={at >= 0}
                        onClick={() =>
                          set(
                            "services",
                            at >= 0 ? p.services.filter((x) => x !== s.id) : [...p.services, s.id],
                          )
                        }
                        className={`rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${at >= 0 ? "border-g-blue bg-g-blue text-white" : "border-black/25 hover:bg-black/5"}`}
                      >
                        {s.name}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </div>
          ),
        },
        {
          name: "The story",
          missing:
            (empty("summary") && "Add the one line summary.") ||
            (empty("problem") && "Describe the problem.") ||
            (empty("solution") && "Describe the solution.") ||
            (empty("materials") && "Add the materials and color."),
          body: (
            <div className="space-y-6">
              <TextArea
                label="One line summary"
                hint="Shown in the list of projects and in search results."
                maxLength={300}
                {...bind("summary")}
              />
              <TextArea
                label="The problem"
                hint="What was wrong?"
                maxLength={3000}
                {...bind("problem")}
              />
              <TextArea
                label="The solution"
                hint="What did you do about it?"
                maxLength={3000}
                {...bind("solution")}
              />
              <TextArea
                label="Materials and color"
                hint="What did you use, and in what color?"
                maxLength={3000}
                {...bind("materials")}
              />
            </div>
          ),
        },
        {
          name: "Extra fields",
          missing:
            p.extra.some((x) => !x.label.trim() || !x.value.trim()) &&
            "Give each extra field a title and text, or remove it.",
          body: (
            <div>
              <h2 className="text-xl font-bold">Anything else to add?</h2>
              <p className="mt-1 text-black/65">
                Optional. Add your own parts, such as Warranty or What the owner said.
              </p>
              <div className="mt-5 space-y-4">
                {p.extra.map((x, i) => {
                  const change = (part: Partial<typeof x>) =>
                    set(
                      "extra",
                      p.extra.map((y, j) => (j === i ? { ...y, ...part } : y)),
                    )
                  return (
                    <div key={i} className="space-y-4 rounded-2xl border border-black/12 p-5">
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <Field
                            label="Title"
                            value={x.label}
                            maxLength={80}
                            onChange={(label) => change({ label })}
                          />
                        </div>
                        <IconButton
                          label={`Remove ${x.label || "this field"}`}
                          onClick={() =>
                            set(
                              "extra",
                              p.extra.filter((_, j) => j !== i),
                            )
                          }
                          className="mb-1"
                        >
                          {icons.remove}
                        </IconButton>
                      </div>
                      <TextArea
                        label="Text"
                        value={x.value}
                        maxLength={3000}
                        onChange={(value) => change({ value })}
                      />
                    </div>
                  )
                })}
              </div>
              {p.extra.length < MAX_EXTRA && (
                <div className="mt-4">
                  <Button onClick={() => set("extra", [...p.extra, { label: "", value: "" }])}>
                    Add a field
                  </Button>
                </div>
              )}
            </div>
          ),
        },
        {
          name: "Preview",
          body: (
            <div>
              <LiveChoice live={p.live} onChange={(live) => set("live", live)} />
              <PreviewPart
                title="Past Work list"
                text="Its row on the Past Work page, as it looks when someone points at it."
              >
                <div className="bg-red-bright px-6 md:px-12 py-10 text-cream" data-theme="dark">
                  <div className="border-y border-cream/25">
                    <ProjectRow project={shown} open />
                  </div>
                </div>
              </PreviewPart>
              <PreviewPart title="Project page" text="What opens when someone clicks the row.">
                <div
                  className="bg-red-bright px-6 md:px-12 pb-16 pt-4 text-cream"
                  data-theme="dark"
                >
                  <ProjectArticle project={shown} />
                </div>
              </PreviewPart>
            </div>
          ),
        },
      ]}
    />
  )
}

const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleDateString("en-US", { month: "long" }),
)

/** A month and year, as "2026-10". Two lists, as not every browser has a month picker. */
function MonthField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [picked, setPicked] = useState(() => value.split("-"))
  const [year = "", month = ""] = picked
  const now = new Date().getFullYear()
  const set = (y: string, m: string) => {
    setPicked([y, m])
    onChange(y && m ? `${y}-${m}` : "")
  }
  return (
    <fieldset>
      <legend className="text-sm font-semibold">Date finished</legend>
      <div className="mt-1.5 grid grid-cols-[1.4fr_1fr] gap-2">
        <select
          aria-label="Month"
          value={month}
          onChange={(e) => set(year, e.target.value)}
          className={inputClass}
        >
          <option value="">Month</option>
          {months.map((name, i) => (
            <option key={name} value={String(i + 1).padStart(2, "0")}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Year"
          value={year}
          onChange={(e) => set(e.target.value, month)}
          className={inputClass}
        >
          <option value="">Year</option>
          {Array.from({ length: 30 }, (_, i) => String(now + 1 - i)).map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}
