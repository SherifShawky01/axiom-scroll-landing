import { MeshTransmissionMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scroll } from '../lib/scroll'

const COUNT = 96
const dummy = new THREE.Object3D()
const damp = THREE.MathUtils.damp

/**
 * Hero object: a refractive core inside a shell of shards.
 *
 * Purpose: explanation. The shell is packed tight while the hero copy is on
 * screen, then blooms apart as the reader scrolls into the "distributed
 * fabric" section — the geometry says what the paragraph says.
 */
export function Core({ reduce }: { reduce: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const shell = useRef<THREE.InstancedMesh>(null!)
  const bloom = useRef(0)

  // Fibonacci sphere — even distribution, no clustering at the poles.
  const seeds = useMemo(() => {
    const golden = Math.PI * (3 - Math.sqrt(5))
    return Array.from({ length: COUNT }, (_, i) => {
      const y = 1 - (i / (COUNT - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = golden * i
      return {
        dir: new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r),
        spin: (Math.random() - 0.5) * 1.4,
        scale: 0.08 + Math.random() * 0.16,
        phase: Math.random() * Math.PI * 2,
      }
    })
  }, [])

  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 30)
    const p = scroll.section.hero ?? 0
    const time = state.clock.elapsedTime

    bloom.current = damp(bloom.current, p, 2.6, d)

    group.current.rotation.y += d * (reduce ? 0.05 : 0.12)
    group.current.rotation.x = Math.sin(time * 0.18) * 0.12

    const radius = 2.1 + bloom.current * 5.2
    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i]
      const wobble = reduce ? 0 : Math.sin(time * 0.6 + s.phase) * 0.18
      dummy.position.copy(s.dir).multiplyScalar(radius + wobble)
      dummy.rotation.set(
        s.phase + time * s.spin * 0.25,
        s.phase * 2 + time * s.spin * 0.18,
        0,
      )
      const fade = 1 - bloom.current * 0.45
      dummy.scale.setScalar(s.scale * fade)
      dummy.updateMatrix()
      shell.current.setMatrixAt(i, dummy.matrix)
    }
    shell.current.instanceMatrix.needsUpdate = true
  })

  return (
    // Offset to the right of the flight line: the hero copy owns the left
    // column, so the object is composed into the space that is left over.
    <group ref={group} position={[3.2, 0.5, -0.4]}>
      <mesh>
        <icosahedronGeometry args={[1.55, 6]} />
        <MeshTransmissionMaterial
          samples={reduce ? 2 : 4}
          resolution={256}
          transmission={1}
          roughness={0.08}
          thickness={1.6}
          ior={1.42}
          chromaticAberration={0.35}
          anisotropy={0.25}
          distortion={0.35}
          distortionScale={0.4}
          temporalDistortion={reduce ? 0 : 0.12}
          color="#dfe4ea"
          background={new THREE.Color('#08080a')}
        />
      </mesh>

      <instancedMesh ref={shell} args={[undefined, undefined, COUNT]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#ff4d17"
          emissive="#ff4d17"
          emissiveIntensity={1.6}
          roughness={0.35}
          metalness={0.1}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  )
}
