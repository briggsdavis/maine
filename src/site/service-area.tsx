import { AreaFinder } from "./area"
import { EchoTitle, TLink, usePageMotion } from "./motion"
import { Places } from "./places"
import { PagePlans } from "./plans"
import { LinkButton } from "./shell"

export function ServiceAreaPage() {
  const root = usePageMotion()
  return (
    <div ref={root} data-theme="dark" className="grain min-h-svh overflow-clip bg-red text-cream">
      <PagePlans />
      <div data-leave className="pb-16 md:pb-24">
        <section className="flex flex-wrap items-end justify-between gap-6 px-6 pb-10 pt-32 md:h-[35svh] md:min-h-[280px] md:px-12 md:pt-0">
          <EchoTitle
            text={"Pittsburgh roofing\nservice area"}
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

        <section className="mt-20 px-6 md:mt-28 md:px-12">
          <Places notes />
          <p data-reveal className="mt-10 text-lg">
            Don't see your town or zip code?{" "}
            <TLink to="/contact" className="underline underline-offset-4">
              Get in touch
            </TLink>
            , we often travel for larger jobs.
          </p>
        </section>
      </div>
    </div>
  )
}
