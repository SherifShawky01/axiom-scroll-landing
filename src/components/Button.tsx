import type { ReactNode } from 'react'

/**
 * Press feedback: 120ms, transform + background only, never `all`.
 * Hover motion is gated behind a fine pointer so taps don't fire it.
 */
const base =
  'inline-flex items-center justify-center whitespace-nowrap px-4 md:px-6 h-11 md:h-12 ' +
  'font-mono text-[11px] md:text-[12px] uppercase tracking-[0.14em] md:tracking-[0.16em] ' +
  '[transition:background-color_160ms_var(--ease-out),color_160ms_var(--ease-out),transform_120ms_var(--ease-out),border-color_160ms_var(--ease-out)] ' +
  'active:translate-y-px'

export function Button({
  children,
  href = '#access',
  variant = 'primary',
}: {
  children: ReactNode
  href?: string
  variant?: 'primary' | 'ghost'
}) {
  const skin =
    variant === 'primary'
      ? 'bg-molten text-void hover:bg-ink'
      : 'border border-line text-ink bg-void/60 backdrop-blur-sm hover:border-molten hover:text-molten'

  return (
    <a href={href} className={`${base} ${skin}`}>
      {children}
    </a>
  )
}
