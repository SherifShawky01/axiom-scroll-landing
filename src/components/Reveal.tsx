import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/scroll'

/**
 * Line-mask reveal for display type.
 *
 * Purpose: hierarchy — the headline is the first thing that should land, so
 * it arrives with a slight lead over the copy beneath it.
 * Curve: expo.out (GSAP's equivalent of cubic-bezier(0.23, 1, 0.32, 1)).
 * Stagger: 70ms, inside the 30–80ms band. Reduced motion gets opacity only.
 */
export function Reveal({
  lines,
  as: Tag = 'h2',
  className = '',
  delay = 0,
}: {
  lines: string[]
  as?: 'h1' | 'h2' | 'p' | 'div'
  className?: string
  delay?: number
}) {
  const root = useRef<HTMLElement>(null!)

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const targets = root.current.querySelectorAll('.line-mask > span')
      gsap.from(targets, {
        yPercent: reduce ? 0 : 118,
        opacity: reduce ? 0 : 1,
        duration: reduce ? 0.4 : 1.05,
        ease: 'expo.out',
        stagger: 0.07,
        delay,
        scrollTrigger: {
          trigger: root.current,
          start: 'top 88%',
          once: true,
        },
      })
    }, root)
    return () => ctx.revert()
  }, [delay])

  return (
    <Tag ref={root as never} className={className}>
      {lines.map((line) => (
        <span className="line-mask" key={line}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  )
}

/** Fade-and-rise for supporting content. Same curve, shorter travel. */
export function FadeUp({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const el = useRef<HTMLDivElement>(null!)

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.from(el.current, {
        y: reduce ? 0 : 26,
        opacity: 0,
        duration: 0.8,
        ease: 'expo.out',
        delay,
        scrollTrigger: { trigger: el.current, start: 'top 92%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [delay])

  return (
    <div ref={el} className={className}>
      {children}
    </div>
  )
}
