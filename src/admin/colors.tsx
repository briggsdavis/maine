import { useState } from "react"
import { inputClass } from "./ui"

/** The site's own colors, one click away. */
const swatches = [
  "#930001",
  "#d02727",
  "#720000",
  "#4c1c0f",
  "#e5d79a",
  "#e2b579",
  "#ffffff",
  "#000000",
]

/** Relative brightness, as web accessibility rules work it out. */
function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** Whether text in one color is hard to read on the other. */
export function hardToRead(a: string, b: string) {
  const [dark, light] = [brightness(a), brightness(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05) < 4.5
}

/** A color from the site's own, a picker, or its code typed in. */
export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (hex: string) => void
}) {
  const [typed, setTyped] = useState<string | null>(null)
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex gap-2">
        <input
          type="color"
          aria-label={`${label}, picker`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[46px] w-14 shrink-0 rounded-xl border border-black/25 bg-white p-1"
        />
        <input
          aria-label={`${label}, code`}
          value={typed ?? value}
          maxLength={7}
          onChange={(e) => {
            const v = e.target.value
            setTyped(v)
            const hex = v.startsWith("#") ? v : `#${v}`
            if (/^#[0-9a-f]{6}$/i.test(hex)) onChange(hex.toLowerCase())
          }}
          onBlur={() => setTyped(null)}
          className={inputClass}
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            aria-label={`${label} ${hex}`}
            aria-pressed={value === hex}
            onClick={() => onChange(hex)}
            className={`h-7 w-7 rounded-full border border-black/20 transition-shadow duration-200 ${value === hex ? "ring-2 ring-g-blue ring-offset-2" : ""}`}
            style={{ background: hex }}
          />
        ))}
      </div>
    </fieldset>
  )
}

/** A warning when two colors are too alike to read. */
export function ReadingCheck({
  text,
  behind,
  what,
}: {
  text: string
  behind: string
  what: string
}) {
  if (!hardToRead(text, behind)) return null
  return (
    <p role="status" className="rounded-xl bg-g-yellow/20 px-4 py-3 text-sm">
      {what} is hard to read in these colors. Try a lighter or darker one.
    </p>
  )
}
