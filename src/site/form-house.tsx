/*
 * The house beside the contact form. Its pictures are all the same size and line up, so each one
 * lies over the last. Every topic has one step of work for each field in its form, so finishing
 * any field changes the house; the lit windows come on once the form is sent.
 */
const walls = ["siding-side", "siding-front"]
const work = {
  inspection: [
    ["worn"],
    ["felt"],
    ["shingles"],
    ["caps"],
    ["siding-side"],
    ["siding-front"],
    ["gutters"],
  ],
  emergency: [["storm"], ["tarp"], ["worn", "felt", "shingles"], ["caps"], walls, ["gutters"]],
  general: [["worn"], ["felt"], ["shingles", "caps"], walls, ["gutters"]],
}
/** Whole pictures, or ones shown whole under another, fade; new parts go on from the bottom up. */
const fades = ["worn", "storm", "tarp", "lit"]

/** A worn house, or one hit by a storm, that gets repaired as `done`, the fields filled in, goes up. */
export function FormHouse({
  kind,
  done,
  sent,
  className = "",
}: {
  kind: keyof typeof work
  done: number
  sent: boolean
  className?: string
}) {
  const steps = [...work[kind], ["lit"]]
  const at = sent ? steps.length : done
  return (
    <div
      role="img"
      aria-label={
        kind === "emergency"
          ? "A storm damaged house that is repaired as you fill in the form"
          : "A worn house that gets a new roof, siding and gutters as you fill in the form"
      }
      className={`relative overflow-hidden bg-[#4b5a34] ${className}`}
    >
      {steps.flatMap((files, step) =>
        files.map((file) => (
          <img
            key={`${kind}-${file}`}
            src={`/images/form-house/${file}.webp`}
            alt=""
            width={800}
            height={1000}
            decoding="async"
            data-on={at >= step && (sent || file !== "lit")}
            className={`absolute inset-0 h-full w-full object-cover object-[58%_52%] ${
              fades.includes(file) ? "house-fade" : "house-wipe"
            }`}
          />
        )),
      )}
    </div>
  )
}
