import { useEffect, useState, type ReactNode } from "react"
import { monthName, projectAlt, type Project } from "./catalog"
import { FadeDialog } from "./dialog"
import { EchoTitle } from "./motion"
import { InfoGrid } from "./shell"

/** One project, laid out like a short article. Also the preview in the admin. */
export function ProjectArticle({
  project: p,
  before,
  after,
}: {
  project: Omit<Project, "id" | "slug" | "services" | "starred" | "live">
  before?: ReactNode
  after?: ReactNode
}) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <article className="mx-auto max-w-[960px]">
      {before}
      <div
        data-reveal
        data-theme="dark"
        className="mt-8 aspect-[4/3] overflow-hidden md:aspect-[80/27]"
      >
        {p.photos[0] && (
          <img
            data-parallax="0.12"
            src={p.photos[0].url}
            fetchPriority="high"
            alt={projectAlt(p)}
            className="h-full w-full scale-[1.14] object-cover object-[50%_40%]"
          />
        )}
      </div>
      <EchoTitle
        text={p.name}
        on="red"
        className="mt-12 text-[min(2.4rem,10.2vw)] leading-[1.15] md:text-[4rem]"
      />
      <InfoGrid
        tone="dark"
        className="mt-10"
        items={[
          { label: "Date", value: monthName(p.date), accent: true },
          { label: "Job length", value: p.length },
          { label: "Services", value: p.serviceNames.join(" · ") },
          { label: "Location", value: p.location },
        ]}
      />
      {p.photos.length > 1 && (
        <ul data-reveal className="mt-12 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-4 md:gap-4">
          {p.photos.slice(1).map((photo, i) => (
            <li key={photo.id}>
              <button
                type="button"
                aria-label={`Open photo ${i + 2} of ${p.photos.length}`}
                aria-haspopup="dialog"
                onClick={() => setOpen(i + 1)}
                data-theme="dark"
                className="group block aspect-[4/3] w-full overflow-hidden"
              >
                <img
                  src={photo.url}
                  loading="lazy"
                  alt={`${projectAlt(p)}, photo ${i + 2}`}
                  className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-12 border-b border-cream/25 md:mt-14">
        {[
          { label: "The problem", value: p.problem },
          { label: "The solution", value: p.solution },
          { label: "Materials and colors", value: p.materials },
          ...p.extra,
        ].map(({ label, value }, i) => (
          <section
            key={i}
            data-reveal
            className="grid gap-3 border-t border-cream/25 py-7 md:grid-cols-12 md:gap-8 md:py-9"
          >
            <h2 className="font-display text-[1.5rem] leading-tight md:col-span-4 md:text-[1.75rem]">
              {label}
            </h2>
            <p className="whitespace-pre-line text-lg leading-relaxed md:col-span-8">{value}</p>
          </section>
        ))}
      </div>
      {after}
      {open !== null && (
        <Lightbox
          photos={p.photos.map((x) => x.url)}
          alt={projectAlt(p)}
          start={open}
          onClose={() => setOpen(null)}
        />
      )}
    </article>
  )
}

/** Photos one at a time over the whole screen. Fades in and out; arrow keys move between them. */
function Lightbox({
  photos,
  alt,
  start,
  onClose,
}: {
  photos: string[]
  alt: string
  start: number
  onClose: () => void
}) {
  const [at, setAt] = useState(start)
  const step = (by: number) => setAt((i) => (i + by + photos.length) % photos.length)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })
  return (
    <FadeDialog
      label="Project photos"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/90 p-4 text-cream md:p-12"
    >
      {(close) => (
        <>
          <img
            key={at}
            src={photos[at]}
            alt={`${alt}, photo ${at + 1}`}
            className="fade-in pointer-events-none h-full w-full object-contain"
          />
          <LightboxButton label="Close" onClick={close} className="right-4 top-4">
            <path d="M2 2l8 8M10 2l-8 8" />
          </LightboxButton>
          <LightboxButton
            label="Previous photo"
            onClick={() => step(-1)}
            className="left-4 top-1/2 -translate-y-1/2"
          >
            <path d="M8 1.5L3.5 6 8 10.5" />
          </LightboxButton>
          <LightboxButton
            label="Next photo"
            onClick={() => step(1)}
            className="right-4 top-1/2 -translate-y-1/2"
          >
            <path d="M4 1.5L8.5 6 4 10.5" />
          </LightboxButton>
        </>
      )}
    </FadeDialog>
  )
}

function LightboxButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string
  onClick: () => void
  className: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute grid h-12 w-12 place-items-center border border-cream bg-dirt text-cream transition-colors duration-300 hover:bg-cream hover:text-dirt ${className}`}
    >
      <svg
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="h-4 w-4"
        aria-hidden
      >
        {children}
      </svg>
    </button>
  )
}
