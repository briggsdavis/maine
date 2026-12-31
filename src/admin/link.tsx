import { useQuery } from "convex/react"
import { useState } from "react"
import { api } from "../../convex/_generated/api"
import { pages } from "../site/shell"
import { Field, Problem, Select } from "./ui"

const OTHER = "Another link"

/** What someone types for a link, as a full link: "example.com" and phone numbers included. */
function toLink(raw: string) {
  const s = raw.trim()
  if (/^(\/|https:\/\/|tel:|mailto:)/.test(s)) return s
  if (s.startsWith("http://")) return s.replace("http:", "https:")
  if (/^[^\s@/]+@[^\s@/]+\.\w+$/.test(s)) return `mailto:${s}`
  if (/^\+?[\d\s().-]{7,}$/.test(s)) return `tel:${s.replace(/[^\d+]/g, "")}`
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return `https://${s}`
  return null
}

/** Where a link goes: a page of the site from a list, or any other address typed in. */
export function LinkField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (link: string) => void
}) {
  const services = useQuery(api.services.all)
  const targets = [
    ...pages.map((p) => [p.to, p.label]),
    ["/faq", "FAQ"],
    ...(services ?? []).map((s) => [`/services/${s.slug}`, `Service, ${s.name}`]),
  ]
  const [chose, setChose] = useState<boolean>()
  const [typed, setTyped] = useState(value)
  const listed = targets.some(([to]) => to === value)
  const other = chose ?? (!!services && !listed)
  return (
    <div className="space-y-4">
      <Select
        label={label}
        value={other ? OTHER : value}
        onChange={(to) => {
          setChose(to === OTHER)
          if (to === OTHER) setTyped("")
          else onChange(to)
        }}
      >
        {targets.map(([to, name]) => (
          <option key={to} value={to}>
            {name}
          </option>
        ))}
        <option>{OTHER}</option>
      </Select>
      {other && (
        <div>
          <Field
            label="Web address, phone or email"
            value={typed}
            maxLength={500}
            onChange={(v) => {
              setTyped(v)
              const link = toLink(v)
              if (link) onChange(link)
            }}
          />
          <Problem>{typed && !toLink(typed) && "That does not look like a link yet."}</Problem>
        </div>
      )}
    </div>
  )
}
