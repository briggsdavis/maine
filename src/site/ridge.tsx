/**
 * A jagged ridgeline in darker red, all straight edges, for the bottom of a bright red section.
 * Everything above it is see-through. `flip` mirrors it.
 */
export function Ridge({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      data-ridge
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute max-w-none ${className}`}
    >
      <g transform={flip ? "matrix(-1 0 0 1 1440 0)" : undefined}>
        <path
          className="fill-red"
          d="M0 40L250 300L330 240L600 510L850 575L1000 555L1145 595L1440 420V900H0Z"
        />
      </g>
    </svg>
  )
}
