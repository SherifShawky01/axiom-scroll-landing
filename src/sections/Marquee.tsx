const WORDS = [
  'Volumetric',
  'Raytraced',
  'Streamed',
  'Deterministic',
  'Sub-frame',
  'Distributed',
]

/**
 * The one marquee on this page. Constant motion, so `linear` — any easing
 * would make the loop breathe and expose the seam.
 */
export function Marquee() {
  const strip = [...WORDS, ...WORDS]

  return (
    <section className="relative overflow-hidden border-y border-line bg-void/70 py-8 backdrop-blur-sm">
      <div className="marquee-track flex w-max items-center gap-14 will-change-transform">
        {strip.map((word, i) => (
          <span key={`${word}-${i}`} className="flex items-center gap-14">
            <span className="font-mono text-[11px] tracking-[0.28em] text-muted uppercase">
              {word}
            </span>
            <span className="h-1 w-1 shrink-0 bg-molten" aria-hidden="true" />
          </span>
        ))}
      </div>

      <style>{`
        .marquee-track { animation: axiom-marquee 34s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track { animation: none; }
        }
        @keyframes axiom-marquee {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>
    </section>
  )
}
