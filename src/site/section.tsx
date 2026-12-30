import type { ComponentProps } from "react"
import { useContent } from "./content"
import { edit } from "./editing"
import { EchoTitle } from "./motion"
import { LinkButton } from "./shell"

/** A link button whose label and link come from the site editor. */
export function ContentButton({
  id,
  ...look
}: { id: string } & Pick<ComponentProps<typeof LinkButton>, "tone" | "size">) {
  const { t } = useContent()
  return (
    <LinkButton to={t(`${id}.to`)} {...look} {...edit(id, "button")}>
      {t(`${id}.label`)}
    </LinkButton>
  )
}

/**
 * A section's title, from the site editor. `fit` lets it shrink on short or narrow desktop windows,
 * for sections that should fit on one screen. "line" also keeps a short title on one line.
 */
export function SectionTitle({
  id,
  on,
  fit,
}: {
  id: string
  on: "red" | "minor" | "cream"
  fit?: boolean | "line"
}) {
  const { t } = useContent()
  return (
    <EchoTitle
      as="h2"
      text={t(id)}
      on={on}
      className={`leading-[1.15] ${
        fit === "line"
          ? "text-[min(3.4rem,7.4vw)] lg:text-[min(4.4rem,4.6vw,8svh)]"
          : `text-[min(2.1rem,8.6vw)] md:text-[4.4rem] ${fit ? "xl:text-[min(4.4rem,5vw,8.4svh)]" : ""}`
      }`}
      {...edit(id)}
    />
  )
}
