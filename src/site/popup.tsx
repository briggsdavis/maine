import { useMutation } from "convex/react"
import { ConvexError } from "convex/values"
import { useEffect, useState, type FormEvent } from "react"
import { useLocation } from "react-router"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"
import { FadeDialog } from "./dialog"
import { TLink } from "./motion"
import { useLive } from "./saved"
import { hold, isHeld, useTrack } from "./track"

const WAIT = 8000

export type PopupLook = {
  title: string
  text: string
  button?: { label: string; link: string }
  email?: { label: string; thanks: string }
  layout: "none" | "left" | "right" | "top"
  photo?: { url: string }
  colors: { background: string; text: string; button: string; buttonText: string }
}

/** The site's display font has letters, numbers and a few marks; a title with others goes without. */
const displayable = (title: string) => /^[\w\s,.-]*$/.test(title)

const actionClass =
  "inline-flex items-center justify-center px-6 py-3.5 text-center text-[13px] font-semibold uppercase tracking-[0.16em] transition-opacity duration-300 hover:opacity-85 disabled:opacity-60"

/** How a pop-up looks, on the site and in the admin's preview. It fits itself to the room it has. */
export function PopupCard({
  popup: p,
  onOpen,
  onJoin,
  onClose,
}: {
  popup: PopupLook
  /** Its button was pressed. */
  onOpen?: () => void
  /** Takes an email address; throws when that did not work. */
  onJoin?: (email: string) => Promise<void>
  onClose?: () => void
}) {
  const side = p.layout === "left" || p.layout === "right"
  const { colors } = p
  const action = { background: colors.button, color: colors.buttonText }
  return (
    <div className="@container">
      <div
        className={`relative flex flex-col ${side ? "@xl:min-h-[25rem] @xl:flex-row" : ""} ${p.layout === "right" ? "@xl:flex-row-reverse" : ""}`}
        style={{ background: colors.background, color: colors.text }}
      >
        {p.layout !== "none" && p.photo && (
          <div
            className={`relative shrink-0 overflow-hidden ${side ? "aspect-[16/9] @xl:aspect-auto @xl:w-1/2" : "aspect-[16/8]"}`}
          >
            <img src={p.photo.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-center p-7 @xl:p-10">
          <h2
            className={`break-words pr-8 text-[1.9rem] leading-[1.1] @xl:text-[2.4rem] ${displayable(p.title) ? "font-display" : "font-bold tracking-tight"}`}
          >
            {p.title}
          </h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed">{p.text}</p>
          {p.email && <Join email={p.email} colors={colors} onJoin={onJoin} />}
          {p.button && (
            <div className="mt-6">
              <TLink to={p.button.link} onClick={onOpen} className={actionClass} style={action}>
                {p.button.label}
              </TLink>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center transition-opacity duration-300 hover:opacity-75"
          style={{ background: colors.background }}
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-3.5 w-3.5"
            aria-hidden
          >
            <path d="M1 1l10 10M11 1L1 11" />
          </svg>
        </button>
      </div>
    </div>
  )
}

function Join({
  email,
  colors,
  onJoin,
}: {
  email: NonNullable<PopupLook["email"]>
  colors: PopupLook["colors"]
  onJoin?: (email: string) => Promise<void>
}) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = useState("")
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!onJoin) return
    const form = new FormData(e.currentTarget)
    setState("sending")
    setError("")
    try {
      // people never see the second box, so whatever fills it in is not a person
      if (!form.get("website")) await onJoin(String(form.get("email")))
      setState("done")
    } catch (err) {
      setState("idle")
      setError(
        err instanceof ConvexError
          ? String(err.data)
          : "That did not go through. Please try again.",
      )
    }
  }
  if (state === "done")
    return (
      <p role="status" className="fade-in mt-6 text-lg font-semibold">
        {email.thanks}
      </p>
    )
  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <input
        name="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        aria-label="Email address"
        placeholder="Email address"
        className="block w-full border border-current/60 bg-transparent px-4 py-3 text-base outline-none placeholder:text-current placeholder:opacity-75 focus:border-current"
      />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button
        disabled={state === "sending"}
        className={`${actionClass} w-full`}
        style={{ background: colors.button, color: colors.buttonText }}
      >
        {state === "sending" ? "Sending" : email.label}
      </button>
      {error && (
        <p role="alert" className="text-sm">
          {error}
        </p>
      )}
    </form>
  )
}

/** Whether now is a bad time: the menu, the large map or a photo is open, or a form is in use. */
const occupied = () =>
  document.documentElement.style.overflow === "hidden" ||
  !!document.querySelector("dialog[open]") ||
  !!document.activeElement?.matches("input, textarea, select")

/**
 * The pop-up that is switched on, 8 seconds after someone arrives, on every page but Contact. Once
 * closed it stays away for a week, and for good once they have left an email address.
 */
export function Popup() {
  const live = useLive(api.marketing.active)?.popup
  const onContact = /^\/contact\/?$/.test(useLocation().pathname)
  const { promoted } = useTrack()
  const join = useMutation(api.subscribers.join)
  const [waited, setWaited] = useState(false)
  const [shown, setShown] = useState<typeof live>(null)
  const [joined, setJoined] = useState(false)
  const [opened, setOpened] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setWaited(true), WAIT)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!waited || onContact || !live || shown || isHeld("joined") || isHeld(`popup-${live.id}`))
      return
    const show = () => {
      if (occupied()) return
      clearInterval(id)
      setShown(live)
      setJoined(false)
      setOpened(false)
      promoted("popup", live.id, "view")
    }
    const id = setInterval(show, 500)
    show()
    return () => clearInterval(id)
  }, [waited, onContact, live, shown, promoted])

  if (!shown) return null
  const event = (what: "click" | "close" | "email") => promoted("popup", shown.id, what)
  return (
    <FadeDialog
      label={shown.title}
      onClose={() => {
        hold(`popup-${shown.id}`)
        // leaving by the button, or after signing up, is not turning it down
        if (!joined && !opened) event("close")
        setShown(null)
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] backdrop:bg-black/55 ${shown.layout === "left" || shown.layout === "right" ? "max-w-[52rem]" : "max-w-[34rem]"}`}
    >
      {(close) => (
        <PopupCard
          popup={shown}
          onClose={close}
          onOpen={() => {
            event("click")
            setOpened(true)
            close()
          }}
          onJoin={async (email) => {
            await join({ email, popup: shown.id as Id<"popups"> })
            hold("joined", Infinity)
            event("email")
            setJoined(true)
          }}
        />
      )}
    </FadeDialog>
  )
}
