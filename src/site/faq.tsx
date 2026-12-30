import { useEffect, useRef, useState } from "react"
import { faqId, useContent } from "./content"
import { faqGroups, type Faq } from "./data"
import { edit, editing } from "./editing"
import { EchoTitle, Rise, scrollToElement, usePageMotion } from "./motion"
import { PagePlans } from "./plans"
import { LinkButton, PhoneLink } from "./shell"

let holding = 0
/** While an answer folds, stops the browser scrolling the page to make up for the change in height. */
function holdScroll() {
  const page = document.documentElement
  page.style.overflowAnchor = "none"
  clearTimeout(holding)
  holding = window.setTimeout(() => (page.style.overflowAnchor = ""), 700)
}

/** Questions that open one at a time. `dark` is for red backgrounds. */
export function FaqList({
  items,
  tone = "light",
  openFirst = true,
  className = "",
}: {
  items: Faq[]
  tone?: "light" | "dark"
  openFirst?: boolean
  className?: string
}) {
  const [open, setOpen] = useState<number | null>(openFirst ? 0 : null)
  const { t, selected } = useContent()
  // in the site editor, picking a question opens it so its answer can be edited too
  useEffect(() => {
    if (!editing || !selected) return
    const i = items.findIndex((f) => selected === `${faqId(f)}.q`)
    if (i >= 0) setOpen(i)
  }, [selected, items])
  const rule = tone === "dark" ? "border-cream/20" : "border-red-deep/20"
  return (
    <ul className={className}>
      {items.map((f, i) => (
        <li key={faqId(f)} data-reveal className={`border-t last:border-b ${rule}`}>
          <button
            {...(editing && { "data-edit-for": `${faqId(f)}.q` })}
            aria-expanded={open === i}
            onClick={() => {
              holdScroll()
              setOpen(open === i ? null : i)
            }}
            className="flex w-full items-center justify-between gap-6 py-6 text-left text-xl"
          >
            <span {...edit(`${faqId(f)}.q`, "line")} className="flex-1">
              {t(`${faqId(f)}.q`)}
            </span>
            <span
              className={`relative h-4 w-4 shrink-0 transition-transform duration-500 ${open === i ? "rotate-45" : ""}`}
            >
              <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
              <span className="absolute left-1/2 top-0 h-4 w-px bg-current" />
            </span>
          </button>
          <div
            className={`grid transition-[grid-template-rows] duration-500 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
          >
            <p className={`overflow-hidden pr-10 ${tone === "dark" ? "" : "opacity-75"}`}>
              <span className="block pb-6">
                <span {...edit(`${faqId(f)}.a`)} className="block whitespace-pre-line">
                  {t(`${faqId(f)}.a`)}
                </span>
              </span>
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The full FAQ: topics listed in a column that stays in view, questions grouped by topic. */
export function FaqPage() {
  const root = usePageMotion()
  const groups = useRef<(HTMLElement | null)[]>([])
  return (
    <div ref={root} data-theme="dark" className="grain min-h-svh overflow-clip bg-red text-cream">
      <PagePlans />
      {/* no data-leave: it follows the page's height, which changes with every answer opened */}
      <div className="px-6 pb-16 pt-40 md:px-12 md:pb-24 md:pt-48">
        <div className="grid gap-16 md:grid-cols-12 md:gap-x-8">
          <aside className="md:col-span-5">
            <div className="md:sticky md:top-32">
              <EchoTitle
                text={"Roofing\nquestions"}
                on="minor"
                className="text-[2.625rem] leading-[1.15] md:text-[2.4rem] lg:text-[3.4rem] xl:text-[4.2rem]"
              />
              <p data-reveal className="mt-6 max-w-sm text-lg opacity-80">
                Straight answers to what Pittsburgh homeowners ask us most. If yours is not here,
                call us on <PhoneLink className="whitespace-nowrap underline underline-offset-4" />.
              </p>
              <ul data-reveal className="mt-8 space-y-2">
                {faqGroups.map((g, i) => (
                  <li key={g.title}>
                    <button
                      onClick={() => groups.current[i] && scrollToElement(groups.current[i]!)}
                      className="text-left opacity-70 transition-opacity duration-300 hover:opacity-100"
                    >
                      {g.title}
                    </button>
                  </li>
                ))}
              </ul>
              <div data-reveal className="mt-8">
                <LinkButton to="/contact" tone="cream">
                  Ask us directly
                </LinkButton>
              </div>
            </div>
          </aside>

          <div className="space-y-20 md:col-span-7 md:col-start-6 md:space-y-28">
            {faqGroups.map((g, i) => (
              <section key={g.title} ref={(el) => void (groups.current[i] = el)}>
                <h2 className="font-display text-[1.75rem] leading-[1.05] md:text-[2.4rem]">
                  <Rise>{g.title}</Rise>
                </h2>
                <FaqList items={g.items} tone="dark" openFirst={i === 0} className="mt-8" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
