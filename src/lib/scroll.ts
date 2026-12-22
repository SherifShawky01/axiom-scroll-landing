import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Mutable scroll store, read inside useFrame.
 * Deliberately NOT React state — scroll is a continuous value and
 * setState on every frame collapses the tree on mobile.
 */
export const scroll = {
  /** 0..1 across the whole document */
  progress: 0,
  /** px/frame, signed. Used for velocity-reactive scene effects. */
  velocity: 0,
  /** 0..1 progress of individual named sections, filled by registerSection */
  section: {} as Record<string, number>,
  /** normalised pointer, -1..1 */
  pointer: { x: 0, y: 0 },
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

export function initScroll() {
  const reduce = prefersReducedMotion()

  lenis = new Lenis({
    // Reduced motion gets native scroll: no smoothing, no lag.
    lerp: reduce ? 1 : 0.1,
    duration: reduce ? 0 : 1.1,
    smoothWheel: !reduce,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
  })

  lenis.on('scroll', (e: { progress: number; velocity: number }) => {
    scroll.progress = e.progress
    scroll.velocity = e.velocity
    ScrollTrigger.update()
  })

  // Drive Lenis from GSAP's ticker so scroll, ScrollTrigger and R3F
  // all advance on the same frame — no double-rAF jitter.
  const raf = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)

  const onPointer = (e: PointerEvent) => {
    scroll.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    scroll.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  return () => {
    gsap.ticker.remove(raf)
    window.removeEventListener('pointermove', onPointer)
    lenis?.destroy()
    lenis = null
  }
}

/**
 * Publish a section's own 0..1 scroll progress into the store.
 * Defaults span the section's whole time on screen; sections that drive an
 * object from their first pixel (the hero) pass `start: 'top top'` instead.
 */
export function registerSection(
  el: HTMLElement,
  key: string,
  { start = 'top bottom', end = 'bottom top' } = {},
) {
  scroll.section[key] = 0
  const st = ScrollTrigger.create({
    trigger: el,
    start,
    end,
    onUpdate: (self) => {
      scroll.section[key] = self.progress
    },
  })
  return () => st.kill()
}

export function scrollTo(target: string) {
  lenis?.scrollTo(target, { offset: 0, duration: 1.4 })
}

export { gsap, ScrollTrigger }
