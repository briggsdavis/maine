import type { ReactNode } from "react"
import { useParams } from "react-router"
import { ServicePhoto } from "./before-after"
import { useCatalog, type Service } from "./catalog"
import { useContent } from "./content"
import { edit, item } from "./editing"
import { InspectionLabels, InspectionList } from "./inspection"
import {
  EchoTitle,
  MorphLink,
  serviceImageBox,
  TLink,
  useMorphTarget,
  usePageMotion,
} from "./motion"
import { drawings, PagePlans, Plan } from "./plans"
import { Arrow, BackLink, InfoGrid, LinkButton } from "./shell"

/**
 * A short page header, a third of the screen tall, with the title on its bottom edge. For red pages.
 * `id` is where its title's wording is kept.
 */
export function PageHero({ id, children }: { id: string; children?: ReactNode }) {
  const { t } = useContent()
  return (
    <section className="flex flex-wrap items-end justify-between gap-6 px-6 pb-10 pt-[calc(8rem+var(--bar-h))] md:h-[35svh] md:min-h-[280px] md:px-12 md:pt-0">
      <EchoTitle
        text={t(id)}
        on="red"
        className="text-[2.625rem] leading-none md:text-[4.2rem]"
        {...edit(id)}
      />
      {children && (
        <p data-reveal className="max-w-sm pb-2">
          {children}
        </p>
      )}
    </section>
  )
}

/** The inspection's own photo has labels on it, placed for that picture and no other. */
const LABELLED = "/images/inspection/house.webp"
const isLabelled = (s: Pick<Service, "photo" | "after">) => s.photo.url === LABELLED && !s.after

/** Words in the introduction that link to a service, for as long as they are there. */
const linked: Record<string, string> = {
  "free roof inspection": "free-roof-inspection",
  replacement: "roof-replacement",
  repair: "roof-repair",
}

/** A paragraph of the introduction, with the first mention of each service linked to its page. */
function Intro({ id }: { id: string }) {
  const { t, selected } = useContent()
  const { services } = useCatalog()
  const left = new Set(Object.keys(linked))
  // the links are bolder, so they would sit differently from the text box while it is typed in
  const parts =
    selected === id ? [t(id)] : t(id).split(new RegExp(`\\b(${[...left].join("|")})\\b`))
  return (
    <p className="whitespace-pre-line" {...edit(id)}>
      {parts.map((part, i) => {
        if (!left.delete(part)) return part
        const there = services.some((s) => s.slug === linked[part])
        return (
          <TLink
            key={i}
            to={there ? `/services/${linked[part]}` : "/services"}
            className="font-semibold underline underline-offset-4"
          >
            {part}
          </TLink>
        )
      })}
    </p>
  )
}

/** Every service as a card with its before and after photo. `as` is the level of the names' headings. */
export function ServiceCards({ as, className = "" }: { as: "h2" | "h3"; className?: string }) {
  const { services } = useCatalog()
  return (
    <ul className={`grid gap-6 md:grid-cols-2 xl:grid-cols-3 ${className}`}>
      {services.map((s) => (
        <li key={s.slug} data-reveal {...item({ list: "services", id: s.id })}>
          <MorphLink
            to={`/services/${s.slug}`}
            landAt={() => serviceImageBox(isLabelled(s))}
            className={cardClass}
            data-cuelume-tap=""
          >
            <ServiceCard service={s} as={as} />
          </MorphLink>
        </li>
      ))}
    </ul>
  )
}

export const cardClass =
  "group block h-full border border-cream/30 p-3 pb-6 transition-colors duration-500 hover:border-cream/80"

/** What is on a service's card. */
export function ServiceCard({
  service: s,
  as: Tag,
}: {
  service: Pick<Service, "slug" | "name" | "photo" | "after" | "blurb">
  as: "h2" | "h3"
}) {
  return (
    <>
      <div data-theme="dark" className="aspect-[4/3] overflow-hidden">
        <div className="relative h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.03]">
          <ServicePhoto service={s} data-morph-card={s.slug} className="relative h-full w-full">
            {isLabelled(s) && <InspectionLabels card />}
          </ServicePhoto>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4 px-2">
        <Tag className="font-display text-[1.5rem] leading-tight md:text-[1.75rem]">{s.name}</Tag>
        <Arrow className="shrink-0 transition-transform duration-500 group-hover:translate-x-1.5" />
      </div>
      <p className="mt-2 px-2 text-sm leading-relaxed">{s.blurb}</p>
    </>
  )
}

/** A service's title, details and description, as on its page. `children` go before the text. */
export function ServiceText({
  service: s,
  children,
}: {
  service: Pick<Service, "name" | "facts" | "description">
  children?: ReactNode
}) {
  return (
    <>
      <EchoTitle
        text={`${s.name}\nin Pittsburgh`}
        on="red"
        className="mt-3 text-[min(2.4rem,10.2vw)] leading-[1.15] md:text-[min(3.6rem,4.35vw)]"
      />
      {s.facts.length > 0 && (
        <InfoGrid
          tone="dark"
          className="mt-8 max-w-xl"
          items={s.facts.map((f, i) => ({
            ...f,
            accent: i === 0,
            wide: i === s.facts.length - 1 && s.facts.length % 2 === 1,
          }))}
        />
      )}
      {children}
      <p data-reveal className="mt-10 max-w-xl whitespace-pre-line leading-relaxed">
        {s.description}
      </p>
    </>
  )
}

export function ServicesPage() {
  const root = usePageMotion()
  return (
    <div
      ref={root}
      data-theme="dark"
      className="grain min-h-svh overflow-clip bg-red-bright text-cream"
    >
      <PagePlans />
      <div data-leave className="pb-16 md:pb-24">
        <PageHero id="services.title" />
        <div
          data-reveal
          className="grid gap-6 px-6 pb-12 text-lg leading-relaxed md:grid-cols-2 md:gap-12 md:px-12 md:pb-16"
        >
          <Intro id="services.text1" />
          <Intro id="services.text2" />
        </div>
        <ServiceCards as="h2" className="px-6 md:px-12" />
      </div>
    </div>
  )
}

/**
 * One service: its photo held on the left, the details to the right. The photo sits in from the
 * left edge by the page margin (24px on phones, 48px above), with that same gap under the nav,
 * below it and beside the text. serviceImageBox works out the same spot for the photo's flight.
 */
export function ServicePage() {
  const { slug } = useParams()
  const root = usePageMotion()
  const img = useMorphTarget()
  const { services } = useCatalog()
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound to="/services" label="All services" />
  const inspection = isLabelled(s)
  const next = services[(services.indexOf(s) + 1) % services.length]
  return (
    <div ref={root} data-theme="dark" className="grain overflow-clip bg-red-bright text-cream">
      <Plan
        phone
        onLoad
        drawing={drawings.elevation}
        className="-right-[18vw] top-[58svh] w-[84vw] md:right-[1vw] md:top-[8rem] md:w-[30vw]"
      />
      <Plan
        phone
        drawing={drawings.truss}
        className="-left-[20vw] bottom-[4%] w-[96vw] md:bottom-[3%] md:left-[52vw] md:w-[42vw]"
      />
      <div data-leave className="md:grid md:grid-cols-2">
        <div
          data-exit
          className="px-6 pt-[calc(var(--nav-h)+24px)] md:sticky md:top-0 md:h-[100svh] md:pb-12 md:pl-12 md:pr-0 md:pt-[calc(var(--nav-h)+48px)]"
        >
          <div
            className={`relative h-[50svh] overflow-hidden md:h-full ${inspection ? "md:max-xl:max-h-[calc((50vw-48px)*1.25)]" : ""}`}
          >
            <ServicePhoto
              key={s.slug}
              ref={img}
              service={s}
              control
              data-morph-slug={s.slug}
              className="absolute inset-0"
            >
              {inspection && <InspectionLabels />}
            </ServicePhoto>
          </div>
          {inspection && <InspectionList className="mt-6 md:hidden" />}
        </div>
        <section className="min-h-[100svh] px-6 pb-14 pt-10 md:px-12 md:pb-20 md:pt-[calc(var(--nav-h)+48px)]">
          <div data-reveal>
            <BackLink to="/services">All services</BackLink>
          </div>
          <ServiceText service={s}>
            {inspection && <InspectionList className="mt-10 max-w-xl max-md:hidden xl:hidden" />}
          </ServiceText>
          <div data-reveal className="mt-12 flex flex-wrap gap-6">
            <LinkButton to="/past-work" tone="cream">
              See past work
            </LinkButton>
            <LinkButton to="/contact" tone="ghost">
              Book a free inspection
            </LinkButton>
          </div>
          {next !== s && (
            <div data-reveal className="mt-14 border-t border-cream/20 pt-6">
              <TLink
                to={`/services/${next.slug}`}
                className="group flex items-center justify-between gap-6"
              >
                <span className="text-sm">Next service</span>
                <span className="flex items-center gap-4 font-display text-[1.5rem]">
                  {next.name}
                  <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
                </span>
              </TLink>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export function NotFound({ to, label }: { to: string; label: string }) {
  const root = usePageMotion()
  return (
    <div ref={root} className="overflow-clip">
      <div
        data-leave
        className="flex min-h-[70svh] flex-col items-start justify-end gap-8 px-6 pb-24 md:px-12"
      >
        <EchoTitle text="Not found" className="text-[2.625rem] md:text-[4.2rem]" />
        <div data-reveal>
          <BackLink to={to}>{label}</BackLink>
        </div>
      </div>
    </div>
  )
}
