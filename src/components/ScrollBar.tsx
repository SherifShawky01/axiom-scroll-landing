import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'

/**
 * Progress rail. Purpose: state indication — the page is a single flight, and
 * this is the only readout of how far along it the reader is. Driven by
 * quickTo (a GSAP tween pool), not React state: scroll fires every frame.
 */
export function ScrollBar() {
  const fill = useRef<HTMLDivElement>(null!)

  useLayoutEffect(() => {
    const setY = gsap.quickTo(fill.current, 'scaleY', {
      duration: 0.35,
      ease: 'power3.out',
    })
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setY(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className="fixed top-1/2 right-6 z-40 hidden h-40 w-px -translate-y-1/2 bg-line lg:block"
      aria-hidden="true"
    >
      <div ref={fill} className="h-full w-px origin-top scale-y-0 bg-molten" />
    </div>
  )
}
