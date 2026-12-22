import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion, registerSection } from '../lib/scroll'

const MODULES = [
  {
    title: 'Volumetric',
    body: 'Fog, smoke and light shafts raymarched against real scene depth.',
  },
  {
    title: 'Physics mesh',
    body: 'Collision solved on the fabric and replayed identically on every client.',
  },
  {
    title: 'Lightfield capture',
    body: 'Turn a camera rig into a scene you can walk through, not just watch.',
  },
  {
    title: 'Streamed assets',
    body: 'Geometry paged in at the detail the current shot actually needs.',
  },
]

export function Modules() {
  const wrap = useRef<HTMLElement>(null!)
  const track = useRef<HTMLDivElement>(null!)

  useLayoutEffect(() => {
    const off = registerSection(wrap.current, 'modules')
    const reduce = prefersReducedMotion()

    // Below md the track stacks vertically, so there is nothing to pan and
    // pinning would trap the reader in a zero-length scroll.
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      if (reduce) return

      // Purpose: spatial consistency. The module library is one shelf; panning
      // it sideways keeps that one-shelf model intact instead of chopping it
      // into stacked cards the reader has to reassemble.
      const distance = () => track.current.scrollWidth - window.innerWidth

      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })
    })

    return () => {
      off()
      mm.revert()
    }
  }, [])

  return (
    <section ref={wrap} id="modules" className="relative overflow-hidden">
      <div
        ref={track}
        className="flex min-h-[100dvh] w-max items-center gap-6 px-6 max-md:w-full max-md:flex-col max-md:items-stretch max-md:gap-10 max-md:py-24 lg:px-10"
      >
        <div className="relative w-[78vw] max-w-[520px] shrink-0 max-md:w-full max-md:max-w-none">
          <div
            className="pointer-events-none absolute -inset-x-[100vw] -inset-y-40 bg-linear-to-r from-void via-void/80 to-transparent"
            aria-hidden="true"
          />
          <p className="eyebrow relative mb-6">Module library</p>
          <h2 className="relative text-4xl leading-[1.02] font-medium tracking-[-0.035em] md:text-6xl">
            Composable
            <br />
            by default.
          </h2>
          <p className="relative mt-6 max-w-[42ch] leading-relaxed text-muted">
            Every module is a scheduler primitive. Drop one in and the fabric
            re-budgets around it.
          </p>
        </div>

        {MODULES.map((m, i) => (
          <article
            key={m.title}
            className={`flex h-[62vh] w-[74vw] max-w-[440px] shrink-0 flex-col justify-between border border-line p-8 backdrop-blur-xl max-md:h-auto max-md:w-full max-md:max-w-none md:p-10 ${
              i === 1 ? 'bg-molten/8 border-molten/35' : 'bg-surface/70'
            }`}
          >
            <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted">
              {String(i + 1).padStart(2, '0')} / {String(MODULES.length).padStart(2, '0')}
            </span>

            <div>
              <h3 className="text-2xl leading-tight font-medium tracking-[-0.02em] md:text-3xl">
                {m.title}
              </h3>
              <p className="mt-4 max-w-[34ch] leading-relaxed text-muted">{m.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
