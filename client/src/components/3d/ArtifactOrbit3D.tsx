import React, { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const GOLD = '#D4A76A'

interface OrbitingArtifactProps {
  orbitRadius: number
  orbitSpeed: number
  orbitOffset: number    // phase offset in radians
  orbitTilt: number      // tilt of the orbit plane
  geometry: 'torus' | 'box' | 'icosahedron' | 'octahedron' | 'tetrahedron' | 'torusKnot'
  scale: number
}

const OrbitingArtifact: React.FC<OrbitingArtifactProps> = ({
  orbitRadius,
  orbitSpeed,
  orbitOffset,
  orbitTilt,
  geometry,
  scale,
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime * orbitSpeed + orbitOffset

    // Orbit position in local plane, then tilt
    const x = Math.cos(t) * orbitRadius
    const z = Math.sin(t) * orbitRadius
    const y = Math.sin(t + orbitOffset) * orbitRadius * Math.sin(orbitTilt)

    meshRef.current.position.set(x, y, z)

    // Self-rotation
    meshRef.current.rotation.x += 0.008
    meshRef.current.rotation.y += 0.012
  })

  const material = (
    <meshStandardMaterial
      color={GOLD}
      wireframe
      transparent
      opacity={0.7}
      emissive={GOLD}
      emissiveIntensity={0.15}
    />
  )

  const getGeometry = () => {
    switch (geometry) {
      case 'torus':
        return <torusGeometry args={[0.4, 0.15, 8, 20]} />
      case 'box':
        return <boxGeometry args={[0.65, 0.65, 0.65]} />
      case 'icosahedron':
        return <icosahedronGeometry args={[0.45, 0]} />
      case 'octahedron':
        return <octahedronGeometry args={[0.45, 0]} />
      case 'tetrahedron':
        return <tetrahedronGeometry args={[0.5, 0]} />
      case 'torusKnot':
        return <torusKnotGeometry args={[0.28, 0.09, 40, 6]} />
      default:
        return <icosahedronGeometry args={[0.45, 0]} />
    }
  }

  return (
    <mesh ref={meshRef} scale={scale}>
      {getGeometry()}
      {material}
    </mesh>
  )
}

// Central glowing orb
const CentralOrb: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!meshRef.current) return
    const pulse = Math.sin(state.clock.elapsedTime * 1.5) * 0.04 + 0.96
    meshRef.current.scale.setScalar(pulse)
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.18, 12, 12]} />
      <meshStandardMaterial
        color={GOLD}
        emissive={GOLD}
        emissiveIntensity={0.8}
        transparent
        opacity={0.6}
      />
    </mesh>
  )
}

// Mouse parallax wrapper for the whole scene
const ParallaxScene: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const groupRef = useRef<THREE.Group>(null)
  const { mouse } = useThree()

  useFrame((_state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y += (mouse.x * 0.25 - groupRef.current.rotation.y) * 0.04
    groupRef.current.rotation.x += (-mouse.y * 0.15 - groupRef.current.rotation.x) * 0.04
  })

  return <group ref={groupRef}>{children}</group>
}

const artifactConfig: OrbitingArtifactProps[] = [
  { orbitRadius: 2.0, orbitSpeed: 0.35, orbitOffset: 0, orbitTilt: 0.3, geometry: 'torus', scale: 1.0 },
  { orbitRadius: 2.4, orbitSpeed: 0.22, orbitOffset: Math.PI / 3, orbitTilt: 0.8, geometry: 'box', scale: 0.9 },
  { orbitRadius: 1.8, orbitSpeed: 0.45, orbitOffset: (2 * Math.PI) / 3, orbitTilt: 0.5, geometry: 'icosahedron', scale: 0.95 },
  { orbitRadius: 2.7, orbitSpeed: 0.28, orbitOffset: Math.PI, orbitTilt: 1.1, geometry: 'octahedron', scale: 0.85 },
  { orbitRadius: 2.1, orbitSpeed: 0.38, orbitOffset: (4 * Math.PI) / 3, orbitTilt: 0.2, geometry: 'tetrahedron', scale: 1.05 },
  { orbitRadius: 2.5, orbitSpeed: 0.18, orbitOffset: (5 * Math.PI) / 3, orbitTilt: 0.9, geometry: 'torusKnot', scale: 0.8 },
]

const Scene: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={1.5} color={GOLD} distance={6} decay={2} />
      <pointLight position={[4, 3, 2]} intensity={0.6} color={GOLD} />
      <pointLight position={[-4, -3, -2]} intensity={0.4} color="#ffffff" />

      <ParallaxScene>
        <CentralOrb />
        {artifactConfig.map((config, i) => (
          <OrbitingArtifact key={i} {...config} />
        ))}
      </ParallaxScene>
    </>
  )
}

const ArtifactOrbit3D: React.FC = React.memo(() => {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Canvas
        style={{ position: 'absolute', inset: 0 }}
        camera={{ position: [0, 1.5, 7], fov: 52 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <Scene />
      </Canvas>
    </div>
  )
})

ArtifactOrbit3D.displayName = 'ArtifactOrbit3D'

export default ArtifactOrbit3D
