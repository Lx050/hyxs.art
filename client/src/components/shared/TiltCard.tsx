import React from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  disabled?: boolean;
}

export function TiltCard({ children, className, style, onClick, disabled }: TiltCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [5, -5]);
  const rotateY = useTransform(x, [-100, 100], [-5, 5]);
  const springX = useSpring(rotateX, { stiffness: 300, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 300, damping: 20 });

  // Specular highlight position (normalised 0-100%)
  const highlightX = useTransform(x, [-200, 200], [20, 80]);
  const highlightY = useTransform(y, [-200, 200], [20, 80]);

  function handleMouse(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      className={className}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformStyle: 'preserve-3d',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
      onMouseMove={disabled ? undefined : handleMouse}
      onMouseLeave={handleLeave}
      onClick={disabled ? undefined : onClick}
    >
      {children}
      {/* Mouse-tracked specular highlight */}
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: useTransform(
            [highlightX, highlightY],
            ([hx, hy]: number[]) =>
              `radial-gradient(circle at ${hx}% ${hy}%, rgba(212,167,106,0.12) 0%, transparent 60%)`
          ),
          opacity: useTransform(
            [x, y],
            ([mx, my]: number[]) => Math.min(Math.sqrt(mx * mx + my * my) / 150, 0.8)
          ),
        }}
      />
    </motion.div>
  );
}
