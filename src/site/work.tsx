import { useParams } from "react-router"
import { pastWork, type Project } from "./data"
import { EchoTitle, Rise, TLink, usePageMotion } from "./motion"
import { PagePlans } from "./plans"
import { NotFound, PageHero } from "./services"
import { Arrow, BackLink, InfoGrid, LinkButton } from "./shell"

/** What a project's photo shows, for image search and screen readers. */
const photoAlt = (p: Project) =>
  `${p.name}, ${p.service.toLowerCase()} in ${p.location}, Pittsburgh`
const year = (date: string) => date.split(" ").pop()

/**
 * Every project in one long list. Hovering a row opens it to show its photo and a line about it;
 * on touch screens, which cannot hover, every row is open.
 */
export function WorkPage() {
  const root = usePageMotion()
  return (
    <div
      ref={root}
      data-theme="dark"
      className="grain min-h-svh overflow-clip bg-red-bright text-cream"
    >
      <PagePlans />
      <div data-leave className="pb-16 md:pb-24">
        <PageHero title={"Past roofing\nprojects"}>
          Roof replacements, repairs, siding and gutters we have finished on homes across
          Pittsburgh.{" "}
          <span className="hidden [@media(hover:hover)]:inline">
            Hover a project for the details.
          </span>
        </PageHero>
        <div className="px-6 md:px-12">
          <div data-reveal className="hidden grid-cols-12 gap-4 pb-3 text-sm md:grid">
            <span className="col-span-5">Project</span>
            <span className="col-span-3">Services</span>
            <span className="col-span-2">Location</span>
            <span className="col-span-2 text-right">Year</span>
          </div>
          <ul className="border-b border-cream/25 [&:hover>li>a]:opacity-55 [&>li:hover>a]:opacity-100">
            {pastWork.map((p) => (
              <li key={p.slug} data-reveal className="border-t border-cream/25">
                <TLink
                  to={`/past-work/${p.slug}`}
                  className="group block py-5 transition-opacity duration-500 md:py-6"
                  data-cuelume-tap=""
                >
                  <div className="grid grid-cols-12 items-baseline gap-x-2 gap-y-3 md:gap-4">
                    <span className="col-span-12 font-display text-[1.6rem] leading-tight md:col-span-5 md:text-[2rem]">
                      {p.name}
                    </span>
                    <span className="col-span-6 text-sm md:col-span-3 md:text-base">
                      {p.services.join(", ")}
                    </span>
                    <span className="col-span-4 text-sm md:col-span-2 md:text-base">
                      {p.location}
                    </span>
                    <span className="col-span-2 text-right text-sm md:text-base">
                      {year(p.date)}
                    </span>
                  </div>
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-12 items-start gap-4 pt-6 md:items-end">
                        <div
                          data-theme="dark"
                          className="col-span-5 aspect-[4/3] overflow-hidden md:col-span-3"
                        >
                          <img
                            src={p.image}
                            alt={photoAlt(p)}
                            loading="lazy"
                            className="h-full w-full scale-[1.08] object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-100"
                          />
                        </div>
                        <div className="col-span-7 md:col-span-5 md:col-start-6">
                          <p className="text-sm">{p.date}</p>
                          <p className="mt-2 text-lg leading-snug">{p.description}</p>
                        </div>
                        <span className="col-span-12 flex items-center justify-end gap-3 text-sm md:col-span-2 md:col-start-11">
                          View project
                          <Arrow className="transition-transform duration-500 group-hover:translate-x-1.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </TLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/** One project, laid out like a short article, with three more projects to read next. */
export function ProjectPage() {
  const { slug } = useParams()
  const root = usePageMotion()
  const i = pastWork.findIndex((p) => p.slug === slug)
  if (i < 0) return <NotFound to="/past-work" label="All projects" />
  const p = pastWork[i]
  const more = [1, 2, 3].map((k) => pastWork[(i + k) % pastWork.length])
  return (
    <div
      ref={root}
      data-theme="dark"
      className="grain min-h-svh overflow-clip bg-red-bright text-cream"
    >
      <PagePlans />
      <div data-leave className="px-6 pb-16 pt-32 md:px-12 md:pb-24 md:pt-36">
        <article className="mx-auto max-w-[960px]">
          <div data-reveal>
            <BackLink to="/past-work">All projects</BackLink>
          </div>
          <div
            data-reveal
            data-theme="dark"
            className="mt-8 aspect-[4/3] overflow-hidden md:aspect-[80/27]"
          >
            <img
              data-parallax="0.12"
              src={p.image}
              fetchPriority="high"
              alt={photoAlt(p)}
              className="h-full w-full scale-[1.14] object-cover object-[50%_40%]"
            />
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
              { label: "Date", value: p.date, accent: true },
              { label: "Job length", value: p.length },
              { label: "Services", value: p.services.join(" · ") },
              { label: "Location", value: p.location },
            ]}
          />
          <div className="mt-12 border-b border-cream/25 md:mt-14">
            {[
              ["The problem", p.problem],
              ["The solution", p.solution],
              ["Materials and colors", p.materials],
            ].map(([title, text]) => (
              <section
                key={title}
                data-reveal
                className="grid gap-3 border-t border-cream/25 py-7 md:grid-cols-12 md:gap-8 md:py-9"
              >
                <h2 className="font-display text-[1.5rem] leading-tight md:col-span-4 md:text-[1.75rem]">
                  {title}
                </h2>
                <p className="text-lg leading-relaxed md:col-span-8">{text}</p>
              </section>
            ))}
          </div>
          <div data-reveal className="mt-10">
            <LinkButton to="/contact" tone="cream">
              Book a free inspection
            </LinkButton>
          </div>
        </article>

        <section className="mx-auto mt-28 max-w-[960px] md:mt-36">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-[2.1rem] uppercase md:text-[4.4rem]">
              <Rise>More projects</Rise>
            </h2>
            <div data-reveal className="mb-[0.735rem] md:mb-[1.54rem]">
              <BackLink to="/past-work">Back to all projects</BackLink>
            </div>
          </div>
          <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            {more.map((m) => (
              <li key={m.slug} data-reveal>
                <TLink to={`/past-work/${m.slug}`} className="group block" data-cuelume-tap="">
                  <div data-theme="dark" className="aspect-[4/5] overflow-hidden">
                    <img
                      src={m.image}
                      alt={photoAlt(m)}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <h3 className="font-display text-[1.35rem] leading-tight">{m.name}</h3>
                    <Arrow className="shrink-0 transition-transform duration-500 group-hover:translate-x-1.5" />
                  </div>
                  <p className="mt-1 text-sm">
                    {m.service}, {m.location}
                  </p>
                </TLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
