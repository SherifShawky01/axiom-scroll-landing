import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { scroll } from '../lib/scroll'
import { FLIGHT } from './path'

const damp = THREE.MathUtils.damp
const dummy = new THREE.Object3D()

/**
 * Gates the camera flies through. Purpose: state indication — each ring is a
 * section boundary made physical, so the reader feels progress instead of
 * reading a progress bar.
 */
export function Gates() {
  const group = useRef<THREE.Group>(null!)

  const gates = useMemo(
    () =>
      [0.14, 0.26, 0.4, 0.52, 0.66, 0.78, 0.9].map((t, i) => {
        const pos = FLIGHT.getPointAt(t)
        const tangent = FLIGHT.getTangentAt(t)
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          tangent,
        )
        return { pos, quat, radius: 5.5 + (i % 3) * 1.8, i }
      }),
    [],
  )

  useFrame((state) => {
    const time = state.clock.elapsedTime
    group.current.children.forEach((child, i) => {
      child.rotation.z = time * (i % 2 === 0 ? 0.08 : -0.06)
    })
  })

  return (
    <group ref={group}>
      {gates.map((g) => (
        <mesh key={g.i} position={g.pos} quaternion={g.quat}>
          <torusGeometry args={[g.radius, 0.018, 8, 128]} />
          <meshBasicMaterial color="#ff4d17" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const SHARDS = 340

/**
 * The corridor walls. One InstancedMesh, no per-frame allocation — 340 draws
 * collapsed into one so the flight holds frame rate on integrated GPUs.
 * A sixth of them are lit in the accent colour, which is what makes speed
 * legible: dark shards read as texture, hot ones read as motion.
 */
const HOT_RATIO = 0.16

const makeSeed = () => {
  const base = FLIGHT.getPointAt(Math.random())
  return {
    base,
    angle: Math.random() * Math.PI * 2,
    // Biased close to the flight line, so shards actually enter frame.
    dist: 5.5 + Math.random() ** 1.6 * 15,
    y: (Math.random() - 0.5) * 13,
    scale: 0.2 + Math.random() * 1.25,
    spin: (Math.random() - 0.5) * 0.5,
    phase: Math.random() * Math.PI * 2,
  }
}

type Seed = ReturnType<typeof makeSeed>

function writeShards(
  mesh: THREE.InstancedMesh,
  seeds: Seed[],
  spread: number,
  time: number,
  reduce: boolean,
) {
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i]
    const dist = s.dist * spread
    dummy.position.set(
      s.base.x + Math.cos(s.angle) * dist,
      s.base.y + s.y,
      s.base.z + Math.sin(s.angle) * dist * 0.35,
    )
    const spin = reduce ? 0 : time * s.spin
    dummy.rotation.set(s.phase + spin * 0.4, s.phase * 1.7 + spin, spin * 0.2)
    dummy.scale.set(s.scale * 0.25, s.scale * 2.4, s.scale * 0.25)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}

export function Shards({ reduce }: { reduce: boolean }) {
  const cold = useRef<THREE.InstancedMesh>(null!)
  const hot = useRef<THREE.InstancedMesh>(null!)
  const spread = useRef(1)

  const { coldSeeds, hotSeeds } = useMemo(() => {
    const all = Array.from({ length: SHARDS }, makeSeed)
    const cut = Math.round(SHARDS * HOT_RATIO)
    return { hotSeeds: all.slice(0, cut), coldSeeds: all.slice(cut) }
  }, [])

  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 30)
    const time = state.clock.elapsedTime

    // The module section fans the corridor open — the copy says "composable",
    // the walls come apart to match.
    const target = 1 + (scroll.section.modules ?? 0) * 0.55
    spread.current = damp(spread.current, target, 2, d)

    writeShards(cold.current, coldSeeds, spread.current, time, reduce)
    writeShards(hot.current, hotSeeds, spread.current, time, reduce)
  })

  return (
    <>
      {/* frustumCulled off: an InstancedMesh is culled against its geometry's
          origin-centred bounding sphere, not against its instances, so the
          whole field vanishes the moment the camera passes the origin. */}
      <instancedMesh
        ref={cold}
        args={[undefined, undefined, coldSeeds.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#2f2f39"
          roughness={0.25}
          metalness={0.85}
          envMapIntensity={1.5}
        />
      </instancedMesh>

      {/* Emissive siblings — these are the ones that read as speed. */}
      <instancedMesh
        ref={hot}
        args={[undefined, undefined, hotSeeds.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ff4d17" toneMapped={false} />
      </instancedMesh>
    </>
  )
}

const DUST = 2600

/** Volumetric dust. Points, not meshes — 2600 sprites for one draw call. */
export function Dust({ reduce }: { reduce: boolean }) {
  const points = useRef<THREE.Points>(null!)

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(DUST * 3)
    for (let i = 0; i < DUST; i++) {
      const t = Math.random()
      const p = FLIGHT.getPointAt(t)
      pos[i * 3] = p.x + (Math.random() - 0.5) * 34
      pos[i * 3 + 1] = p.y + (Math.random() - 0.5) * 22
      pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 14
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  useFrame((state) => {
    if (reduce) return
    points.current.rotation.y = state.clock.elapsedTime * 0.008
  })

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        size={0.045}
        sizeAttenuation
        color="#8f9099"
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  )
}

/** Ground plane reflection stand-in — a wireframe floor that fades to void. */
export function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9, -55]}>
      <planeGeometry args={[220, 260, 60, 70]} />
      <meshBasicMaterial
        color="#1b1b22"
        wireframe
        transparent
        opacity={0.5}
        depthWrite={false}
      />
    </mesh>
  )
}
