import { reviewCount, useContent } from "./content"
import { edit } from "./editing"
import { EchoTitle } from "./motion"

/**
 * What customers say, in ruled boxes on a cream band. The same reviews show on the home and
 * contact pages; they are edited on the home page in the site editor.
 */
export function Testimonials() {
  const { t } = useContent()
  return (
    <section className="overflow-hidden bg-cream px-6 py-14 text-red-deep md:px-12 md:py-20">
      <div data-parallax="0.14">
        <EchoTitle
          as="h2"
          text={t("home.reviews.title")}
          className="text-[min(2.1rem,8.6vw)] leading-[1.15] md:text-[4.4rem]"
          {...edit("home.reviews.title")}
        />
        <ul
          data-stagger="0.12"
          className="mt-10 grid border-l border-t border-red-deep/25 md:mt-12 md:grid-cols-3"
        >
          {Array.from({ length: reviewCount }, (_, i) => `home.reviews.${i}`).map((id) => (
            <li
              key={id}
              data-stagger-item
              className="flex flex-col justify-between gap-10 border-b border-r border-red-deep/25 p-6 md:min-h-[300px] md:p-9"
            >
              <blockquote
                {...edit(`${id}.quote`)}
                className="whitespace-pre-line text-lg leading-snug md:text-xl md:leading-snug"
              >
                {t(`${id}.quote`)}
              </blockquote>
              <div>
                <p {...edit(`${id}.name`, "line")} className="font-semibold">
                  {t(`${id}.name`)}
                </p>
                <p {...edit(`${id}.detail`, "line")} className="mt-1 text-sm opacity-75">
                  {t(`${id}.detail`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
