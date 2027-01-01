import { useCallback, useRef, useState, type ReactNode } from "react"
import { SiteEditor, type EditorPage } from "./site-editor"
import { Button } from "./ui"

/** A page of the site to edit in place, or the list behind it to add to, reorder and delete from. */
export function PageOrList({
  page,
  List,
  onDirty,
}: {
  page: EditorPage
  /** `children` go beside its own buttons. */
  List: (props: { children: ReactNode }) => ReactNode
  onDirty: (dirty: boolean) => void
}) {
  const [listed, setListed] = useState(false)
  const dirty = useRef(false)
  const note = useCallback(
    (d: boolean) => {
      dirty.current = d
      onDirty(d)
    },
    [onDirty],
  )
  return listed ? (
    <List>
      <Button onClick={() => setListed(false)}>Back to the page</Button>
    </List>
  ) : (
    <SiteEditor page={page} onDirty={note}>
      <Button
        onClick={() =>
          (!dirty.current || window.confirm("Leave without saving your changes?")) &&
          setListed(true)
        }
      >
        Manage list
      </Button>
    </SiteEditor>
  )
}
