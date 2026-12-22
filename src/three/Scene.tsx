import { Environment, Lightformer, Preload } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing'
import { Suspense, useMemo } from 'react'
import * as THREE from 'three'
import { prefersReducedMotion } from '../lib/scroll'
import { Core } from './Core'
import { Dust, Floor, Gates, Shards } from './Field'
import { Rig } from './Rig'

/** End-of-flight object — the thing the whole page is travelling toward. */
function Terminus() {
  return (
    <group position={[0, 0, -124]}>
      <mesh>
        <torusGeometry args={[9, 0.06, 8, 160]} />
        <meshBasicMaterial color="#ff4d17" toneMapped={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[8.6, 96]} />
        <meshBasicMaterial color="#ff4d17" transparent opacity={0.06} />
      </mesh>
    </group>
  )
}

export function Scene() {
  const reduce = useMemo(prefersReducedMotion, [])
  const aberration = useMemo(() => new THREE.Vector2(0.0006, 0.0009), [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 52, near: 0.1, far: 400 }}
        dpr={[1, reduce ? 1.25 : 1.75]}
        performance={{ min: 0.5 }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
      >
        <color attach="background" args={['#08080a']} />
        <fog attach="fog" args={['#08080a', 22, 96]} />

        <Suspense fallback={null}>
          <Rig reduce={reduce} />

          <ambientLight intensity={0.25} />
          <directionalLight position={[6, 8, 4]} intensity={1.1} />
          <pointLight position={[0, 0, 4]} intensity={22} color="#ff4d17" distance={26} />

          {/* Procedural studio environment — no HDRI fetch, works offline. */}
          <Environment resolution={256}>
            <Lightformer
              intensity={2.4}
              position={[0, 6, -8]}
              scale={[12, 3, 1]}
              color="#ffffff"
            />
            <Lightformer
              intensity={3.2}
              position={[-8, 0, -4]}
              rotation-y={Math.PI / 2}
              scale={[14, 6, 1]}
              color="#ff4d17"
            />
            <Lightformer
              intensity={1.6}
              position={[8, -2, 2]}
              rotation-y={-Math.PI / 2}
              scale={[12, 5, 1]}
              color="#6a7ea8"
            />
          </Environment>

          <Core reduce={reduce} />
          <Gates />
          <Shards reduce={reduce} />
          <Dust reduce={reduce} />
          <Floor />
          <Terminus />

          <EffectComposer enableNormalPass={false} multisampling={0}>
            <Bloom
              intensity={reduce ? 0.5 : 1.1}
              luminanceThreshold={0.35}
              luminanceSmoothing={0.5}
              mipmapBlur
            />
            <ChromaticAberration offset={aberration} />
            <Noise opacity={0.035} />
            <Vignette offset={0.24} darkness={0.85} />
          </EffectComposer>

          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}
