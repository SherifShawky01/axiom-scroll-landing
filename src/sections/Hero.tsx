import { useLayoutEffect, useRef } from 'react'
import { Button } from '../components/Button'
import { Mark, MARKS } from '../components/Marks'
import { FadeUp, Reveal } from '../components/Reveal'
import { registerSection } from '../lib/scroll'

export function Hero() {
  const el = useRef<HTMLElement>(null!)

  // Drives the hero object's shell bloom. Measured from the very top of the
  // page so the shell is closed on load and opens as the reader leaves.
  useLayoutEffect(
    () => registerSection(el.current, 'hero', { start: 'top top', end: 'bottom top' }),
    [],
  )

  return (
    <>
      <section
        ref={el}
        id="top"
        className="relative flex min-h-[100dvh] items-end pt-24 pb-16"
      >
        {/* Readability scrim. The hero copy sits over a moving WebGL scene, so
            contrast has to be created rather than assumed. */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-void from-15% via-void/55 via-45% to-transparent to-72%"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-void/90 to-transparent"
          aria-hidden="true"
        />
        {/* Narrow viewports have no empty column to compose into, so the copy
            gets a full-width scrim instead of a side one. */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-void via-void/80 to-void/25 md:hidden"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <FadeUp>
              <p className="eyebrow mb-6">Real-time render fabric</p>
            </FadeUp>

            <Reveal
              as="h1"
              delay={0.1}
              lines={['Worlds that', 'render themselves.']}
              className="text-5xl leading-[0.95] font-medium tracking-[-0.035em] text-balance md:text-7xl lg:text-[5.5rem]"
            />

            <FadeUp delay={0.45}>
              <p className="mt-8 max-w-[52ch] text-base leading-relaxed text-muted md:text-lg">
                AXIOM distributes your scene across a global GPU fabric so every frame
                lands in under sixteen milliseconds.
              </p>
            </FadeUp>

            <FadeUp delay={0.55}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Button href="#access">Request access</Button>
                <Button href="#signal" variant="ghost">
                  Watch the render
                </Button>
              </div>
            </FadeUp>
          </div>

          <div className="hidden items-end justify-end lg:col-span-5 lg:flex">
            <div className="flex flex-col items-end gap-3 text-right">
              <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted uppercase">
                Scroll
              </span>
              <span className="h-16 w-px bg-linear-to-b from-molten to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip lives under the hero, never inside it. */}
      <section className="relative border-y border-line bg-void/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-14 gap-y-8 px-6 py-10 lg:px-10">
          <span className="font-mono text-[10.5px] tracking-[0.22em] text-muted uppercase">
            Rendering for
          </span>
          <div className="flex flex-1 flex-wrap items-center justify-between gap-x-12 gap-y-8 text-muted">
            {MARKS.map((m) => (
              <span
                key={m.name}
                className="[transition:color_200ms_var(--ease-out)] hover:text-ink"
              >
                <Mark name={m.name} node={m.node} />
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
