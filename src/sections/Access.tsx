import { Button } from '../components/Button'
import { FadeUp, Reveal } from '../components/Reveal'

export function Access() {
  return (
    <section
      id="access"
      className="relative flex min-h-[92dvh] flex-col items-center justify-center px-6 py-32 text-center lg:px-10"
    >
      {/* The camera ends inside a lit portal here — scrim keeps the headline
          off the brightest part of it. */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(8,8,10,0.88),rgba(8,8,10,0.35)_70%,transparent)]"
        aria-hidden="true"
      />

      <Reveal
        as="h2"
        lines={['The last mile', 'is a frame.']}
        className="relative text-5xl leading-[0.98] font-medium tracking-[-0.04em] md:text-7xl lg:text-8xl"
      />

      <FadeUp delay={0.2} className="relative">
        <p className="mx-auto mt-8 max-w-[46ch] leading-relaxed text-balance text-muted md:text-lg">
          AXIOM is in private preview with studios shipping real-time work to browsers.
        </p>
      </FadeUp>

      <FadeUp delay={0.3} className="relative">
        <div className="mt-10">
          <Button href="mailto:preview@axiom.example">Request access</Button>
        </div>
      </FadeUp>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-void/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between lg:px-10">
        <span className="font-mono text-[11px] tracking-[0.28em] uppercase">Axiom</span>

        <nav className="flex flex-wrap gap-8" aria-label="Footer">
          {['Engine', 'Fabric', 'Modules', 'Status'].map((l) => (
            <a
              key={l}
              href="#top"
              className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase [transition:color_160ms_var(--ease-out)] hover:text-ink"
            >
              {l}
            </a>
          ))}
        </nav>

        <span className="font-mono text-[11px] tracking-[0.16em] text-muted">
          © 2026 — Fictional brand, built as a demo
        </span>
      </div>
    </footer>
  )
}
