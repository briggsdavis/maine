/**
 * Two jagged ridgelines, all straight edges, for the bottom of a bright red section: a darker red
 * slope with a dirt brown band running across it. Everything above them is see-through. `flip`
 * mirrors it.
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
        <path
          className="fill-dirt"
          d="M0 250L280 430L400 385L760 525L1000 490L1145 545L1440 330V470L1150 640L1000 582L760 625L395 437L285 478L0 264Z"
        />
      </g>
    </svg>
  )
}
