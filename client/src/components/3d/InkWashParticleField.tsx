import React, { useRef, useEffect, useCallback } from 'react'
import * as THREE from 'three'

// ─── Color palette ───────────────────────────────────────────
const GOLD = 0xd4a76a
const BROWN = 0x8b5e3c
const CREAM = 0xe8e3d1
const BG = 0x0d0a08

// ─── Tuning knobs ────────────────────────────────────────────
const DUST_COUNT = 180 // golden dust motes
const INK_COUNT = 60 // larger ink-wash blobs
const PARALLAX_STRENGTH = 0.12
const DUST_DRIFT_SPEED = 0.08
const INK_DRIFT_SPEED = 0.03
const CAMERA_Z = 6

interface Props {
  className?: string
  style?: React.CSSProperties
}

/**
 * Vanilla Three.js ink-wash particle field with golden dust motes.
 * Works with React 19 — no React Three Fiber dependency.
 */
const InkWashParticleField: React.FC<Props> = ({ className, style }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    dustGeometry: THREE.BufferGeometry
    inkGeometry: THREE.BufferGeometry
    mouse: { x: number; y: number }
    raf: number
    disposed: boolean
  } | null>(null)

  // ── Mouse tracking (normalised –1…1) ──
  const onPointerMove = useCallback((e: PointerEvent) => {
    if (!stateRef.current) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    stateRef.current.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    stateRef.current.mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // ── Renderer (degrade gracefully if WebGL unavailable) ──
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      // WebGL not available (headless browser, old GPU, etc.) — render nothing
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(BG, 0) // transparent — parent controls bg
    container.appendChild(renderer.domElement)

    // ── Scene + Camera ──
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    )
    camera.position.set(0, 0, CAMERA_Z)

    // ── Dust motes (small, gold/cream) ──
    const dustPositions = new Float32Array(DUST_COUNT * 3)
    const dustColors = new Float32Array(DUST_COUNT * 3)
    const dustSizes = new Float32Array(DUST_COUNT)
    const dustSpeeds = new Float32Array(DUST_COUNT) // per-particle drift speed

    const goldColor = new THREE.Color(GOLD)
    const creamColor = new THREE.Color(CREAM)

    for (let i = 0; i < DUST_COUNT; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 14
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 10
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 8

      const c = Math.random() > 0.4 ? goldColor : creamColor
      dustColors[i * 3] = c.r
      dustColors[i * 3 + 1] = c.g
      dustColors[i * 3 + 2] = c.b

      dustSizes[i] = 2 + Math.random() * 4
      dustSpeeds[i] = 0.5 + Math.random() * 1.5
    }

    const dustGeometry = new THREE.BufferGeometry()
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3))
    dustGeometry.setAttribute('size', new THREE.BufferAttribute(dustSizes, 1))

    const dustMaterial = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    scene.add(new THREE.Points(dustGeometry, dustMaterial))

    // ── Ink-wash blobs (larger, brown/dark, subtle) ──
    const inkPositions = new Float32Array(INK_COUNT * 3)
    const inkColors = new Float32Array(INK_COUNT * 3)
    const inkSpeeds = new Float32Array(INK_COUNT)

    const brownColor = new THREE.Color(BROWN)
    const darkBrown = new THREE.Color(0x6b4226)

    for (let i = 0; i < INK_COUNT; i++) {
      inkPositions[i * 3] = (Math.random() - 0.5) * 16
      inkPositions[i * 3 + 1] = (Math.random() - 0.5) * 12
      inkPositions[i * 3 + 2] = -2 + Math.random() * -4 // further back

      const c = Math.random() > 0.5 ? brownColor : darkBrown
      inkColors[i * 3] = c.r
      inkColors[i * 3 + 1] = c.g
      inkColors[i * 3 + 2] = c.b

      inkSpeeds[i] = 0.3 + Math.random()
    }

    const inkGeometry = new THREE.BufferGeometry()
    inkGeometry.setAttribute('position', new THREE.BufferAttribute(inkPositions, 3))
    inkGeometry.setAttribute('color', new THREE.BufferAttribute(inkColors, 3))

    const inkMaterial = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.25,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    scene.add(new THREE.Points(inkGeometry, inkMaterial))

    // ── Ambient light glow (warm point lights) ──
    const warmLight = new THREE.PointLight(GOLD, 0.4, 20)
    warmLight.position.set(3, 2, 4)
    scene.add(warmLight)

    const coolLight = new THREE.PointLight(BROWN, 0.3, 20)
    coolLight.position.set(-4, -2, 3)
    scene.add(coolLight)

    // ── State ──
    const state = {
      renderer,
      scene,
      camera,
      dustGeometry,
      inkGeometry,
      mouse: { x: 0, y: 0 },
      raf: 0,
      disposed: false,
    }
    stateRef.current = state

    // ── Animation loop ──
    const clock = new THREE.Clock()

    function animate() {
      if (state.disposed) return
      state.raf = requestAnimationFrame(animate)

      const t = clock.getElapsedTime()

      // Parallax camera
      camera.position.x += (state.mouse.x * PARALLAX_STRENGTH - camera.position.x) * 0.04
      camera.position.y += (state.mouse.y * PARALLAX_STRENGTH * 0.6 - camera.position.y) * 0.04
      camera.lookAt(0, 0, 0)

      // Drift dust motes
      const dp = dustGeometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < DUST_COUNT; i++) {
        const speed = dustSpeeds[i]
        dp.array[i * 3 + 1] += Math.sin(t * DUST_DRIFT_SPEED * speed + i) * 0.002
        dp.array[i * 3] += Math.cos(t * DUST_DRIFT_SPEED * speed * 0.7 + i * 0.5) * 0.001
      }
      dp.needsUpdate = true

      // Drift ink blobs
      const ip = inkGeometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < INK_COUNT; i++) {
        const speed = inkSpeeds[i]
        ip.array[i * 3 + 1] += Math.sin(t * INK_DRIFT_SPEED * speed + i * 2) * 0.001
        ip.array[i * 3] += Math.cos(t * INK_DRIFT_SPEED * speed * 0.5 + i) * 0.0008
      }
      ip.needsUpdate = true

      // Pulse warm light
      warmLight.intensity = 0.35 + Math.sin(t * 0.5) * 0.1

      renderer.render(scene, camera)
    }
    animate()

    // ── Resize observer ──
    const ro = new ResizeObserver(([entry]) => {
      if (state.disposed) return
      const { width, height } = entry.contentRect
      if (width === 0 || height === 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    })
    ro.observe(container)

    // ── Pointer listener ──
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    // ── Cleanup ──
    return () => {
      state.disposed = true
      cancelAnimationFrame(state.raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)

      dustGeometry.dispose()
      dustMaterial.dispose()
      inkGeometry.dispose()
      inkMaterial.dispose()
      renderer.dispose()

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      stateRef.current = null
    }
  }, [onPointerMove])

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        ...style,
      }}
    />
  )
}

export default React.memo(InkWashParticleField)
