import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, registerSection } from '../lib/scroll'

const STATEMENT =
  'One frame. Sixteen milliseconds. Every viewer, anywhere, seeing the same world at the same instant.'

export function Signal() {
  const el = useRef<HTMLElement>(null!)

  useLayoutEffect(() => {
    const off = registerSection(el.current, 'signal')
    const reduce = prefersReducedMotion()

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set('.signal-word', { opacity: 1 })
        return
      }
      // Purpose: storytelling. The sentence resolves in reading order at the
      // reader's own pace, which is exactly what scrub is for. `linear` ease —
      // scroll position is the clock, so any curve here would fight the finger.
      gsap.to('.signal-word', {
        opacity: 1,
        ease: 'none',
        stagger: 0.5,
        scrollTrigger: {
          trigger: el.current,
          start: 'top top',
          end: '+=180%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
        },
      })
    }, el)

    return () => {
      off()
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={el}
      id="signal"
      className="relative flex min-h-[100dvh] items-center py-28"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-void via-void/70 to-transparent"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-[1400px] px-6 lg:px-10">
        <p className="max-w-[20ch] text-4xl leading-[1.08] font-medium tracking-[-0.03em] md:max-w-[24ch] md:text-6xl lg:text-7xl">
          {STATEMENT.split(' ').map((word, i) => (
            <span key={`${word}-${i}`} className="signal-word inline-block opacity-15">
              {word}&nbsp;
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
