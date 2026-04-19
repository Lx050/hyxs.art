import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export function InkDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-20px' });

  return (
    <div ref={ref} className="relative h-20 overflow-hidden">
      <svg viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <motion.path d="M0 40 Q150 10 300 40 T600 40 T900 40 T1200 40"
          stroke="rgba(212,167,106,0.15)" strokeWidth="1" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 1.8, ease: 'easeInOut' }} />
        <motion.path d="M0 45 Q200 65 400 40 T800 40 T1200 35"
          stroke="rgba(212,167,106,0.08)" strokeWidth="1" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 2.2, delay: 0.3, ease: 'easeInOut' }} />
        <motion.path d="M0 38 Q300 55 600 38 T1200 42"
          stroke="rgba(212,167,106,0.05)" strokeWidth="1.5" fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 2.5, delay: 0.5, ease: 'easeInOut' }} />
      </svg>
      {/* Center seal dot */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
        style={{ backgroundColor: 'rgba(212,167,106,0.3)' }}
        initial={{ scale: 0, opacity: 0 }}
        animate={isInView ? { scale: [0, 1.5, 1], opacity: [0, 0.6, 0.3] } : {}}
        transition={{ duration: 0.8, delay: 0.9, ease: 'easeOut' }}
      />
      {/* Flanking dots */}
      {[-60, 60].map(offset => (
        <motion.div key={offset}
          className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full"
          style={{ left: `calc(50% + ${offset}px)`, backgroundColor: 'rgba(212,167,106,0.15)' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={isInView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 1.2, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
