# AXIOM: 3D scroll landing page

![AXIOM hero section](media/hero.jpg)

A single-flight landing page: one fixed WebGL canvas behind the DOM, and the
scrollbar acts as the throttle on a camera flying through a 130-unit corridor.
Every section of copy sits at a known point in that corridor.

The brand is fictional; this is a demo.

| Signal | Capabilities | Modules |
|---|---|---|
| ![](media/signal.jpg) | ![](media/capabilities.jpg) | ![](media/modules.jpg) |

## Run

```bash
npm install
npm run dev
```

Build: `npm run build`. The bundle splits into ~115 kB gzip for the
page and ~280 kB gzip for the deferred three.js scene, so the headline and CTA
paint before WebGL loads.

## Stack

React 19 · React Three Fiber + drei + postprocessing · GSAP ScrollTrigger ·
Lenis · Tailwind v4 · Geist / Geist Mono.

## How the scroll works

`src/lib/scroll.ts` owns everything. Lenis runs off GSAP's ticker (one rAF for
scroll, ScrollTrigger and R3F — no double-loop jitter) and writes into a plain
mutable object:

```ts
scroll.progress          // 0..1 document
scroll.velocity          // signed, drives the FOV push
scroll.section[key]      // per-section 0..1, published by registerSection()
scroll.pointer           // -1..1, parallax
```

Nothing here is React state. Scroll is a continuous value; `setState` per frame
re-renders the tree and collapses on mobile. `useFrame` reads the object
directly.

`src/three/path.ts` holds the camera curve. Editing those eight points
re-choreographs the whole page.

## Motion inventory

Each animation has a stated purpose; the ones that could not justify one were
not built.

| Where | Purpose | Ingredients |
| --- | --- | --- |
| Camera flight | Spatial consistency | Damped scroll progress along a CatmullRom curve, `damp` λ 3.4 |
| Hero shell bloom | Explanation — geometry says what the copy says | Section progress, damped λ 2.6 |
| Headline reveal | Hierarchy | Line masks, `expo.out`, 1.05s, 70ms stagger |
| Signal statement | Storytelling — resolves in reading order | Pinned + `scrub: 0.6`, `ease: none` |
| Capability stack | State indication | Sticky stack pinned `top top`, outgoing card driven by next card's trigger |
| Module pan | Spatial consistency — one shelf stays one shelf | Pinned wrapper, `scrub: 1`, `invalidateOnRefresh` |
| Marquee | Constant motion | CSS animation, `linear`, one per page |
| Buttons | Feedback | 120–160ms, transform + colour only |

Reduced motion is wired at three levels: Lenis drops to native scroll, GSAP
pins and scrubs are skipped, and the scene damps instantly with lower DPR.
Content stays reachable — the page just stops moving.

## Verification scripts

```bash
node scripts/shots.mjs ./shots
```

Screenshots the running dev server at twelve scroll positions. `scripts/audit.mjs`
does the same at mobile width and with `prefers-reduced-motion: reduce`, and
reports console errors plus horizontal overflow. Both need the dev server on port
5199: `npm run dev -- --port 5199`.

## Gotchas worth keeping

- **Body background must stay transparent.** An in-flow background on `body`
  paints over a negatively-stacked canvas. The canvas sits at `z-0`, content at
  `z-10`.
- **`frustumCulled={false}` on the shard InstancedMeshes.** An InstancedMesh is
  culled against its geometry's origin-centred bounding sphere, not against its
  instances, so the whole corridor disappears once the camera passes the origin.
- **The horizontal pan is gated behind `(min-width: 768px)`** via
  `gsap.matchMedia`. Below that the track stacks and there is nothing to pan —
  pinning a zero-length scroll traps the reader.
