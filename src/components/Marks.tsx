/**
 * Monogram marks for the trust strip. These are invented brands, so they get
 * invented marks — plain text wordmarks in a row read as placeholder.
 * Logos only: no category labels underneath.
 */
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4 } as const

export const MARKS: { name: string; node: React.ReactNode }[] = [
  {
    name: 'Halcyon Studios',
    node: (
      <>
        <circle cx="12" cy="12" r="9" {...stroke} />
        <path d="M8 8v8M16 8v8M8 12h8" {...stroke} />
      </>
    ),
  },
  {
    name: 'Northbound',
    node: (
      <>
        <path d="M4 20V4l16 16V4" {...stroke} />
      </>
    ),
  },
  {
    name: 'Vector Field',
    node: (
      <>
        <path d="M3 17 12 5l9 12" {...stroke} />
        <path d="M7 17h10" {...stroke} />
      </>
    ),
  },
  {
    name: 'Parallax Works',
    node: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" {...stroke} />
        <path d="M3.5 14.5 14.5 3.5M9.5 20.5 20.5 9.5" {...stroke} />
      </>
    ),
  },
  {
    name: 'Meridian Labs',
    node: (
      <>
        <circle cx="12" cy="12" r="8.5" {...stroke} />
        <path d="M12 3.5v17M4 9h16M4 15h16" {...stroke} />
      </>
    ),
  },
  {
    name: 'Cadence',
    node: (
      <>
        <path d="M19 6a8 8 0 1 0 0 12" {...stroke} />
        <path d="M12 9v6" {...stroke} />
      </>
    ),
  },
]

export function Mark({ node, name }: { name: string; node: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" role="img" aria-label={name}>
      {node}
    </svg>
  )
}
