import type { ReactNode } from "react"
import { DeleteButton, IconButton, icons, Switch } from "./ui"

/** One pop-up or bar in its list: how it really looks, over its switch and buttons. */
export function PromoCard({
  name,
  active,
  warning,
  onActive,
  onEdit,
  onDelete,
  children,
}: {
  name: string
  active: boolean
  warning?: string
  onActive: (active: boolean) => void
  onEdit: () => void
  onDelete: () => Promise<unknown>
  children: ReactNode
}) {
  return (
    <li
      className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-300 ${active ? "border-g-green" : "border-black/12"}`}
    >
      {/* a preview, so nothing in it can be used */}
      <div inert className={`transition-opacity duration-300 ${active ? "" : "opacity-65"}`}>
        {children}
      </div>
      <div className="flex items-center gap-2 border-t border-black/12 px-4 py-2.5">
        <Switch on={active} label={`Show ${name} on the site`} onChange={onActive} />
        <span
          className={`ml-1 flex-1 text-sm ${active ? "font-semibold text-[#137333]" : "text-black/60"}`}
        >
          {active ? "Live on your site" : "Off"}
        </span>
        <IconButton label={`Edit ${name}`} onClick={onEdit}>
          {icons.edit}
        </IconButton>
        <DeleteButton what={name} warning={warning} onDelete={onDelete} />
      </div>
    </li>
  )
}
