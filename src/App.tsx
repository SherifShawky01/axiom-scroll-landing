import { lazy, Suspense, useLayoutEffect } from 'react'
import { Nav } from './components/Nav'
import { initScroll, ScrollTrigger } from './lib/scroll'
import { Access, Footer } from './sections/Access'
import { Capabilities } from './sections/Capabilities'
import { Hero } from './sections/Hero'
import { Marquee } from './sections/Marquee'
import { Modules } from './sections/Modules'
import { Signal } from './sections/Signal'
import { ScrollBar } from './components/ScrollBar'

// three + postprocessing is the bulk of the bundle. Splitting it out lets the
// headline and CTA paint on the first pass instead of waiting on WebGL.
const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })))

export default function App() {
  useLayoutEffect(() => {
    const dispose = initScroll()
    // Pins and horizontal distances are measured from layout, so they have to
    // be recomputed once fonts have settled and again on resize.
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return dispose
  }, [])

  return (
    <>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <Nav />
      <ScrollBar />

      <main className="relative z-10">
        <Hero />
        <Signal />
        <Capabilities />
        <Marquee />
        <Modules />
        <Access />
      </main>

      <Footer />
    </>
  )
}
