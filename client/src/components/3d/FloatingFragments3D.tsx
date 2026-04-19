import React, { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

// Fragment plane colors — earthy browns, golds, warm tones
const FRAGMENT_COLORS: string[] = [
  '#8B5E3C',
  '#C4973A',
  '#6B4226',
  '#D4A76A',
  '#A0522D',
  '#B8860B',
  '#7A4F2E',
]

interface FragmentProps {
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  color: string
  floatSpeed: number
  floatIntensity: number
}

const Fragment: React.FC<FragmentProps> = ({
  position,
  rotation,
  scale,
  color,
  floatSpeed,
  floatIntensity,
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((_state, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.z += delta * 0.05
  })

  return (
    <Float speed={floatSpeed} rotationIntensity={0.3} floatIntensity={floatIntensity}>
      <mesh ref={meshRef} position={position} rotation={rotation} scale={scale}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>
    </Float>
  )
}

// Dust particles
const DustParticles: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const count = 120
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    return arr
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.03
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.05
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#D4A76A"
        size={0.04}
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  )
}

// Mouse parallax scene wrapper
const ParallaxScene: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const groupRef = useRef<THREE.Group>(null)
  const { mouse } = useThree()

  useFrame(() => {
    if (!groupRef.current) return
    groupRef.current.rotation.y += (mouse.x * 0.15 - groupRef.current.rotation.y) * 0.05
    groupRef.current.rotation.x += (-mouse.y * 0.08 - groupRef.current.rotation.x) * 0.05
  })

  return <group ref={groupRef}>{children}</group>
}

const fragmentData: FragmentProps[] = [
  { position: [-3.5, 1.2, -2], rotation: [0.1, 0.3, 0.2], scale: [1.8, 1.2, 1], color: FRAGMENT_COLORS[0], floatSpeed: 1.2, floatIntensity: 0.6 },
  { position: [2.8, -0.8, -1], rotation: [-0.1, -0.2, 0.15], scale: [2.0, 1.5, 1], color: FRAGMENT_COLORS[1], floatSpeed: 0.9, floatIntensity: 0.8 },
  { position: [0.5, 2.0, -3], rotation: [0.2, 0.1, -0.1], scale: [1.4, 2.0, 1], color: FRAGMENT_COLORS[2], floatSpeed: 1.5, floatIntensity: 0.5 },
  { position: [-1.5, -1.8, -1.5], rotation: [-0.15, 0.4, 0.3], scale: [1.6, 1.1, 1], color: FRAGMENT_COLORS[3], floatSpeed: 1.1, floatIntensity: 0.7 },
  { position: [3.5, 1.8, -2.5], rotation: [0.05, -0.3, -0.2], scale: [1.2, 1.8, 1], color: FRAGMENT_COLORS[4], floatSpeed: 0.8, floatIntensity: 0.9 },
  { position: [-2.8, -0.3, -0.5], rotation: [0.3, 0.1, 0.1], scale: [1.5, 1.0, 1], color: FRAGMENT_COLORS[5], floatSpeed: 1.3, floatIntensity: 0.6 },
  { position: [1.0, -2.2, -2], rotation: [-0.2, -0.15, 0.25], scale: [1.3, 1.6, 1], color: FRAGMENT_COLORS[6], floatSpeed: 1.0, floatIntensity: 0.75 },
]

const Scene: React.FC = () => {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={0.8} color="#D4A76A" />
      <pointLight position={[-5, -3, 3]} intensity={0.5} color="#8B5E3C" />

      <ParallaxScene>
        {fragmentData.map((props, i) => (
          <Fragment key={i} {...props} />
        ))}
        <DustParticles />
      </ParallaxScene>
    </>
  )
}

const FloatingFragments3D: React.FC = React.memo(() => {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Canvas
        style={{ position: 'absolute', inset: 0 }}
        camera={{ position: [0, 0, 7], fov: 55 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <Scene />
      </Canvas>
    </div>
  )
})

FloatingFragments3D.displayName = 'FloatingFragments3D'

export default FloatingFragments3D
