import type { Id } from "../../convex/_generated/dataModel"
import type { Item } from "../site/editing"
import { AreaForm } from "./area"
import { FaqSectionForm } from "./faq"
import { ProjectForm } from "./projects"
import { ServiceForm } from "./services"

/** The form for the service area or one thing out of any list, or for a new one without an id. */
export function ItemForm({
  item,
  onClose,
}: {
  item: Item | { list: Item["list"]; id?: undefined }
  onClose: () => void
}) {
  if (item.list === "area") return <AreaForm onClose={onClose} />
  if (item.list === "services")
    return <ServiceForm id={item.id as Id<"services"> | undefined} onClose={onClose} />
  if (item.list === "projects")
    return <ProjectForm id={item.id as Id<"projects"> | undefined} onClose={onClose} />
  return (
    <FaqSectionForm
      id={item.id as Id<"faqSections"> | undefined}
      question={"question" in item ? item.question : undefined}
      onClose={onClose}
    />
  )
}
