import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const GOLD = '#D4A76A'
const DARK_BROWN = '#7F3222'
const INK_BLACK = '#0d0a08'

interface InkParticle {
  position: THREE.Vector3
  opacity: number
  scale: number
  velocity: THREE.Vector3
  life: number
  maxLife: number
}

// The brush geometry — handle (cylinder) + ferrule (small cylinder) + tip (cone)
const BrushMesh: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.6
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.2
  })

  return (
    <group ref={groupRef}>
      {/* Handle */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.0, 10]} />
        <meshStandardMaterial color={DARK_BROWN} roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Ferrule (metal band) */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.15, 10]} />
        <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Bristle body */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.07, 0.02, 0.7, 10]} />
        <meshStandardMaterial color={INK_BLACK} roughness={0.9} metalness={0.0} />
      </mesh>

      {/* Tip */}
      <mesh position={[0, -0.65, 0]}>
        <coneGeometry args={[0.02, 0.2, 8]} />
        <meshStandardMaterial color={INK_BLACK} roughness={0.9} metalness={0.0} />
      </mesh>
    </group>
  )
}

// Ink particle system
const InkParticles: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null)

  const particles = useMemo<InkParticle[]>(() => {
    return Array.from({ length: 40 }, (_, i) => {
      const angle = (i / 40) * Math.PI * 2
      const r = Math.random() * 1.5
      return {
        position: new THREE.Vector3(
          Math.cos(angle) * r * 0.8,
          -0.65 + (Math.random() - 0.5) * 2.5,
          Math.sin(angle) * r * 0.5
        ),
        opacity: Math.random() * 0.7 + 0.1,
        scale: Math.random() * 0.06 + 0.02,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.002,
          -(Math.random() * 0.003 + 0.001),
          (Math.random() - 0.5) * 0.002
        ),
        life: Math.random(),
        maxLife: Math.random() * 0.5 + 0.5,
      }
    })
  }, [])

  const meshRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    particles.forEach((p, i) => {
      const mesh = meshRefs.current[i]
      if (!mesh) return

      // Animate position
      p.life += 0.005
      if (p.life > p.maxLife) {
        p.life = 0
        p.position.set(
          (Math.random() - 0.5) * 0.3,
          -0.65 + (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.3
        )
      }

      p.position.addScaledVector(p.velocity, 1)
      const drift = Math.sin(t * 0.5 + i * 0.3) * 0.001
      p.position.x += drift

      mesh.position.copy(p.position)

      // Fade in/out based on life
      const lifeFraction = p.life / p.maxLife
      const opacity = p.opacity * (1 - Math.pow(lifeFraction, 2))
      ;(mesh.material as THREE.MeshBasicMaterial).opacity = opacity
    })
  })

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => { meshRefs.current[i] = el }}
          position={p.position.toArray() as [number, number, number]}
          scale={p.scale}
        >
          <sphereGeometry args={[1, 4, 4]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? GOLD : i % 3 === 1 ? DARK_BROWN : INK_BLACK}
            transparent
            opacity={p.opacity}
          />
        </mesh>
      ))}
    </group>
  )
}

// Outer orbiting ink droplets
const InkDroplets: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.25
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.15
  })

  const droplets = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2
      const r = 1.6 + Math.random() * 0.6
      return {
        x: Math.cos(angle) * r,
        y: (Math.random() - 0.5) * 2.5,
        z: Math.sin(angle) * r,
        scale: Math.random() * 0.05 + 0.015,
        color: i % 2 === 0 ? GOLD : DARK_BROWN,
        opacity: Math.random() * 0.5 + 0.2,
      }
    })
  }, [])

  return (
    <group ref={groupRef}>
      {droplets.map((d, i) => (
        <mesh key={i} position={[d.x, d.y, d.z]} scale={d.scale}>
          <sphereGeometry args={[1, 5, 5]} />
          <meshBasicMaterial color={d.color} transparent opacity={d.opacity} />
        </mesh>
      ))}
    </group>
  )
}

const Scene: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[3, 3, 3]} intensity={1.2} color={GOLD} />
      <pointLight position={[-3, -2, 2]} intensity={0.6} color={DARK_BROWN} />
      <pointLight position={[0, 0, 4]} intensity={0.4} color="#ffffff" />

      <BrushMesh />
      <InkParticles />
      <InkDroplets />
    </>
  )
}

const InkBrush3D: React.FC = React.memo(() => {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Canvas
        style={{ position: 'absolute', inset: 0 }}
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <Scene />
      </Canvas>
    </div>
  )
})

InkBrush3D.displayName = 'InkBrush3D'

export default InkBrush3D
