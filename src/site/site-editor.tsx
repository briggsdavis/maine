import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { EditorCommand, EditorStatus } from "./edit-layer"
import { Button } from "./shell"

/** The page is laid out at least this wide and scaled to fit, so it looks as it does on a desktop. */
const PAGE_WIDTH = 1440

const idle: EditorStatus = { source: "site-editor", dirty: false, state: "idle" }

/** The home page itself in a frame, ready to edit, with Save in the top right. */
export function SiteEditor({ onDirty }: { onDirty: (dirty: boolean) => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState(idle)
  const [size, setSize] = useState({ w: 0, h: 0 })

  const tell = (command: EditorCommand["command"]) =>
    frame.current?.contentWindow?.postMessage({ command }, window.location.origin)

  useEffect(() => {
    const onMessage = (e: MessageEvent<EditorStatus>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data?.source === "site-editor") setStatus(e.data)
    }
    window.addEventListener("message", onMessage)
    tell("hello")
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useEffect(() => {
    onDirty(status.dirty)
    return () => onDirty(false)
  }, [status.dirty, onDirty])

  useLayoutEffect(() => {
    const el = stage.current!
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const width = Math.max(PAGE_WIDTH, size.w)
  const scale = size.w / width || 1
  const saving = status.state === "saving"

  return (
    <div className="flex h-svh flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-red-deep/20 px-6 py-4">
        <div>
          <h1 className="font-display text-2xl leading-tight">Home</h1>
          <p className="text-sm opacity-75">Click any text, button or photo to change it.</p>
        </div>
        <div className="flex items-center gap-6">
          <p role="status" className="max-w-xs text-sm">
            {status.state === "error"
              ? status.error
              : status.dirty
                ? "Unsaved changes"
                : status.state === "saved"
                  ? "Saved. Your site is updated."
                  : ""}
          </p>
          {status.dirty && (
            <Button tone="ghost" arrow={false} disabled={saving} onClick={() => tell("discard")}>
              Discard
            </Button>
          )}
          <Button arrow={false} disabled={!status.dirty || saving} onClick={() => tell("save")}>
            {saving ? "Saving" : "Save"}
          </Button>
        </div>
      </div>
      {/* above the admin page's own paper grain (z 60), as the page in the frame brings its own */}
      <div ref={stage} className="relative z-[61] min-h-0 flex-1 overflow-hidden">
        {size.w > 0 && (
          <iframe
            ref={frame}
            src="/?edit"
            title="Home page, editable"
            className="absolute left-0 top-0 origin-top-left"
            style={{ width, height: size.h / scale, transform: `scale(${scale})` }}
          />
        )}
      </div>
    </div>
  )
}
