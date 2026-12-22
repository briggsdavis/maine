import { services, zipCodes } from "./data"
import { AreaFinder } from "./area"
import { EchoTitle, Rise, TLink, usePageMotion } from "./motion"
import { LinkButton } from "./shell"

export function ServiceAreaPage() {
  const root = usePageMotion()
  const names = services.map((s) => s.name.toLowerCase())
  return (
    <div
      ref={root}
      data-theme="dark"
      className="grain min-h-svh bg-red pb-16 text-cream md:pb-24"
    >
      <section className="flex flex-wrap items-end justify-between gap-6 px-6 pb-10 pt-32 md:h-[35svh] md:min-h-[280px] md:px-12 md:pt-0">
        <EchoTitle
          text="Service area"
          on="minor"
          className="text-[2.625rem] leading-none md:text-[4.2rem]"
        />
        <div data-reveal className="pb-2">
          <LinkButton to="/contact" tone="cream">
            Contact
          </LinkButton>
        </div>
      </section>

      <div className="px-6 md:px-12">
        <AreaFinder tone="dark" />
      </div>

      <section className="mt-24 grid gap-10 px-6 md:mt-32 md:grid-cols-12 md:px-12">
        <h2 className="font-display text-[2.1rem] leading-none md:col-span-4 md:text-[3.3rem]">
          <Rise>Where we work</Rise>
        </h2>
        <div data-reveal className="space-y-5 text-lg md:col-span-7 md:col-start-6">
          <p>
            Maine Storm Roofing and Restoration serves homeowners across Pittsburgh and Allegheny
            County, from the city neighborhoods to the North Hills, South Hills and the river towns.
            We offer {names.slice(0, -1).join(", ")} and {names.at(-1)} throughout the area, with
            free roof inspections and fast storm response.
          </p>
          <p className="opacity-80">
            You can find the zip codes we cover listed below. If yours is not here,{" "}
            <TLink to="/contact" className="underline underline-offset-4">
              get in touch
            </TLink>
            , we often travel for larger jobs.
          </p>
        </div>
      </section>

      <section className="mt-20 px-6 md:px-12">
        <h2 className="sr-only">Zip codes we cover</h2>
        <ul
          data-stagger="0.015"
          className="grid grid-cols-2 border-l border-t border-cream/25 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6"
        >
          {zipCodes.map((z) => (
            <li
              key={z.zip}
              data-stagger-item
              className="border-b border-r border-cream/25 px-5 py-4"
            >
              <span className="block text-base font-semibold tracking-[0.12em]">{z.zip}</span>
              <span className="text-sm opacity-70">{z.area}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
