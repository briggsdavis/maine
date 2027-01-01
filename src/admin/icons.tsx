/* The admin's line icons, drawn on a 24 by 24 grid. They sit beside words, so they say nothing. */

const shapes = {
  chart: <path d="M4 4v16h16M8.5 16v-4M13 16V8M17.5 16v-6" />,
  map: <path d="M9 4 3.5 6.5v13L9 17l6 3 5.5-2.5v-13L15 7zM9 4v13M15 7v13" />,
  layout: <path d="M3.5 4.5h17v15h-17zM3.5 9.5h17M9.5 9.5v10" />,
  home: <path d="m3.5 11 8.5-7 8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20" />,
  info: <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 11v5M12 7.8v.2" />,
  hammer: <path d="m13.5 10.5-8 8a1.8 1.8 0 0 1-2.5-2.5l8-8M9 6l3-2.5h4L20.5 8v3l-2 2z" />,
  photo: (
    <path d="M3.5 5h17v14h-17zM3.5 16l4.5-4.5 4 4 3-3 5.5 5M15.5 8.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z" />
  ),
  pin: (
    <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 7.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z" />
  ),
  phone: (
    <path d="M5 4h4l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2L20 15v4a1.5 1.5 0 0 1-1.5 1.5C10.5 20 4 13.5 3.5 5.5A1.5 1.5 0 0 1 5 4z" />
  ),
  question: (
    <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM9.5 9.7a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.8M12 16.5v.2" />
  ),
  people: (
    <path d="M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM2.5 20c0-3.5 2.5-5.5 6.5-5.5s6.5 2 6.5 5.5M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 15c2.3.7 3.5 2.4 3.5 5" />
  ),
  megaphone: <path d="M4 9.5v5h3.5L18 19V5L7.5 9.5zM7.5 14.5 9 20h2.5l-1.2-4.2M21 10.5v3" />,
  window: <path d="M3.5 4.5h17v15h-17zM7.5 9h9v6h-9z" />,
  bar: <path d="M3.5 4.5h17v15h-17zM3.5 9h17M7 6.8h7" />,
  mail: <path d="M3.5 5.5h17v13h-17zM4 6l8 7 8-7" />,
  book: (
    <path d="M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14c-3.5 0-6.5.5-8.5 2zM12 6.5v14" />
  ),
  inbox: <path d="M3.5 13.5 6.5 5h11l3 8.5V19h-17zM3.5 13.5H9l1 2.5h4l1-2.5h5.5" />,
  eye: (
    <path d="M2.5 12C5 7.5 8.2 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.7 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />
  ),
  pages: <path d="M8 3.5h7l4.5 4.5v9H8zM15 3.5V8h4.5M4.5 7v13.5H15" />,
  target: (
    <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 11.9v.2" />
  ),
  globe: (
    <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17" />
  ),
  activity: <path d="M3 12h4l3-7.5 4.5 15L17.5 12H21" />,
  devices: <path d="M15 17H3.5V5h15v3.5M8 20.5h5M15 11h5.5v9.5H15z" />,
  mobile: <path d="M7 3h10v18H7zM11 18h2" />,
  tablet: <path d="M4.5 3h15v18h-15zM11 18h2" />,
  computer: <path d="M3.5 4.5h17v11.5h-17zM12 16v4M8 20h8" />,
  check: <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM8 12.3l2.8 2.7L16 9.5" />,
  cross: <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM9 9l6 6M15 9l-6 6" />,
  click: <path d="m9.5 9.5 11 4-4.8 2.2L13.5 20.5zM8.5 3v2.5M3 8.5h2.5M4.6 4.6l1.8 1.8" />,
  clock: <path d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2" />,
  calendar: <path d="M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4" />,
  search: <path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.3 15.3l5.2 5.2" />,
  more: <path d="M4 6.5h16M4 12h16M4 17.5h10" />,
}
export type IconName = keyof typeof shapes

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      {shapes[name]}
    </svg>
  )
}

/** An icon on a soft circle of its own color. */
export function IconBadge({ name, color }: { name: IconName; color: string }) {
  return (
    <span
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
      style={{
        background: `color-mix(in srgb, ${color} 15%, white)`,
        // a little darker than the charts, so yellow still shows
        color: `color-mix(in srgb, ${color} 72%, black)`,
      }}
    >
      <Icon name={name} />
    </span>
  )
}
