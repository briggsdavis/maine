import type { ReactNode } from "react"
import { DeleteButton, IconButton, icons, Switch } from "./ui"

/** One project, service or pop-up in its list: its picture and name, then everything that can be done to it. */
export function Row({
  picture,
  name,
  detail,
  handle,
  star,
  live,
  onLive,
  warning,
  onEdit,
  onDelete,
}: {
  picture: ReactNode
  name: string
  detail: string
  handle?: ReactNode
  star?: ReactNode
  live: boolean
  onLive: (live: boolean) => void
  /** What else happens when it is deleted. */
  warning?: string
  onEdit: () => void
  onDelete: () => Promise<unknown>
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-black/12 bg-white p-3 sm:flex-nowrap">
      {handle}
      <div className="relative flex min-w-0 flex-1 items-center gap-4">
        <span
          className={`shrink-0 transition-[opacity,filter] duration-300 ${live ? "" : "opacity-50 grayscale"}`}
        >
          {picture}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{name}</span>
          <span className="block truncate text-sm text-black/60">{detail}</span>
        </span>
        {/* over the picture rather than around it, as a picture may hold buttons of its own */}
        <button
          type="button"
          aria-label={`Open ${name}`}
          onClick={onEdit}
          className="absolute inset-0 rounded-xl"
        />
      </div>
      <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
        <span className="mr-2 flex items-center gap-2 text-sm">
          <span
            className={`w-14 text-right ${live ? "font-semibold text-[#137333]" : "text-black/60"}`}
          >
            {live ? "Live" : "Not live"}
          </span>
          <Switch on={live} label={`Show ${name} on the site`} onChange={onLive} />
        </span>
        {star}
        <IconButton label={`Edit ${name}`} onClick={onEdit}>
          {icons.edit}
        </IconButton>
        <DeleteButton what={name} warning={warning} onDelete={onDelete} />
      </div>
    </div>
  )
}

export const RowPhoto = ({ src }: { src: string }) => (
  <img src={src} alt="" loading="lazy" className="h-14 w-20 rounded-xl object-cover" />
)

/** On the last step of a form: whether visitors see it as soon as it is saved. */
export function LiveChoice({
  live,
  onChange,
}: {
  live: boolean
  onChange: (live: boolean) => void
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-5 rounded-2xl border border-black/12 p-4">
      <div>
        <p className="font-semibold">{live ? "Live on your site" : "Not live yet"}</p>
        <p className="text-sm text-black/60">
          {live
            ? "Visitors see this as soon as you save."
            : "It is saved here for you, and visitors cannot see it. Switch it on whenever you like."}
        </p>
      </div>
      <Switch on={live} label="Live on your site" onChange={onChange} />
    </div>
  )
}
