import { useMutation, useQuery } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { Button, Card, DeleteButton, Field, Heading, Locked, Select } from "./ui"

type Subscriber = NonNullable<FunctionReturnType<typeof api.subscribers.list>>[number]
const PAGE = 100

const day = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

/** One spreadsheet cell. Anything a spreadsheet would run as a formula is kept as plain text. */
const cell = (s: string) => `"${s.replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`

function download(rows: Subscriber[]) {
  const lines = [
    ["Email", "Date", "Pop-up"],
    ...rows.map((s) => [s.email, new Date(s.at).toLocaleDateString("en-CA"), s.from]),
  ]
  // the mark at the start tells Excel the file is UTF-8
  const csv = "\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
  const link = Object.assign(document.createElement("a"), { href: url, download: "emails.csv" })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Every email address left in a pop-up. */
export function Subscribers() {
  const list = useQuery(api.subscribers.list)
  const remove = useMutation(api.subscribers.remove)
  const [q, setQ] = useState("")
  const [from, setFrom] = useState("")
  const [shown, setShown] = useState(PAGE)

  const all = list ?? []
  const found = all.filter(
    (s) => (!from || s.from === from) && s.email.includes(q.trim().toLowerCase()),
  )
  return (
    <div>
      <Heading
        title="Email capture"
        text="Email addresses people left in your pop-ups, newest first."
      >
        <Button disabled={!found.length} onClick={() => download(found)}>
          Download as spreadsheet
        </Button>
      </Heading>
      {list === null ? (
        <Locked what="Emails" />
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Field
              label="Search"
              type="search"
              placeholder="Email address"
              value={q}
              onChange={(v) => {
                setQ(v)
                setShown(PAGE)
              }}
            />
            <Select
              label="Pop-up"
              value={from}
              onChange={(v) => {
                setFrom(v)
                setShown(PAGE)
              }}
            >
              <option value="">All pop-ups</option>
              {[...new Set(all.map((s) => s.from))].sort().map((title) => (
                <option key={title}>{title}</option>
              ))}
            </Select>
          </div>
          <p role="status" className="mt-6 text-sm text-black/65">
            {list ? `${found.length} ${found.length === 1 ? "email" : "emails"}` : "Loading"}
          </p>
          <Card className="mt-3 !p-0">
            <ul className="divide-y divide-black/8">
              {found.slice(0, shown).map((s) => (
                <li
                  key={s.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-5 py-2.5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_7rem_auto]"
                >
                  <a
                    href={`mailto:${encodeURIComponent(s.email)}`}
                    className="truncate font-semibold hover:underline"
                  >
                    {s.email}
                  </a>
                  <span className="truncate text-sm text-black/65 max-md:order-3">{s.from}</span>
                  <span className="text-sm text-black/65 max-md:order-4">{day(s.at)}</span>
                  <DeleteButton what={s.email} onDelete={() => remove({ id: s.id })} />
                </li>
              ))}
              {list && !found.length && (
                <li className="px-5 py-8 text-black/65">
                  {all.length
                    ? "No emails match that."
                    : "No emails yet. Create a pop-up that asks for one and switch it on."}
                </li>
              )}
            </ul>
          </Card>
          {found.length > shown && (
            <Button className="mt-6" onClick={() => setShown(shown + PAGE)}>
              Show more
            </Button>
          )}
        </>
      )}
    </div>
  )
}
