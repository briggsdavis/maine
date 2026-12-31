import { useMutation } from "convex/react"
import { ConvexError } from "convex/values"
import { useMemo, useRef, useState, type ReactNode } from "react"
import { api } from "../../convex/_generated/api"
import { Problem } from "./ui"

/** A photo by its stored id, with the address to show it from. Until it is saved they are the same. */
export type Photo = { id: string; url: string }

/** Photos from a phone or camera are far bigger than the page needs, so shrink them first. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  // browsers that cannot write WebP hand back a PNG instead
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.85))
  if (!blob) throw new Error("Could not convert")
  return new File([blob], "image", { type: blob.type })
}

/** Holds newly picked photos in the browser, and uploads them only once something is saved. */
export function usePhotos() {
  const uploadUrl = useMutation(api.siteContent.uploadUrl)
  const picked = useRef(new Map<string, { file: File; stored?: string }>())
  return useMemo(
    () => ({
      add: async (file: File): Promise<Photo> => {
        const small = await shrink(file)
        const url = URL.createObjectURL(small)
        picked.current.set(url, { file: small })
        return { id: url, url }
      },
      isNew: (id: string) => picked.current.has(id),
      /** Uploads a new photo, once, and gives its stored id. Others are stored already. */
      store: async (id: string) => {
        const photo = picked.current.get(id)
        if (!photo) return id
        if (!photo.stored) {
          const res = await fetch(await uploadUrl(), {
            method: "POST",
            headers: { "Content-Type": photo.file.type },
            body: photo.file,
          })
          if (!res.ok) throw new ConvexError("The photo did not upload. Try again.")
          photo.stored = ((await res.json()) as { storageId: string }).storageId
        }
        return photo.stored
      },
    }),
    [uploadUrl],
  )
}
export type Photos = ReturnType<typeof usePhotos>

/** A box to click, or drop a photo on, to choose one. `children` replaces the words inside. */
export function PhotoDrop({
  label,
  photos,
  max = 1,
  onAdd,
  className = "",
  children,
}: {
  label: string
  photos: Photos
  /** How many may be picked at once. */
  max?: number
  onAdd: (photos: Photo[]) => void
  className?: string
  children?: ReactNode
}) {
  const input = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<"idle" | "over" | "reading" | "bad">("idle")
  const read = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, max)
    if (!list.length) return setState("idle")
    setState("reading")
    try {
      onAdd(await Promise.all(list.map(photos.add)))
      setState("idle")
    } catch {
      setState("bad")
    }
  }
  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setState("over")
        }}
        onDragLeave={() => setState("idle")}
        onDrop={(e) => {
          e.preventDefault()
          void read(e.dataTransfer.files)
        }}
        className={`grid w-full place-items-center rounded-2xl border-2 border-dashed p-4 text-center text-sm font-semibold transition-colors duration-200 ${state === "over" ? "border-g-blue bg-g-blue/10" : "border-black/25 hover:border-g-blue hover:bg-g-blue/5"} ${className}`}
      >
        <span>
          {state === "reading" ? "Reading" : label}
          {children}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={max > 1}
        aria-label={label}
        className="hidden"
        onChange={(e) => {
          void read(e.target.files).finally(() => (e.target.value = ""))
        }}
      />
      <Problem>{state === "bad" && "That file could not be read. Try a JPG, PNG or WebP."}</Problem>
    </div>
  )
}

/** One photo: a box to add it, then the photo with a way to swap it. */
export function PhotoField({
  label,
  photo,
  photos,
  onChange,
}: {
  label: string
  photo?: Photo
  photos: Photos
  onChange: (photo: Photo) => void
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      {photo && (
        <img
          src={photo.url}
          alt={label}
          className="mb-3 aspect-[4/3] w-full rounded-2xl object-cover"
        />
      )}
      <PhotoDrop
        label={photo ? "Swap photo" : "Add a photo"}
        photos={photos}
        onAdd={([p]) => onChange(p)}
        className={photo ? "" : "aspect-[4/3]"}
      >
        {!photo && <span className="block font-normal text-black/60">or drop one here</span>}
      </PhotoDrop>
    </div>
  )
}
