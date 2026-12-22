import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, registerSection, ScrollTrigger } from '../lib/scroll'

const CARDS = [
  {
    n: '01',
    title: 'Distributed fabric',
    body: 'Scenes are sharded across GPUs by region rather than by machine. Adding capacity adds frames, not coordination overhead.',
    meta: 'Fabric',
  },
  {
    n: '02',
    title: 'Frame scheduler',
    body: 'Every draw call is budgeted before it runs. A slow client throttles its own detail instead of setting the ceiling for everyone else.',
    meta: 'Scheduler',
  },
  {
    n: '03',
    title: 'Edge decode',
    body: 'Frames leave the fabric as a stream any browser already knows how to play. No plugin, no download, no cold start.',
    meta: 'Edge',
  },
]

export function Capabilities() {
  const el = useRef<HTMLElement>(null!)

  useLayoutEffect(() => {
    const off = registerSection(el.current, 'capabilities')
    const reduce = prefersReducedMotion()

    const ctx = gsap.context(() => {
      if (reduce) return
      const cards = gsap.utils.toArray<HTMLElement>('.stack-card')

      cards.forEach((card, i) => {
        if (i === cards.length - 1) return

        // Pin at the viewport top — `top center` is the classic bug that makes
        // the stack fire halfway through the scroll.
        ScrollTrigger.create({
          trigger: card,
          start: 'top top',
          endTrigger: cards[cards.length - 1],
          end: 'top top',
          pin: true,
          pinSpacing: false,
        })

        // The outgoing card recedes, driven by the NEXT card's arrival.
        gsap.to(card, {
          scale: 0.93,
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: {
            trigger: cards[i + 1],
            start: 'top bottom',
            end: 'top top',
            scrub: true,
          },
        })
      })
    }, el)

    return () => {
      off()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={el} id="capabilities" className="relative">
      {CARDS.map((card) => (
        <div
          key={card.n}
          className="stack-card sticky top-0 flex min-h-[100dvh] items-center px-6 lg:px-10"
        >
          <div className="mx-auto w-full max-w-[1400px]">
            <article className="grid grid-cols-1 gap-8 border border-line bg-surface/70 p-8 backdrop-blur-xl md:grid-cols-12 md:gap-12 md:p-14">
              <div className="md:col-span-4">
                <span className="font-mono text-[10.5px] tracking-[0.22em] text-molten">
                  {card.n}
                </span>
                <div className="rule mt-6 w-full" />
                <span className="mt-6 block font-mono text-[10.5px] tracking-[0.22em] text-muted uppercase">
                  {card.meta}
                </span>
              </div>

              <div className="md:col-span-8">
                <h3 className="text-3xl leading-[1.02] font-medium tracking-[-0.03em] md:text-5xl">
                  {card.title}
                </h3>
                <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-muted md:text-lg">
                  {card.body}
                </p>
              </div>
            </article>
          </div>
        </div>
      ))}
    </section>
  )
}
