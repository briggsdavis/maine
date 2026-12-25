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

/** A section's title, from the site editor. */
export function SectionTitle({ id, on }: { id: string; on: "red" | "minor" | "cream" }) {
  const { t } = useContent()
  return (
    <EchoTitle
      as="h2"
      text={t(id)}
      on={on}
      className="text-[min(2.1rem,8.6vw)] leading-[1.15] md:text-[4.4rem]"
      {...edit(id)}
    />
  )
}
