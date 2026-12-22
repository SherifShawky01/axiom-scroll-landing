import { useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { Button } from './Button'

const LINKS = [
  { label: 'Engine', href: '#signal' },
  { label: 'Fabric', href: '#capabilities' },
  { label: 'Modules', href: '#modules' },
  { label: 'Docs', href: '#access' },
]

export function Nav() {
  const bar = useRef<HTMLElement>(null!)
  const [solid, setSolid] = useState(false)

  useLayoutEffect(() => {
    const st = ScrollTrigger.create({
      start: 'top -80',
      onUpdate: (self) => setSolid(self.scroll() > 80),
    })
    const ctx = gsap.context(() => {
      gsap.from(bar.current, {
        y: -24,
        opacity: 0,
        duration: 0.7,
        ease: 'expo.out',
        delay: 0.15,
      })
    }, bar)
    return () => {
      st.kill()
      ctx.revert()
    }
  }, [])

  return (
    <header
      ref={bar}
      className={`fixed inset-x-0 top-0 z-50 h-16 [transition:background-color_240ms_var(--ease-out),border-color_240ms_var(--ease-out)] ${
        solid
          ? 'border-b border-line bg-void/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between px-6 lg:px-10">
        <a href="#top" className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path d="M12 2 22 20H2Z" fill="none" stroke="#ff4d17" strokeWidth="1.6" />
            <path d="M12 9.5 16.5 18h-9Z" fill="#ff4d17" />
          </svg>
          <span className="font-mono text-[13px] tracking-[0.28em] uppercase">Axiom</span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase [transition:color_160ms_var(--ease-out)] hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Button href="#access">Request access</Button>
        </div>
      </div>
    </header>
  )
}
