import { AreaFinder } from "./area"
import { useContent } from "./content"
import { edit } from "./editing"
import { EchoTitle, TLink, usePageMotion } from "./motion"
import { Places } from "./places"
import { PagePlans } from "./plans"
import { ContentButton } from "./section"

export function ServiceAreaPage() {
  const root = usePageMotion()
  const { t } = useContent()
  return (
    <div ref={root} data-theme="dark" className="grain min-h-svh overflow-clip bg-red text-cream">
      <PagePlans />
      <div data-leave className="pb-16 md:pb-24">
        <section className="flex flex-wrap items-end justify-between gap-6 px-6 pb-10 pt-[calc(8rem+var(--bar-h))] md:h-[35svh] md:min-h-[280px] md:px-12 md:pt-0">
          <EchoTitle
            text={t("area.title")}
            on="minor"
            className="text-[2.625rem] leading-none md:text-[4.2rem]"
            {...edit("area.title")}
          />
          <div data-reveal className="pb-2">
            <ContentButton id="area.button" tone="cream" />
          </div>
        </section>

        <div className="px-6 md:px-12">
          <AreaFinder tone="dark" />
        </div>

        <section className="mt-20 px-6 md:mt-28 md:px-12">
          <Places notes />
          <div data-reveal className="mt-10 flex flex-wrap items-baseline gap-x-2 text-lg">
            <p {...edit("area.more.text")} className="whitespace-pre-line">
              {t("area.more.text")}
            </p>
            <TLink
              to={t("area.more.button.to")}
              className="underline underline-offset-4"
              {...edit("area.more.button", "button")}
            >
              {t("area.more.button.label")}
            </TLink>
          </div>
        </section>
      </div>
    </div>
  )
}
