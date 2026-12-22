import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { scroll } from '../lib/scroll'
import { lookAt, pointAt } from './path'

const damp = THREE.MathUtils.damp

/**
 * Scroll-scrubbed camera flight.
 *
 * Purpose: spatial consistency — the page is one continuous corridor and the
 * scrollbar is the throttle, so content never teleports between sections.
 *
 * Scroll progress is damped rather than applied raw: raw progress inherits
 * every wheel tick, damping gives the camera mass.
 */
export function Rig({ reduce }: { reduce: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const key = useRef<THREE.PointLight>(null!)
  const rim = useRef<THREE.PointLight>(null!)
  const t = useRef(0)
  const target = useRef(new THREE.Vector3(0, 0, 0))
  const pos = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3())
  const parallax = useRef(new THREE.Vector2())

  useFrame((_, dt) => {
    const d = Math.min(dt, 1 / 30)

    t.current = damp(t.current, scroll.progress, reduce ? 40 : 3.4, d)
    pointAt(t.current, pos.current)
    lookAt(t.current, look.current)

    // Pointer parallax: decorative, so it gets a spring-ish damp and is
    // scaled down hard. It offsets the camera, never the content it frames.
    const px = reduce ? 0 : scroll.pointer.x
    const py = reduce ? 0 : scroll.pointer.y
    parallax.current.x = damp(parallax.current.x, px, 2.2, d)
    parallax.current.y = damp(parallax.current.y, py, 2.2, d)

    camera.position.set(
      pos.current.x + parallax.current.x * 0.9,
      pos.current.y - parallax.current.y * 0.55,
      pos.current.z,
    )

    target.current.set(
      look.current.x + parallax.current.x * 0.4,
      look.current.y - parallax.current.y * 0.25,
      look.current.z,
    )
    camera.lookAt(target.current)

    // Travelling lights. The corridor is 130 units long; without lights that
    // move with the camera, everything past the hero renders as silhouette.
    key.current.position.set(
      camera.position.x + 4,
      camera.position.y + 5,
      camera.position.z - 4,
    )
    rim.current.position.set(
      camera.position.x - 6,
      camera.position.y - 2,
      camera.position.z - 10,
    )

    // Speed reads as a slight FOV push — the same trick a dolly zoom uses.
    const speed = Math.min(Math.abs(scroll.velocity) * 0.06, 1)
    const fov = 52 + (reduce ? 0 : speed * 6)
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = damp(camera.fov, fov, 6, d)
      camera.updateProjectionMatrix()
    }
  })

  return (
    <>
      <pointLight ref={key} intensity={260} distance={46} decay={2} color="#cfd6e4" />
      <pointLight ref={rim} intensity={340} distance={52} decay={2} color="#ff4d17" />
    </>
  )
}
