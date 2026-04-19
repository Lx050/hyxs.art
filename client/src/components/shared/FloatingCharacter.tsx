import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

interface FloatingCharacterProps {
  src: string
  alt: string
  size?: number
  glowColor?: string
  className?: string
  parallaxStrength?: number
}

export function FloatingCharacter({
  src,
  alt,
  size = 360,
  glowColor = 'rgba(212, 167, 106, 0.3)',
  className = '',
  parallaxStrength = 0.15,
}: FloatingCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [40 * parallaxStrength, -40 * parallaxStrength])

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const w = window.innerWidth
      const h = window.innerHeight
      setMouse({
        x: ((e.clientX - w / 2) / w) * 8,
        y: ((e.clientY - h / 2) / h) * 6,
      })
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <motion.div
      ref={containerRef}
      className={`relative pointer-events-none select-none ${className}`}
      style={{
        width: `clamp(200px, ${size}px, 90vw)`,
        y,
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(ellipse at center, ${glowColor}, transparent 70%)`,
          transform: 'scale(1.3)',
        }}
      />

      {/* Character image with float + tilt */}
      <motion.img
        src={src}
        alt={alt}
        className="relative z-10 w-full h-auto object-contain drop-shadow-2xl"
        animate={{
          y: [0, -12, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          transform: `perspective(800px) rotateY(${mouse.x * 0.5}deg) rotateX(${-mouse.y * 0.5}deg)`,
        }}
      />
    </motion.div>
  )
}
