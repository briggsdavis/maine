import { useMutation, useQuery } from "convex/react"
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { Link, Navigate, useLocation } from "react-router"
import { api } from "../../convex/_generated/api"
import { Logo } from "../site/shell"
import { Analytics } from "./analytics"
import { AreaEditor } from "./area"
import { Bars } from "./bars"
import { Contacts } from "./contacts"
import { FaqSections } from "./faq"
import { PageOrList } from "./page-or-list"
import { Icon, type IconName } from "./icons"
import type { AdminPath } from "./paths"
import { Popups } from "./popups"
import { Projects } from "./projects"
import { Services } from "./services"
import { SiteEditor } from "./site-editor"
import { Subscribers } from "./subscribers"
import { buttonClass, Chevron, Heading, margin } from "./ui"

/** A page of the admin. `onDirty` tells the menu there is something unsaved. */
type Page = (props: { onDirty: (dirty: boolean) => void }) => ReactNode

const routes: Record<AdminPath, Page> = {
  "/admin/analytics": () => <Analytics />,
  "/admin/service-area": AreaEditor,
  "/admin/site/home": (p) => <SiteEditor key="home" page="home" {...p} />,
  "/admin/site/services": (p) => (
    <PageOrList key="services" page="services" List={Services} {...p} />
  ),
  "/admin/site/past-work": (p) => <PageOrList key="work" page="work" List={Projects} {...p} />,
  "/admin/site/service-area": (p) => <SiteEditor key="area" page="area" {...p} />,
  "/admin/site/contact": (p) => <SiteEditor key="contact" page="contact" {...p} />,
  "/admin/site/faq": (p) => <PageOrList key="faq" page="faq" List={FaqSections} {...p} />,
  "/admin/contacts": () => <Contacts />,
  "/admin/marketing/popups": () => <Popups />,
  "/admin/marketing/bars": () => <Bars />,
  "/admin/emails": () => <Subscribers />,
  "/admin/tutorial": () => <Heading title="Tutorial" text="Coming later." />,
}

/** /admin: the logo and account buttons across the top, a side panel, and the chosen tool. */
export function Admin() {
  const { pathname } = useLocation()
  const unread = useQuery(api.contacts.unread)
  const fill = useMutation(api.catalog.fill)
  useEffect(() => void fill(), [fill])
  const dirty = useRef(false)
  const onDirty = useCallback((d: boolean) => void (dirty.current = d), [])
  // below large screens the menu folds away, and does so again once a page is picked
  const [menuAt, setMenuAt] = useState("")
  const menu = menuAt === pathname
  const Shown = routes[pathname as AdminPath] as Page | undefined

  /** Stays put when there are unsaved changes and the person would rather keep them. */
  const leave = (e: MouseEvent) => {
    if (dirty.current && !window.confirm("Leave without saving your changes?")) e.preventDefault()
  }

  const item = (to: string, icon: IconName, name: string, badge?: ReactNode) => {
    const here = pathname === to
    return (
      <li>
        <Link
          to={to}
          aria-current={here ? "page" : undefined}
          onClick={(e) => (here ? e.preventDefault() : leave(e))}
          className={`flex items-center gap-3 rounded-full px-4 py-2 transition-colors duration-200 ${here ? "bg-g-blue/12 font-semibold text-[#0b57d0]" : "hover:bg-black/5"}`}
        >
          <Icon name={icon} />
          <span className="flex-1">{name}</span>
          {badge}
        </Link>
      </li>
    )
  }

  return (
    <div className="admin admin-page min-h-svh bg-white">
      <header
        className={`${margin} z-[70] flex h-20 items-center justify-between gap-4 border-b border-black/12 bg-white lg:fixed lg:inset-x-0 lg:top-0`}
      >
        <Logo className="w-28 text-red sm:w-36" />
        <div className="flex gap-3">
          <a href="/" target="_blank" rel="noreferrer" className={buttonClass("plain", true)}>
            View site
          </a>
          {/* there is no login yet, so this only goes back to the site */}
          <Link to="/" onClick={leave} className={buttonClass("solid", true)}>
            Log out
          </Link>
        </div>
      </header>
      {/* pulled out by the rows' own padding, so their words line up with the logo */}
      <nav
        aria-label="Admin"
        className="border-b border-black/12 bg-white px-2 py-2 md:px-8 lg:fixed lg:bottom-0 lg:left-0 lg:top-20 lg:w-72 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:pr-4 lg:py-8"
      >
        <button
          aria-expanded={menu}
          onClick={() => setMenuAt(menu ? "" : pathname)}
          className="flex w-full items-center justify-between rounded-full px-4 py-2 font-semibold lg:hidden"
        >
          Menu
          <Chevron className={`transition-transform duration-300 ${menu ? "rotate-180" : ""}`} />
        </button>
        <div
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out motion-reduce:transition-none lg:visible lg:grid-rows-[1fr] ${menu ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
        >
          <ul className="min-h-0 space-y-0.5 overflow-hidden">
            {item("/admin/analytics", "chart", "Analytics")}
            {item("/admin/service-area", "map", "Service area")}
            <Group name="Site editor" icon="layout" at="/admin/site" pathname={pathname}>
              {item("/admin/site/home", "home", "Home")}
              <li className="flex items-center gap-3 px-4 py-2 text-black/50">
                <Icon name="info" />
                <span className="flex-1">About</span>
                <span>Coming later</span>
              </li>
              {item("/admin/site/services", "hammer", "Services")}
              {item("/admin/site/past-work", "photo", "Past Work")}
              {item("/admin/site/service-area", "pin", "Service Area")}
              {item("/admin/site/contact", "phone", "Contact")}
              {item("/admin/site/faq", "question", "FAQ")}
            </Group>
            {item(
              "/admin/contacts",
              "inbox",
              "Contacts",
              !!unread && (
                <span className="min-w-6 rounded-full bg-[#d93025] px-1.5 text-center text-xs font-semibold leading-6 tabular-nums text-white">
                  {unread > 99 ? "99+" : unread}
                  <span className="sr-only"> new</span>
                </span>
              ),
            )}
            <Group name="Marketing" icon="megaphone" at="/admin/marketing" pathname={pathname}>
              {item("/admin/marketing/popups", "window", "Pop-ups")}
              {item("/admin/marketing/bars", "bar", "Announcement bars")}
            </Group>
            {item("/admin/emails", "mail", "Email capture")}
            {item("/admin/tutorial", "book", "Tutorial")}
          </ul>
        </div>
      </nav>
      <main className={`${margin} py-10 lg:ml-72 lg:pt-[7.5rem]`}>
        {Shown ? <Shown onDirty={onDirty} /> : <Navigate to="/admin/analytics" replace />}
      </main>
    </div>
  )
}

/** A part of the menu that folds open and closed. */
function Group({
  name,
  icon,
  at,
  pathname,
  children,
}: {
  name: string
  icon: IconName
  /** Open to begin with on addresses that start like this. */
  at: string
  pathname: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(pathname.startsWith(`${at}/`))
  return (
    <li>
      <button
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 rounded-full px-4 py-2 text-left transition-colors duration-200 hover:bg-black/5"
      >
        <Icon name={icon} />
        <span className="flex-1">{name}</span>
        <Chevron className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {/* unfolds by growing its one grid row from nothing to the height of the list */}
      <div
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <ul className="min-h-0 space-y-0.5 overflow-hidden pl-4 text-sm">{children}</ul>
      </div>
    </li>
  )
}
