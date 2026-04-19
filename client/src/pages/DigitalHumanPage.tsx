import React, { useState, useRef, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useInView, useMotionValue, useTransform, useSpring, useScroll, useReducedMotion } from 'framer-motion';
import { useLocation, useSearch } from 'wouter';
import StickyHeader from '@/components/StickyHeader';
import Footer from '@/components/layout/Footer';
import MobileMenu from '@/components/MobileMenu';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useDigitalHumanState } from '@/hooks/useDigitalHumanState';
import { InkFlowCanvas } from '@/components/digital-human';
import FloatingPoetryBg from '@/components/digital-human/FloatingPoetryBg';
import { CharacterSilhouette } from '@/components/digital-human/CharacterSilhouettes';
import {
  CHARACTERS,
  ACTIVITY_COLORS,
  FILTER_TABS,
  type Character,
} from '@/data/characters';

// Lazy-load heavy overlay components
const DigitalHumanVideoOverlay = lazy(() => import('@/components/DigitalHumanVideoOverlay'));
const DigitalHumanDemoOverlay = lazy(() => import('@/components/DigitalHumanDemoOverlay'));
const CharacterChat = lazy(() => import('@/components/digital-human/CharacterChat'));
const PoetryReciter = lazy(() => import('@/components/digital-human/PoetryReciter'));

const PREMIUM_EASE = [0.5, 0, 0.3, 1] as const;

// ═══════════════════════════════════════════════════════════
// Animated Counter — springs from 0 to target when in view
// ═══════════════════════════════════════════════════════════

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 25 });

  useEffect(() => {
    if (isInView) motionVal.set(value);
  }, [isInView, value, motionVal]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (v: number) => {
      if (ref.current) ref.current.textContent = Math.round(v) + suffix;
    });
    return unsubscribe;
  }, [spring, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

// ═══════════════════════════════════════════════════════════
// Ink Section Divider
// ═══════════════════════════════════════════════════════════

function InkDivider() {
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

// ═══════════════════════════════════════════════════════════
// SVG Portrait Components (kept from original)
// ═══════════════════════════════════════════════════════════

function LiteraryFigureSVG({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <ellipse cx="100" cy="38" rx="22" ry="26" fill={color} opacity="0.55" />
      <path d="M82 22 L100 8 L118 22 L114 28 L86 28 Z" fill={color} opacity="0.45" />
      <rect x="88" y="6" width="24" height="4" rx="2" fill={color} opacity="0.35" />
      <path d="M74 64 L58 100 L48 185 L62 188 L76 130 L100 148 L124 130 L138 188 L152 185 L142 100 L126 64 Z"
        fill={color} opacity="0.40" />
      <path d="M74 72 Q38 88 18 98 Q28 118 50 112 L74 102 Z" fill={color} opacity="0.32" />
      <path d="M126 72 Q162 88 182 98 Q172 118 150 112 L126 102 Z" fill={color} opacity="0.32" />
      <path d="M88 64 L100 80 L112 64" stroke={color} strokeWidth="1.5" opacity="0.5" fill="none" />
      <rect x="14" y="92" width="7" height="28" rx="3" fill={color} opacity="0.50" />
      <path d="M18 95 Q32 76 48 88" stroke={color} strokeWidth="1.8" opacity="0.35" fill="none" />
      <path d="M48 185 Q38 220 30 250 Q60 240 75 210 L62 188 Z" fill={color} opacity="0.22" />
      <path d="M152 185 Q162 220 170 250 Q140 240 125 210 L138 188 Z" fill={color} opacity="0.22" />
    </svg>
  );
}

function MartialFigureSVG({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <ellipse cx="100" cy="36" rx="24" ry="28" fill={color} opacity="0.55" />
      <path d="M78 22 Q100 2 122 22 L118 30 L82 30 Z" fill={color} opacity="0.50" />
      <path d="M92 2 L100 -4 L108 2" stroke={color} strokeWidth="2" opacity="0.40" fill="none" />
      <path d="M76 64 L58 92 L52 170 L68 175 L82 120 L100 138 L118 120 L132 175 L148 170 L142 92 L124 64 Z"
        fill={color} opacity="0.45" />
      <ellipse cx="62" cy="72" rx="18" ry="12" fill={color} opacity="0.38" transform="rotate(-15 62 72)" />
      <ellipse cx="138" cy="72" rx="18" ry="12" fill={color} opacity="0.38" transform="rotate(15 138 72)" />
      <path d="M82 70 L100 90 L118 70 L112 64 L100 72 L88 64 Z" fill={color} opacity="0.30" />
      <path d="M124 68 L158 42 L168 20 L155 14 L140 35 L118 62 Z" fill={color} opacity="0.38" />
      <line x1="160" y1="6" x2="100" y2="50" stroke={color} strokeWidth="3" opacity="0.55" />
      <path d="M162 2 L168 8 L158 12 Z" fill={color} opacity="0.60" />
      <path d="M76 68 L42 80 L38 100 L52 104 L76 90 Z" fill={color} opacity="0.32" />
      <path d="M52 170 Q38 210 35 245 Q62 230 72 200 L68 175 Z" fill={color} opacity="0.25" />
      <path d="M148 170 Q162 210 165 245 Q138 230 128 200 L132 175 Z" fill={color} opacity="0.25" />
      <rect x="72" y="128" width="56" height="10" rx="3" fill={color} opacity="0.35" />
    </svg>
  );
}

function InkPortrait({ char }: { char: Character }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: char.bgGradient }}>
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
        <defs>
          <filter id={`ink-${char.id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="30" />
          </filter>
          <filter id={`ink-sm-${char.id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="15" />
          </filter>
        </defs>
        <ellipse cx="200" cy="260" rx="140" ry="180" fill={char.accentColor} opacity="0.10" filter={`url(#ink-${char.id})`} />
        <ellipse cx="130" cy="160" rx="80" ry="90" fill={char.accentColor} opacity="0.07" filter={`url(#ink-${char.id})`} />
        <ellipse cx="280" cy="380" rx="90" ry="70" fill={char.accentColor} opacity="0.06" filter={`url(#ink-${char.id})`} />
        <ellipse cx="200" cy="180" rx="60" ry="80" fill={char.accentColor} opacity="0.12" filter={`url(#ink-sm-${char.id})`} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
        style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
        <motion.span className="text-[200px] leading-none" style={{ color: char.accentColor, opacity: 0.06 }}
          animate={{ scale: [1, 1.03, 1], opacity: [0.06, 0.09, 0.06] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          {char.representChar}
        </motion.span>
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[65%] h-[78%] flex items-end justify-center">
        <CharacterSilhouette name={char.name} color={char.accentColor} size={240} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Character Card
// ═══════════════════════════════════════════════════════════

function CharacterCard({
  char, onClick, isActive, interaction, isFavorite, onToggleFavorite, index = 0,
}: {
  char: Character;
  onClick: () => void;
  isActive: boolean;
  interaction?: { viewCount: number; demoViewed: boolean; videoGenerated: boolean } | null;
  isFavorite?: boolean;
  onToggleFavorite?: (e: React.MouseEvent) => void;
  index?: number;
}) {
  const [hovered, setHovered] = useState(false);
  const [showSelectBurst, setShowSelectBurst] = useState(false);
  const lastTapRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  // Parallax tilt motion values
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-6, 6]), { stiffness: 300, damping: 30 });
  // Parallax shift for inner portrait layer
  const portraitX = useSpring(useTransform(mouseX, [0, 1], [4, -4]), { stiffness: 200, damping: 25 });
  const portraitY = useSpring(useTransform(mouseY, [0, 1], [4, -4]), { stiffness: 200, damping: 25 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [mouseX, mouseY]);

  const handleClick = () => {
    // Double-tap to favorite on mobile
    const now = Date.now();
    if (now - lastTapRef.current < 350 && onToggleFavorite) {
      onToggleFavorite({} as React.MouseEvent);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;

    // Particle burst on selection
    if (!isActive) {
      setShowSelectBurst(true);
      setTimeout(() => setShowSelectBurst(false), 800);
    }
    onClick();
  };

  return (
    <motion.div
      ref={cardRef}
      className="relative cursor-pointer rounded-2xl overflow-hidden select-none group/card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A76A] outline-none"
      style={{
        aspectRatio: '3/4',
        perspective: 800,
        boxShadow: isActive
          ? `0 0 0 2px ${char.accentColor}, 0 8px 40px ${char.accentColor}40, 0 0 60px ${char.accentColor}15`
          : hovered
            ? `0 0 0 1px ${char.accentColor}80, 0 12px 40px ${char.accentColor}25, 0 0 30px ${char.accentColor}10`
            : '0 4px 20px rgba(0,0,0,0.4)',
        transition: 'box-shadow 0.4s ease',
        rotateX: hovered ? rotateX : 0,
        rotateY: hovered ? rotateY : 0,
        transformStyle: 'preserve-3d',
      }}
      tabIndex={0}
      role="button"
      aria-label={`${char.name} - ${char.title}`}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(); } }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 30 + (index % 3) * 8, scale: 0.93, rotate: index % 2 === 0 ? -1 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.06, ease: PREMIUM_EASE }}
      whileHover={{ y: -8, transition: { duration: 0.3, ease: PREMIUM_EASE } }}
    >
      {/* Inner portrait with parallax shift */}
      <motion.div className="absolute inset-0" style={{ x: portraitX, y: portraitY }}>
        <InkPortrait char={char} />
      </motion.div>

      {/* Selection particle burst */}
      <AnimatePresence>
        {showSelectBurst && (
          <>
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              return (
                <motion.div key={`burst-${i}`} className="absolute rounded-full pointer-events-none z-40"
                  style={{
                    left: '50%', top: '50%',
                    width: 4, height: 4,
                    backgroundColor: char.accentColor,
                  }}
                  initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
                  animate={{
                    x: Math.cos(angle) * 50,
                    y: Math.sin(angle) * 50,
                    opacity: 0,
                    scale: 0.3,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              );
            })}
          </>
        )}
      </AnimatePresence>

      {/* Status badges */}
      {interaction && (interaction.demoViewed || interaction.videoGenerated) && (
        <motion.div className="absolute top-3 left-3 z-10 flex gap-1.5"
          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}>
          {interaction.videoGenerated && (
            <div className="px-2 py-0.5 rounded-full text-[9px] tracking-wider backdrop-blur-sm flex items-center gap-1"
              style={{ backgroundColor: 'rgba(127,50,34,0.75)', color: '#E8E3D1', border: '1px solid rgba(200,88,64,0.4)', fontFamily: "'LXGW WenKai', serif" }}>
              <motion.div className="w-1 h-1 rounded-full bg-[#C85840]"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }} />
              已唤醒
            </div>
          )}
          {interaction.demoViewed && !interaction.videoGenerated && (
            <div className="px-2 py-0.5 rounded-full text-[9px] tracking-wider backdrop-blur-sm flex items-center gap-1"
              style={{ backgroundColor: 'rgba(212,167,106,0.2)', color: '#D4A76A', border: '1px solid rgba(212,167,106,0.3)', fontFamily: "'LXGW WenKai', serif" }}>
              <motion.div className="w-1 h-1 rounded-full bg-[#D4A76A]"
                animate={{ opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }} />
              已探访
            </div>
          )}
        </motion.div>
      )}

      {/* Favorite button */}
      {onToggleFavorite && (
        <motion.button type="button" onClick={(e) => { e.stopPropagation(); onToggleFavorite(e); }}
          className="absolute top-3 left-3 z-20 w-7 h-7 flex items-center justify-center rounded-full"
          style={{
            backgroundColor: isFavorite ? 'rgba(200,88,64,0.8)' : 'rgba(0,0,0,0.4)',
            top: interaction && (interaction.demoViewed || interaction.videoGenerated) ? '32px' : '12px',
            backdropFilter: 'blur(4px)',
            boxShadow: isFavorite ? '0 0 10px rgba(200,88,64,0.3)' : 'none',
          }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          animate={isFavorite ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ duration: 0.3 }}>
          <motion.span className="text-xs"
            style={{ color: isFavorite ? '#E8E3D1' : 'rgba(232,227,209,0.5)' }}
            animate={isFavorite ? { rotate: [0, -15, 15, 0] } : { rotate: 0 }}
            transition={{ duration: 0.4 }}>
            {isFavorite ? '\u2605' : '\u2606'}
          </motion.span>
        </motion.button>
      )}

      {/* Dynasty badge with shimmer */}
      <div className="absolute top-3 right-3 z-10">
        <div className="relative px-2.5 py-0.5 rounded-full text-[10px] tracking-widest border overflow-hidden"
          style={{ borderColor: `${char.accentColor}60`, color: char.accentColor, backgroundColor: 'rgba(0,0,0,0.45)', fontFamily: "'LXGW WenKai', serif" }}>
          {char.dynasty}朝
          {hovered && (
            <motion.div className="absolute inset-0 pointer-events-none"
              style={{ background: `linear-gradient(105deg, transparent 40%, ${char.accentColor}30 50%, transparent 60%)`, backgroundSize: '200% 100%' }}
              initial={{ backgroundPosition: '200% 0' }}
              animate={{ backgroundPosition: '-200% 0' }}
              transition={{ duration: 1.2, ease: 'easeInOut' }} />
          )}
        </div>
      </div>

      {/* Center representative character */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
        <motion.div className="text-8xl font-normal"
          style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor,
            textShadow: `0 0 40px ${char.accentColor}80, 0 0 80px ${char.accentColor}30` }}
          animate={{
            opacity: hovered ? 0.15 : 0.38,
            scale: hovered ? 1.15 : 1,
            filter: hovered ? `blur(1px)` : 'blur(0px)',
          }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}>
          {char.representChar}
        </motion.div>
      </div>

      {/* Hover quote overlay with blur entrance */}
      <AnimatePresence>
        {hovered && (
          <motion.div className="absolute top-3 left-0 right-0 z-10 pointer-events-none text-center px-4"
            initial={{ opacity: 0, y: -10, scale: 0.92, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, scale: 0.95, filter: 'blur(3px)' }}
            transition={{ duration: 0.35, ease: PREMIUM_EASE }}>
            <span className="text-[10px] px-3 py-1 rounded-full inline-block"
              style={{ backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
                color: `${char.accentColor}cc`, fontFamily: "'LXGW WenKai', serif",
                border: `1px solid ${char.accentColor}25` }}>
              「{char.quote.length > 12 ? char.quote.slice(0, 12) + '...' : char.quote}」
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic specular highlight following mouse */}
      <motion.div className="absolute inset-0 rounded-2xl pointer-events-none z-20"
        style={{
          background: useTransform(
            [mouseX, mouseY],
            ([mx, my]: number[]) => `radial-gradient(ellipse at ${(mx ?? 0.5) * 100}% ${(my ?? 0.5) * 100}%, ${char.accentColor}18 0%, transparent 55%)`
          ),
        }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.4 }} />

      {/* Visit count badge */}
      {interaction && interaction.viewCount > 1 && (
        <div className="absolute top-3 right-[70px] z-10">
          <div className="px-1.5 py-0.5 rounded-full text-[9px]"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)', color: '#E8E3D1', backdropFilter: 'blur(4px)',
              border: '1px solid rgba(232,227,209,0.1)', fontFamily: "'LXGW WenKai', serif" }}>
            {interaction.viewCount}次
          </div>
        </div>
      )}

      {/* Bottom info panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-4"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 60%, transparent 100%)' }}>
        {/* Top separator line that reveals on hover */}
        <div className="h-px mb-3 opacity-0 group-hover/card:opacity-100 transition-opacity duration-400"
          style={{ background: `linear-gradient(90deg, transparent, ${char.accentColor}30, transparent)` }} />
        <div className="flex items-end justify-between mb-2">
          <div>
            <div className="text-2xl font-normal text-white leading-none mb-1 transition-all duration-300 group-hover/card:drop-shadow-[0_0_6px_rgba(255,255,255,0.15)]"
              style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              {char.name}
            </div>
            <div className="text-xs tracking-widest transition-all duration-300 group-hover/card:tracking-[0.2em]"
              style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
              {char.title}
            </div>
          </div>
          <div className="text-[10px] text-white/40 tracking-wider transition-colors duration-300 group-hover/card:text-white/55"
            style={{ fontFamily: "'LXGW WenKai', serif" }}>
            {char.years}
          </div>
        </div>
        <AnimatePresence>
          {hovered && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
              <div className="flex flex-wrap gap-1.5 mt-2">
                {char.activities.slice(0, 3).map((act, ai) => (
                  <motion.span key={act.name} className="px-2 py-0.5 rounded-full text-[10px] tracking-wide"
                    style={{ backgroundColor: `${ACTIVITY_COLORS[act.type]}20`, border: `1px solid ${ACTIVITY_COLORS[act.type]}50`,
                      color: ACTIVITY_COLORS[act.type], fontFamily: "'LXGW WenKai', serif" }}
                    initial={{ opacity: 0, x: -8, scale: 0.85 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.25, delay: ai * 0.08, ease: PREMIUM_EASE }}>
                    {act.name}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {isActive && (
        <>
          <motion.div className="absolute inset-0 rounded-2xl pointer-events-none z-30"
            style={{ boxShadow: `inset 0 0 0 2px ${char.accentColor}` }}
            layoutId="active-ring" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
          {/* Pulsing corner accents */}
          <motion.div className="absolute top-1.5 left-1.5 w-3 h-3 pointer-events-none z-30"
            style={{ borderTop: `2px solid ${char.accentColor}`, borderLeft: `2px solid ${char.accentColor}`, borderRadius: '2px 0 0 0' }}
            animate={{ opacity: [0.8, 0.4, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute top-1.5 right-1.5 w-3 h-3 pointer-events-none z-30"
            style={{ borderTop: `2px solid ${char.accentColor}`, borderRight: `2px solid ${char.accentColor}`, borderRadius: '0 2px 0 0' }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute bottom-1.5 left-1.5 w-3 h-3 pointer-events-none z-30"
            style={{ borderBottom: `2px solid ${char.accentColor}`, borderLeft: `2px solid ${char.accentColor}`, borderRadius: '0 0 0 2px' }}
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute bottom-1.5 right-1.5 w-3 h-3 pointer-events-none z-30"
            style={{ borderBottom: `2px solid ${char.accentColor}`, borderRight: `2px solid ${char.accentColor}`, borderRadius: '0 0 2px 0' }}
            animate={{ opacity: [0.8, 0.4, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
        </>
      )}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════
// Interactive Detail Panel (NEW — with Chat/Poetry/Overview tabs)
// ═══════════════════════════════════════════════════════════

type DetailTab = 'overview' | 'chat' | 'poetry';

function CharacterDetailPanel({
  char, onClose, onWake, onRecordActivity, onSelectRelated, onPrev, onNext,
}: {
  char: Character;
  onClose: () => void;
  onWake: () => void;
  onRecordActivity: (activityName: string) => void;
  onSelectRelated?: (c: Character) => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const tabs: { key: DetailTab; label: string; icon: string }[] = [
    { key: 'overview', label: '概览', icon: '览' },
    { key: 'chat', label: '对话', icon: '言' },
    { key: 'poetry', label: '吟诵', icon: '诗' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.97, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: 20, scale: 0.98, filter: 'blur(4px)' }}
      transition={{ duration: 0.6, ease: PREMIUM_EASE }}
      className="relative rounded-3xl overflow-hidden"
      style={{
        background: char.bgGradient,
        border: `1px solid ${char.accentColor}30`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px ${char.accentColor}20, 0 0 120px ${char.accentColor}08`,
      }}
    >
      {/* Top accent line */}
      <motion.div className="absolute top-0 left-8 right-8 h-[2px] rounded-b-full z-20"
        style={{ background: `linear-gradient(90deg, transparent, ${char.accentColor}50, transparent)` }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }} />

      {/* Prev / Next navigation arrows — visible on desktop, bottom bar on mobile */}
      {onPrev && (
        <motion.button type="button" onClick={onPrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full flex items-center justify-center hidden md:flex"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: `1px solid ${char.accentColor}25` }}
          whileHover={{ scale: 1.1, backgroundColor: `${char.accentColor}25`, boxShadow: `0 0 16px ${char.accentColor}15` }}
          whileTap={{ scale: 0.9 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={char.accentColor} strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </motion.button>
      )}
      {onNext && (
        <motion.button type="button" onClick={onNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-full flex items-center justify-center hidden md:flex"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: `1px solid ${char.accentColor}25` }}
          whileHover={{ scale: 1.1, backgroundColor: `${char.accentColor}25`, boxShadow: `0 0 16px ${char.accentColor}15` }}
          whileTap={{ scale: 0.9 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={char.accentColor} strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </motion.button>
      )}
      {/* Mobile swipe nav bar */}
      {(onPrev || onNext) && (
        <div className="flex md:hidden items-center justify-between px-4 pt-2 pb-1 relative z-10">
          <motion.button type="button" onClick={onPrev}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] tracking-wider"
            style={{ backgroundColor: 'rgba(0,0,0,0.3)', color: `${char.accentColor}80`,
              border: `1px solid ${char.accentColor}15`, fontFamily: "'LXGW WenKai', serif" }}
            whileTap={{ scale: 0.92 }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            上一位
          </motion.button>
          <span className="text-[9px] text-[#E8E3D1]/20" style={{ fontFamily: "'LXGW WenKai', serif" }}>
            左右滑动
          </span>
          <motion.button type="button" onClick={onNext}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] tracking-wider"
            style={{ backgroundColor: 'rgba(0,0,0,0.3)', color: `${char.accentColor}80`,
              border: `1px solid ${char.accentColor}15`, fontFamily: "'LXGW WenKai', serif" }}
            whileTap={{ scale: 0.92 }}>
            下一位
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </motion.button>
        </div>
      )}
      {/* Background ink glow */}
      <div className="absolute inset-0 pointer-events-none">
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs><filter id="det-blur"><feGaussianBlur stdDeviation="50" /></filter></defs>
          <ellipse cx="650" cy="200" rx="250" ry="300" fill={char.accentColor} opacity="0.08" filter="url(#det-blur)" />
          <ellipse cx="150" cy="100" rx="150" ry="200" fill={char.accentColor} opacity="0.05" filter="url(#det-blur)" />
        </svg>
      </div>

      {/* Floating ambient particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div key={i} className="absolute rounded-full"
            style={{
              left: `${10 + (i * 12) % 80}%`,
              top: `${15 + (i * 17) % 70}%`,
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              backgroundColor: char.accentColor,
            }}
            animate={{
              y: [0, -15 - (i % 10), 0],
              x: [0, (i % 2 === 0 ? 8 : -8), 0],
              opacity: [0.08, 0.25, 0.08],
            }}
            transition={{
              duration: 4 + (i % 4),
              repeat: Infinity,
              delay: i * 0.7,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Tab navigation */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-5 pt-4 pb-0">
        <div className="flex gap-0.5 sm:gap-1 p-1 rounded-xl" role="tablist" aria-label="人物详情标签"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: `1px solid ${char.accentColor}15` }}>
          {tabs.map(tab => {
            const isTabActive = activeTab === tab.key;
            return (
              <button type="button" key={tab.key} onClick={() => setActiveTab(tab.key)}
                role="tab" aria-selected={isTabActive}
                className="relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm tracking-wider transition-all duration-300 min-w-[52px] group/dtab"
                style={{ fontFamily: "'LXGW WenKai', serif", color: isTabActive ? '#E8E3D1' : 'rgba(232,227,209,0.4)' }}>
                {isTabActive && (
                  <motion.div layoutId="detail-tab-bg" className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: `${char.accentColor}25`, border: `1px solid ${char.accentColor}40`,
                      boxShadow: `0 0 12px ${char.accentColor}15` }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                )}
                {!isTabActive && (
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover/dtab:opacity-100 transition-opacity duration-200"
                    style={{ backgroundColor: `${char.accentColor}08` }} />
                )}
                <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                  <span className={`transition-transform duration-200 ${!isTabActive ? 'group-hover/dtab:scale-110' : ''}`}
                    style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* Keyboard hint */}
          <motion.div className="hidden md:flex items-center gap-1 text-[9px] text-[#E8E3D1]/20 mr-2"
            style={{ fontFamily: "'LXGW WenKai', serif" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}>
            <kbd className="px-1.5 py-0.5 rounded border text-[8px] transition-colors duration-200 hover:border-[#E8E3D1]/25 hover:bg-[rgba(255,255,255,0.08)]"
              style={{ borderColor: 'rgba(232,227,209,0.12)', backgroundColor: 'rgba(255,255,255,0.04)' }}>
              {'\u2190'}
            </kbd>
            <kbd className="px-1.5 py-0.5 rounded border text-[8px] transition-colors duration-200 hover:border-[#E8E3D1]/25 hover:bg-[rgba(255,255,255,0.08)]"
              style={{ borderColor: 'rgba(232,227,209,0.12)', backgroundColor: 'rgba(255,255,255,0.04)' }}>
              {'\u2192'}
            </kbd>
            <span className="ml-1">切换</span>
          </motion.div>
          <motion.button type="button" onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)', opacity: 0.4 }}
            whileHover={{ opacity: 0.9, rotate: 90, scale: 1.1,
              backgroundColor: 'rgba(200,88,64,0.2)', boxShadow: '0 0 12px rgba(200,88,64,0.15)' }}
            whileTap={{ scale: 0.85 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E8E3D1" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </motion.button>
        </div>
      </div>

      {/* Tab content */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview"
              initial={{ opacity: 0, x: -15, filter: 'blur(3px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 15, filter: 'blur(3px)' }}
              transition={{ duration: 0.35, ease: PREMIUM_EASE }}>
              <OverviewTab char={char} onWake={onWake} onRecordActivity={onRecordActivity} onSwitchTab={setActiveTab} onSelectRelated={onSelectRelated} />
            </motion.div>
          )}
          {activeTab === 'chat' && (
            <motion.div key="chat"
              initial={{ opacity: 0, x: -15, filter: 'blur(3px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 15, filter: 'blur(3px)' }}
              transition={{ duration: 0.35, ease: PREMIUM_EASE }} className="p-4">
              <Suspense fallback={<LoadingPlaceholder color={char.accentColor} />}>
                <CharacterChat character={char} onClose={() => setActiveTab('overview')} />
              </Suspense>
            </motion.div>
          )}
          {activeTab === 'poetry' && (
            <motion.div key="poetry"
              initial={{ opacity: 0, x: -15, filter: 'blur(3px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 15, filter: 'blur(3px)' }}
              transition={{ duration: 0.35, ease: PREMIUM_EASE }} className="p-4">
              <Suspense fallback={<LoadingPlaceholder color={char.accentColor} />}>
                <PoetryReciter character={char} onClose={() => setActiveTab('overview')} />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// Typing reveal for the quote text
function TypingQuote({ text, color }: { text: string; color: string }) {
  const [count, setCount] = useState(0);
  const done = count >= text.length;
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    setCount(0);
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setCount(i);
      if (i >= text.length) clearInterval(timer);
    }, 65);
    return () => clearInterval(timer);
  }, [isInView, text]);

  return (
    <span ref={ref} style={{ fontFamily: "'LXGW WenKai', serif" }}>
      <motion.span
        animate={done ? { textShadow: `0 0 12px ${color}20` } : { textShadow: '0 0 0px transparent' }}
        transition={{ duration: 0.8 }}>
        {text.slice(0, count)}
      </motion.span>
      <AnimatePresence>
        {!done && (
          <motion.span
            key="cursor"
            className="inline-block w-[1.5px] h-[1em] ml-0.5 align-text-bottom rounded-full"
            style={{ backgroundColor: color }}
            animate={{ opacity: [1, 0.2, 1] }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        )}
      </AnimatePresence>
      {done && (
        <motion.span className="inline-block ml-1 text-[0.6em] align-middle"
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 0.4, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.3 }}
          style={{ color }}>
          {'◆'}
        </motion.span>
      )}
    </span>
  );
}

// Related characters (same dynasty or category)
function RelatedCharacters({ char, onSelect }: { char: Character; onSelect: (c: Character) => void }) {
  const related = useMemo(() => {
    return CHARACTERS
      .filter(c => c.id !== char.id && (c.dynasty === char.dynasty || c.category === char.category))
      .slice(0, 3);
  }, [char]);

  if (related.length === 0) return null;

  return (
    <div className="mt-6 pt-5" style={{ borderTop: `1px solid rgba(255,255,255,0.06)` }}>
      <motion.div className="flex items-center gap-2 mb-3"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}>
        <span className="text-[10px] text-[#E8E3D1]/30 tracking-[0.3em] uppercase"
          style={{ fontFamily: "'LXGW WenKai', serif" }}>
          相关人物
        </span>
        <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(212,167,106,0.1), transparent)' }} />
      </motion.div>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
        {related.map((c, ri) => (
          <motion.button type="button" key={c.id}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all shrink-0 group/rel"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${c.accentColor}15` }}
            onClick={() => onSelect(c)}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: ri * 0.1, duration: 0.3, ease: PREMIUM_EASE }}
            whileHover={{ backgroundColor: `${c.accentColor}12`, borderColor: `${c.accentColor}40`, x: 3 }}
            whileTap={{ scale: 0.96 }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/rel:scale-110"
              style={{ backgroundColor: `${c.accentColor}15`, border: `1px solid ${c.accentColor}30` }}>
              <span className="text-sm" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: c.accentColor }}>
                {c.representChar}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-[#E8E3D1]/70 group-hover/rel:text-[#E8E3D1]/90 transition-colors" style={{ fontFamily: "'LXGW WenKai', serif" }}>{c.name}</div>
              <div className="text-[9px] text-[#E8E3D1]/30" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                {c.dynasty}朝 · {c.title}
              </div>
            </div>
            <svg className="w-3 h-3 shrink-0 opacity-0 group-hover/rel:opacity-30 transition-all duration-200 group-hover/rel:translate-x-0.5"
              viewBox="0 0 24 24" fill="none" stroke="#E8E3D1" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function LoadingPlaceholder({ color }: { color: string }) {
  return (
    <div className="py-10 px-6 space-y-4">
      {/* Shimmer skeleton */}
      {[1, 0.8, 0.6, 0.9, 0.5].map((w, i) => (
        <motion.div key={i} className="h-4 rounded-lg overflow-hidden relative"
          style={{ width: `${w * 100}%`, backgroundColor: `${color}08` }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: i * 0.08, duration: 0.3 }}>
          <motion.div className="absolute inset-0"
            style={{ background: `linear-gradient(90deg, transparent, ${color}15, transparent)` }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear', delay: i * 0.1 }} />
        </motion.div>
      ))}
      <div className="flex items-center justify-center pt-4">
        <motion.div className="flex gap-2" animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}>
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function OverviewTab({ char, onWake, onRecordActivity, onSwitchTab, onSelectRelated }: {
  char: Character; onWake: () => void; onRecordActivity: (name: string) => void; onSwitchTab?: (tab: DetailTab) => void;
  onSelectRelated?: (c: Character) => void;
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-0">
      {/* Left: portrait */}
      <div className="relative w-full lg:w-[300px] shrink-0 h-[240px] sm:h-[320px] lg:h-auto lg:min-h-[460px] overflow-hidden">
        <InkPortrait char={char} />
        <motion.div className="absolute top-4 left-4 w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center"
          style={{ borderColor: `${char.accentColor}50`, backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.5, type: 'spring', stiffness: 200 }}>
          <span className="text-lg sm:text-xl" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor }}>
            {char.representChar}
          </span>
        </motion.div>
        {/* Ink seal stamp */}
        <motion.div className="absolute bottom-6 right-4 w-14 h-14 sm:w-16 sm:h-16 pointer-events-none select-none"
          initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.6, duration: 0.5, type: 'spring', stiffness: 150 }}>
          <div className="relative w-full h-full">
            {/* Outer seal border */}
            <div className="absolute inset-0 rounded-lg border-2 opacity-50"
              style={{ borderColor: char.accentColor, transform: 'rotate(-6deg)' }} />
            {/* Inner character */}
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ transform: 'rotate(-6deg)' }}>
              <span className="text-xl sm:text-2xl leading-none"
                style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor, opacity: 0.7 }}>
                {char.name.slice(0, 1)}{char.name.length > 1 ? char.name.slice(-1) : ''}
              </span>
            </div>
            {/* Aged texture overlay */}
            <div className="absolute inset-0 rounded-lg opacity-20"
              style={{ background: `radial-gradient(ellipse at 30% 70%, ${char.accentColor}40, transparent 60%)` }} />
          </div>
        </motion.div>
        {/* Character position indicator on mobile */}
        <div className="absolute bottom-3 left-0 right-0 text-center lg:hidden">
          <span className="text-2xl font-normal text-white/80" style={{ fontFamily: "'Ma Shan Zheng', cursive",
            textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
            {char.name}
          </span>
        </div>
      </div>

      {/* Right: info */}
      <div className="flex-1 p-6 md:p-8 lg:p-10 flex flex-col justify-between">
        <div>
          <motion.div className="flex items-center gap-3 mb-2"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4, ease: PREMIUM_EASE }}>
            <span className="text-xs px-3 py-1 rounded-full border"
              style={{ borderColor: `${char.accentColor}50`, color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
              {char.dynasty}朝 · {char.dynastyEn}
            </span>
            <span className="text-xs text-white/40 tracking-widest" style={{ fontFamily: "'LXGW WenKai', serif" }}>
              {char.years}
            </span>
          </motion.div>

          <motion.div className="relative inline-block mb-1"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5, ease: PREMIUM_EASE }}>
            <h2 className="text-5xl md:text-6xl font-normal text-white" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              {char.name}
            </h2>
            <motion.div className="h-[2px] rounded-full mt-1"
              style={{ background: `linear-gradient(90deg, ${char.accentColor}, ${char.accentColor}40, transparent)` }}
              initial={{ width: 0 }} animate={{ width: '100%' }}
              transition={{ delay: 0.3, duration: 0.8, ease: PREMIUM_EASE }} />
          </motion.div>
          <motion.div className="text-lg mb-4"
            style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.4 }}>
            {char.title}
          </motion.div>

          <motion.div className="relative pl-4 mb-5 italic"
            style={{ borderLeft: `2px solid ${char.accentColor}60` }}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5, ease: PREMIUM_EASE }}>
            <p className="text-base text-white/60 leading-relaxed">
              「<TypingQuote text={char.quote} color={char.accentColor} />」
            </p>
          </motion.div>

          <motion.p className="text-sm text-white/50 leading-relaxed mb-5"
            style={{ fontFamily: "'LXGW WenKai', serif" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}>
            {char.longDesc}
          </motion.p>

          {/* Quick action chips */}
          <motion.div className="flex flex-wrap gap-2 mb-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.4 }}>
            <motion.button type="button" onClick={() => onSwitchTab?.('chat')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all"
              style={{ backgroundColor: `${char.accentColor}12`, border: `1px solid ${char.accentColor}30`,
                color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.45, duration: 0.3, ease: PREMIUM_EASE }}
              whileHover={{ scale: 1.05, backgroundColor: `${char.accentColor}25` }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              与{char.name}对话
            </motion.button>
            {char.poems.length > 0 && (
              <motion.button type="button" onClick={() => onSwitchTab?.('poetry')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all"
                style={{ backgroundColor: 'rgba(200,169,110,0.08)', border: '1px solid rgba(200,169,110,0.25)',
                  color: '#C8A96E', fontFamily: "'LXGW WenKai', serif" }}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.52, duration: 0.3, ease: PREMIUM_EASE }}
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(200,169,110,0.18)' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
                聆听诗词 ({char.poems.length}首)
              </motion.button>
            )}
          </motion.div>

          {/* Personality traits + Knowledge tags */}
          <div className="flex flex-wrap gap-1.5 mb-6">
            {/* Personality trait badges with color coding */}
            {(() => {
              const traits: { label: string; color: string }[] = [];
              if (char.category === 'wenren') {
                traits.push({ label: '文人', color: '#C8A96E' });
                if (char.persona.includes('豪放') || char.persona.includes('豪气')) traits.push({ label: '豪放', color: '#D4A76A' });
                if (char.persona.includes('婉约') || char.persona.includes('细腻')) traits.push({ label: '婉约', color: '#D4A0B0' });
                if (char.persona.includes('禅') || char.persona.includes('出世')) traits.push({ label: '禅意', color: '#8BAABB' });
                if (char.persona.includes('忧国') || char.persona.includes('沉郁')) traits.push({ label: '沉郁', color: '#7BA87B' });
                if (char.persona.includes('乐观') || char.persona.includes('豁达')) traits.push({ label: '豁达', color: '#C8A96E' });
              } else {
                traits.push({ label: '武将', color: '#C84040' });
                if (char.persona.includes('忠') || char.persona.includes('义')) traits.push({ label: '忠义', color: '#C84040' });
                if (char.persona.includes('勇') || char.persona.includes('果敢')) traits.push({ label: '果敢', color: '#C87A30' });
              }
              return traits.slice(0, 3).map((t, ti) => (
                <motion.span key={t.label} className="text-[10px] px-2 py-0.5 rounded-md cursor-default"
                  style={{ backgroundColor: `${t.color}12`, border: `1px solid ${t.color}25`,
                    color: t.color, fontFamily: "'LXGW WenKai', serif" }}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + ti * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
                  whileHover={{ scale: 1.08, borderColor: `${t.color}50`, backgroundColor: `${t.color}20` }}>
                  {t.label}
                </motion.span>
              ));
            })()}
            {/* Activity tags */}
            {char.activities.map(a => a.name.replace(/[^\u4e00-\u9fff]/g, '').slice(0, 4)).slice(0, 4).map((tag, ti) => (
              <motion.span key={tag} className="text-[10px] px-2 py-0.5 rounded-md cursor-default"
                style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(232,227,209,0.4)', fontFamily: "'LXGW WenKai', serif" }}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + ti * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
                whileHover={{ scale: 1.05, borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(232,227,209,0.6)' }}>
                {tag}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div>
          <motion.div className="text-xs text-white/40 tracking-[0.3em] mb-3 uppercase"
            style={{ fontFamily: "'LXGW WenKai', serif" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}>
            互动场景
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
            {char.activities.map((act, i) => (
              <motion.button type="button" key={act.name}
                className="flex items-center gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border text-left transition-all group/act"
                style={{ borderColor: `${ACTIVITY_COLORS[act.type]}35`, backgroundColor: `${ACTIVITY_COLORS[act.type]}10` }}
                onClick={() => onRecordActivity(act.name)}
                whileHover={{ backgroundColor: `${ACTIVITY_COLORS[act.type]}20`, borderColor: `${ACTIVITY_COLORS[act.type]}60`, x: 4, transition: { duration: 0.2 } }}
                initial={{ opacity: 0, x: -10, filter: 'blur(2px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.55 + i * 0.08, duration: 0.4, ease: PREMIUM_EASE }}>
                <span className="text-lg w-8 h-8 flex items-center justify-center rounded-lg shrink-0 transition-transform duration-200 group-hover/act:scale-110"
                  style={{ backgroundColor: `${ACTIVITY_COLORS[act.type]}20`, color: ACTIVITY_COLORS[act.type], fontFamily: "'Ma Shan Zheng', cursive", fontSize: '18px' }}>
                  {act.icon}
                </span>
                <span className="text-sm text-white/70 flex-1" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                  {act.name}
                </span>
                <svg className="w-3 h-3 opacity-0 group-hover/act:opacity-40 transition-all duration-200 group-hover/act:translate-x-0.5 shrink-0"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </motion.button>
            ))}
          </div>

          {/* Related characters */}
          {onSelectRelated && <RelatedCharacters char={char} onSelect={onSelectRelated} />}

          {/* CTA Button */}
          <motion.button type="button" onClick={onWake}
            className="group/wake mt-6 w-full py-4 rounded-2xl text-center font-normal relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${char.accentColor}30, ${char.accentColor}15)`,
              border: `1px solid ${char.accentColor}50`, color: char.accentColor,
              fontFamily: "'LXGW WenKai', serif", fontSize: '16px', letterSpacing: '0.2em',
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{
              opacity: 1, y: 0,
              boxShadow: [`0 0 0px ${char.accentColor}00`, `0 0 24px ${char.accentColor}20`, `0 0 0px ${char.accentColor}00`],
            }}
            transition={{ delay: 0.7, duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ backgroundColor: `${char.accentColor}25`, boxShadow: `0 4px 20px ${char.accentColor}30`, y: -2, transition: { duration: 0.3 } }}
            whileTap={{ scale: 0.98 }}>
            <motion.div className="absolute inset-0 rounded-2xl pointer-events-none"
              animate={{ boxShadow: [`inset 0 0 0 1px ${char.accentColor}00`, `inset 0 0 0 1px ${char.accentColor}20`, `inset 0 0 0 1px ${char.accentColor}00`] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
            <span className="relative z-10 flex items-center justify-center gap-2">
              唤醒 · 生成视频
              <motion.span className="inline-block text-[0.8em] opacity-50 group-hover/wake:opacity-100 transition-opacity"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                {'▶'}
              </motion.span>
            </span>
            <motion.div className="absolute inset-0"
              style={{ background: `linear-gradient(90deg, transparent, ${char.accentColor}20, transparent)` }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Scroll Progress Bar (top of page)
// ═══════════════════════════════════════════════════════════

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #7F3222, #D4A76A, #C85840)',
          willChange: 'transform',
          boxShadow: '0 0 8px rgba(212,167,106,0.3)',
        }}
      />
      {/* Glowing end dot that follows progress */}
      <motion.div
        className="fixed top-0 z-50 w-[6px] h-[6px] rounded-full -translate-y-1/2"
        style={{
          left: useTransform(scaleX, v => `calc(${v * 100}% - 3px)`),
          top: 1,
          backgroundColor: '#D4A76A',
          boxShadow: '0 0 6px #D4A76A, 0 0 12px rgba(212,167,106,0.4)',
          opacity: useTransform(scaleX, v => v > 0.01 ? 1 : 0),
          willChange: 'left, opacity',
        }}
      />
    </>
  );
}

// ═══════════════════════════════════════════════════════════
// Scroll-to-top floating button
// ═══════════════════════════════════════════════════════════

function ScrollToTopFab() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-4 sm:bottom-8 sm:right-8 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center group/fab"
          style={{
            background: 'linear-gradient(135deg, #7F3222, #C85840)',
            boxShadow: '0 4px 20px rgba(127,50,34,0.4)',
            border: '1px solid rgba(200,88,64,0.3)',
          }}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ duration: 0.3 }}
          whileHover={{ scale: 1.1, boxShadow: '0 6px 25px rgba(127,50,34,0.55), 0 0 15px rgba(200,88,64,0.2)' }}
          whileTap={{ scale: 0.9 }}
        >
          <motion.svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8E3D1" strokeWidth="2"
            className="transition-transform duration-200 group-hover/fab:-translate-y-0.5">
            <polyline points="18 15 12 9 6 15" />
          </motion.svg>
          {/* Pulsing ring */}
          <motion.div className="absolute inset-0 rounded-full border border-[#C85840]/30"
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

// ═══════════════════════════════════════════════════════════
// Main Page Component
// ═══════════════════════════════════════════════════════════

export default function DigitalHumanPage() {
  useDocumentTitle('数字人');
  const prefersReducedMotion = useReducedMotion();

  const [, navigate] = useLocation();
  const searchString = useSearch();
  const dhState = useDigitalHumanState();

  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [overlayChar, setOverlayChar] = useState<Character | null>(null);
  const [videoOverlayChar, setVideoOverlayChar] = useState<Character | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const isGridInView = useInView(gridRef, { once: true });

  // Parallax scroll for hero content
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroContentY = useTransform(heroScrollProgress, [0, 1], [0, 120]);
  const heroContentOpacity = useTransform(heroScrollProgress, [0, 0.5], [1, 0]);

  // Sync filter from URL; redirect ?char= to dedicated character page
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const filterParam = params.get('filter');
    const charParam = params.get('char');

    if (filterParam && ['all', 'wenren', 'wujiang'].includes(filterParam)) {
      dhState.setActiveFilter(filterParam as 'all' | 'wenren' | 'wujiang');
    }

    // Redirect old ?char= URLs to the new character page
    if (charParam) {
      const found = CHARACTERS.find(c => c.id === charParam);
      if (found) {
        navigate(`/digital-human/${found.id}`, { replace: true });
        return;
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateURL = useCallback((filter: string, charId: string | null) => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('filter', filter);
    if (charId) params.set('char', charId);
    const qs = params.toString();
    navigate(`/digital-human${qs ? `?${qs}` : ''}`, { replace: true });
  }, [navigate]);

  const activeFilter = dhState.activeFilter;
  const filteredChars = CHARACTERS.filter(c => activeFilter === 'all' || c.category === activeFilter);

  const recentChars = dhState.recentlyViewed
    .map(id => CHARACTERS.find(c => c.id === id))
    .filter((c): c is Character => c != null)
    .slice(0, 5);

  const favoriteChars = CHARACTERS.filter(c => dhState.interactions[c.id]?.isFavorite);

  const handleCharClick = (char: Character) => {
    dhState.recordCharacterView(char.id);
    navigate(`/digital-human/${char.id}`);
  };

  const handleFilterChange = (filter: 'all' | 'wenren' | 'wujiang') => {
    dhState.setActiveFilter(filter);
    setSelectedChar(null);
    updateURL(filter, null);
  };

  // Keyboard navigation: left/right arrows to cycle characters
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedChar || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const idx = filteredChars.findIndex(c => c.id === selectedChar.id);
        if (idx === -1) return;
        const next = e.key === 'ArrowRight'
          ? filteredChars[(idx + 1) % filteredChars.length]
          : filteredChars[(idx - 1 + filteredChars.length) % filteredChars.length];
        setSelectedChar(next);
        dhState.recordCharacterView(next.id);
        updateURL(activeFilter, next.id);
      } else if (e.key === 'Escape') {
        setSelectedChar(null);
        updateURL(activeFilter, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedChar, filteredChars, activeFilter, dhState, updateURL]);

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#0a0603', color: '#E8E3D1' }}>
      {/* Subtle noise texture overlay for depth */}
      <div className="fixed inset-0 pointer-events-none z-[1] opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundSize: '256px 256px',
        }} />
      <FloatingPoetryBg />
      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="dark" title="数字人" />
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* ==================== HERO: Ink Flow Canvas ==================== */}
      <section ref={heroRef} className="relative" style={{ height: '100vh', minHeight: '600px' }}>
        <InkFlowCanvas className="absolute inset-0" />

        {/* Overlay content on top of canvas — parallax scroll */}
        <motion.div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          style={{ y: heroContentY, opacity: heroContentOpacity, willChange: 'transform, opacity' }}>
          <div className="text-center px-6 max-w-5xl mx-auto pointer-events-none">
            {/* Top label */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }} className="mb-8 flex items-center justify-center gap-4">
              <motion.div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#D4A76A]/60"
                initial={{ scaleX: 0, transformOrigin: 'right' }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.6, duration: 0.6, ease: 'easeOut' }} />
              <span className="text-xs tracking-[0.5em] text-[#D4A76A]/70 uppercase"
                style={{ fontFamily: "'LXGW WenKai', serif" }}>
                画韵新生 · 活化应用
              </span>
              <motion.div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#D4A76A]/60"
                initial={{ scaleX: 0, transformOrigin: 'left' }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.6, duration: 0.6, ease: 'easeOut' }} />
            </motion.div>

            {/* Title */}
            <div className="flex items-center justify-center gap-4 md:gap-6 mb-6"
              style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              {['数', '字', '人'].map((char, i) => (
                <motion.span key={char} className="inline-block font-normal"
                  style={{ fontSize: 'clamp(4rem, 15vw, 10rem)', color: '#E8E3D1',
                    textShadow: '0 4px 40px rgba(212,167,106,0.3), 0 2px 8px rgba(0,0,0,0.5)', lineHeight: 1 }}
                  initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.15, duration: 0.9, ease: PREMIUM_EASE }}>
                  {char}
                </motion.span>
              ))}
            </div>

            <motion.p className="text-lg md:text-2xl text-[#E8E3D1]/60 mb-4 tracking-[0.15em]"
              style={{ fontFamily: "'LXGW WenKai', serif" }}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8, ease: PREMIUM_EASE }}>
              千年文化，今日重生
            </motion.p>
            <motion.p className="text-sm md:text-base text-[#E8E3D1]/35 mb-8 tracking-[0.1em]"
              style={{ fontFamily: "'LXGW WenKai', serif" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}>
              墨光流转 · 诗随指动 · Move to illuminate
            </motion.p>

            {/* Stats */}
            <motion.div className="flex justify-center gap-5 sm:gap-8 md:gap-16 mb-8 sm:mb-10"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.7, duration: 0.8 }}>
              {[
                { num: 10, label: '历史人物', suffix: '' },
                { num: dhState.stats.totalViewed || 0, label: '已探访', suffix: '' },
                { num: dhState.stats.totalVideos || 0, label: '已唤醒', suffix: '' },
                { num: 40, label: '互动场景', suffix: '+' },
              ].map((stat, si) => (
                <React.Fragment key={stat.label}>
                  {si > 0 && (
                    <motion.div className="w-px h-8 hidden sm:block"
                      style={{ background: 'linear-gradient(to bottom, transparent, rgba(212,167,106,0.15), transparent)' }}
                      initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                      transition={{ delay: 1.8 + si * 0.1, duration: 0.4, ease: 'easeOut' }} />
                  )}
                  <motion.div className="text-center group/stat cursor-default"
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.7 + si * 0.1, duration: 0.5, ease: PREMIUM_EASE }}>
                    <div className="text-2xl md:text-3xl font-normal text-[#D4A76A] mb-1 transition-all duration-300 group-hover/stat:drop-shadow-[0_0_8px_rgba(212,167,106,0.4)]"
                      style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                      <AnimatedCounter value={stat.num} suffix={stat.suffix} />
                    </div>
                    <div className="text-[10px] text-[#E8E3D1]/40 tracking-widest transition-colors duration-300 group-hover/stat:text-[#E8E3D1]/55"
                      style={{ fontFamily: "'LXGW WenKai', serif" }}>
                      {stat.label}
                  </div>
                  </motion.div>
                </React.Fragment>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.button type="button"
              className="group/cta px-12 py-4 rounded-full text-base tracking-[0.25em] relative overflow-hidden pointer-events-auto"
              style={{ background: 'linear-gradient(135deg, #7F3222, #C85840)', color: '#E8E3D1',
                fontFamily: "'LXGW WenKai', serif", boxShadow: '0 8px 30px rgba(127, 50, 34, 0.35)' }}
              onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.8 }}
              whileHover={{ scale: 1.04, y: -2, boxShadow: '0 14px 44px rgba(127, 50, 34, 0.55), 0 0 0 1px rgba(212,167,106,0.2)' }}
              whileTap={{ scale: 0.97 }}>
              {/* Breathing border glow */}
              <motion.div className="absolute inset-0 rounded-full pointer-events-none"
                style={{ border: '1px solid transparent' }}
                animate={{ boxShadow: ['inset 0 0 0 1px rgba(212,167,106,0)', 'inset 0 0 0 1px rgba(212,167,106,0.25)', 'inset 0 0 0 1px rgba(212,167,106,0)'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
              <span className="relative z-10 flex items-center gap-2">
                唤醒历史人物
                <motion.span className="inline-block text-[0.85em] opacity-60 group-hover/cta:opacity-100 transition-opacity"
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                  {'›'}
                </motion.span>
              </span>
              <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
              {/* Hover warm overlay */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-t from-white/0 to-white/5 opacity-0 group-hover/cta:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </motion.button>
          </div>
        </motion.div>

        {/* Ink mist at bottom of hero */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none z-[5]">
          {Array.from({ length: 4 }).map((_, i) => (
            <motion.div key={`mist-${i}`} className="absolute bottom-0 rounded-full"
              style={{
                left: `${10 + i * 22}%`,
                width: `${180 + i * 40}px`,
                height: `${60 + i * 15}px`,
                background: `radial-gradient(ellipse, rgba(212,167,106,${0.03 + i * 0.01}), transparent 70%)`,
                filter: 'blur(20px)',
              }}
              animate={{
                x: [0, (i % 2 === 0 ? 30 : -30), 0],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 1.5 }}
            />
          ))}
        </div>

        {/* Scroll hint with mouse icon */}
        <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5, duration: 1 }}>
          <span className="text-[10px] tracking-[0.4em] text-[#E8E3D1]/30 uppercase"
            style={{ fontFamily: "'LXGW WenKai', serif" }}>
            Scroll to Meet
          </span>
          {/* Animated mouse icon */}
          <div className="relative w-5 h-8 rounded-full border border-[#D4A76A]/30">
            <motion.div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[2px] h-2 rounded-full bg-[#D4A76A]/50"
              animate={{ y: [0, 8, 0], opacity: [0.8, 0.2, 0.8] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
          </div>
          <motion.div className="w-[1px] h-5 bg-gradient-to-b from-[#D4A76A]/30 to-transparent"
            animate={{ scaleY: [0, 1, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top' }} />
        </motion.div>
      </section>

      {/* ==================== RECENTLY VIEWED / FAVORITES ==================== */}
      {(recentChars.length > 0 || favoriteChars.length > 0) && (
        <section className="relative py-12 md:py-16"
          style={{ background: 'linear-gradient(180deg, #0a0603 0%, #0d0805 100%)' }}>
          <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
            {dhState.stats.totalViewed > 0 && (
              <motion.div className="flex items-center justify-center gap-6 md:gap-10 mb-10 md:mb-14"
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6 }}>
                <div className="flex items-center gap-4 px-6 py-3 rounded-2xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(212,167,106,0.12)' }}>
                  {[
                    { num: dhState.stats.totalViewed, label: '已探访' },
                    { num: dhState.stats.totalDemos, label: '已互动' },
                    { num: dhState.stats.totalVideos, label: '已唤醒' },
                    { num: dhState.stats.totalFavorites, label: '已收藏' },
                  ].map((s, si) => (
                    <React.Fragment key={s.label}>
                      {si > 0 && <motion.div className="w-px h-6"
                        style={{ backgroundColor: 'rgba(212,167,106,0.15)' }}
                        initial={{ scaleY: 0, opacity: 0 }}
                        whileInView={{ scaleY: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: si * 0.1 }} />}
                      <motion.div className="text-center px-2"
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: si * 0.1, ease: 'easeOut' }}>
                        <div className="text-lg font-normal" style={{ color: '#D4A76A', fontFamily: "'Ma Shan Zheng', cursive" }}>
                          {s.num}
                        </div>
                        <div className="text-[10px] text-[#E8E3D1]/35 tracking-wider" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                          {s.label}
                        </div>
                      </motion.div>
                    </React.Fragment>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Favorites */}
            {favoriteChars.length > 0 && (
              <div className="mb-10 md:mb-14">
                <motion.div className="flex items-center gap-3 mb-5"
                  initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5 }}>
                  <motion.span className="text-xs"
                    style={{ color: '#C85840' }}
                    animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>
                    {'\u2605'}
                  </motion.span>
                  <h3 className="text-lg font-normal text-[#E8E3D1]/70 tracking-wider"
                    style={{ fontFamily: "'LXGW WenKai', serif" }}>我的收藏</h3>
                  <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(200,88,64,0.3), transparent)' }} />
                </motion.div>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {favoriteChars.map((char, fi) => (
                    <motion.div key={char.id} className="flex-shrink-0 w-28 cursor-pointer group"
                      onClick={() => handleCharClick(char)} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
                      initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
                      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: fi * 0.07, ease: 'easeOut' }}>
                      <div className="w-28 h-36 rounded-xl overflow-hidden relative mb-2 transition-shadow duration-300 group-hover:shadow-lg"
                        style={{ background: char.bgGradient, border: `1px solid ${char.accentColor}30`,
                          boxShadow: `0 4px 15px rgba(0,0,0,0.3)` }}>
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[60%] h-[70%]">
                          {char.category === 'wenren' ? <LiteraryFigureSVG color={char.accentColor} /> : <MartialFigureSVG color={char.accentColor} />}
                        </div>
                        {/* Hover glow ring */}
                        <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                          style={{ boxShadow: `inset 0 0 0 1.5px ${char.accentColor}50, 0 0 24px ${char.accentColor}20, 0 0 8px ${char.accentColor}10` }} />
                        {/* Bottom accent line */}
                        <div className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-400"
                          style={{ background: `linear-gradient(90deg, transparent, ${char.accentColor}60, transparent)` }} />
                      </div>
                      <div className="text-sm text-center text-[#E8E3D1]/60 group-hover:text-[#E8E3D1] transition-colors"
                        style={{ fontFamily: "'LXGW WenKai', serif" }}>{char.name}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Recently viewed */}
            {recentChars.length > 0 && (
              <div>
                <motion.div className="flex items-center gap-3 mb-5"
                  initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
                  <h3 className="text-lg font-normal text-[#E8E3D1]/70 tracking-wider"
                    style={{ fontFamily: "'LXGW WenKai', serif" }}>最近探访</h3>
                  <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, rgba(212,167,106,0.2), transparent)' }} />
                </motion.div>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {recentChars.map((char, ri) => {
                    const inter = dhState.getInteraction(char.id);
                    return (
                      <motion.div key={char.id} className="flex-shrink-0 w-28 cursor-pointer group"
                        onClick={() => handleCharClick(char)} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
                        initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
                        whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: ri * 0.07, ease: 'easeOut' }}>
                        <div className="w-28 h-36 rounded-xl overflow-hidden relative mb-2 transition-shadow duration-300 group-hover:shadow-lg"
                          style={{ background: char.bgGradient, border: `1px solid ${char.accentColor}30`,
                            boxShadow: '0 4px 15px rgba(0,0,0,0.25)' }}>
                          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[60%] h-[70%]">
                            {char.category === 'wenren' ? <LiteraryFigureSVG color={char.accentColor} /> : <MartialFigureSVG color={char.accentColor} />}
                          </div>
                          {inter && inter.viewCount > 1 && (
                            <motion.div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px]"
                              style={{ backgroundColor: 'rgba(0,0,0,0.55)', color: '#D4A76A', fontFamily: "'LXGW WenKai', serif",
                                border: '1px solid rgba(212,167,106,0.2)' }}
                              initial={{ scale: 0 }} whileInView={{ scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ type: 'spring', stiffness: 400, damping: 15, delay: ri * 0.07 + 0.3 }}>
                              {inter.viewCount}次
                            </motion.div>
                          )}
                          {/* Hover glow ring */}
                          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                            style={{ boxShadow: `inset 0 0 0 1px ${char.accentColor}35, 0 0 18px ${char.accentColor}12` }} />
                        </div>
                        <div className="text-sm text-center text-[#E8E3D1]/60 group-hover:text-[#E8E3D1] transition-colors"
                          style={{ fontFamily: "'LXGW WenKai', serif" }}>{char.name}</div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ==================== CHARACTER GRID ==================== */}
      <section ref={gridRef} className="relative py-20 md:py-28" aria-label="历史人物展厅"
        style={{ background: 'linear-gradient(180deg, #0a0603 0%, #0f0906 50%, #0a0603 100%)' }}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.2), transparent)' }} />
          <div className="absolute bottom-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.15), transparent)' }} />
          {/* Subtle floating motes */}
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div key={`mote-${i}`} className="absolute rounded-full"
              style={{
                left: `${12 + (i * 16) % 78}%`, top: `${10 + (i * 23) % 65}%`,
                width: 2, height: 2, backgroundColor: '#D4A76A',
              }}
              animate={{ y: [0, -25, 0], opacity: [0.05, 0.2, 0.05] }}
              transition={{ duration: 5 + i * 1.3, repeat: Infinity, delay: i * 0.9, ease: 'easeInOut' }}
            />
          ))}
        </div>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
          <motion.div className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.8, ease: PREMIUM_EASE }}>
            <div className="relative inline-block">
              <h2 className="text-4xl md:text-6xl font-normal text-[#E8E3D1] mb-4"
                style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>历史人物</h2>
              {/* Brush stroke underline */}
              <motion.div className="absolute -bottom-0 left-1/2 h-[2px] rounded-full"
                style={{ background: 'linear-gradient(90deg, transparent, #D4A76A80, #D4A76A, #D4A76A80, transparent)',
                  translateX: '-50%' }}
                initial={{ width: 0, opacity: 0 }}
                whileInView={{ width: '80%', opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }} />
            </div>
            <motion.p className="text-sm text-[#E8E3D1]/40 tracking-[0.3em] mt-2"
              style={{ fontFamily: "'LXGW WenKai', serif" }}
              initial={{ opacity: 0, letterSpacing: '0.1em' }}
              whileInView={{ opacity: 1, letterSpacing: '0.3em' }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}>
              选择一位历史人物，开始跨越时空的对话
            </motion.p>
            {selectedChar && (
              <motion.div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full"
                style={{ backgroundColor: `${selectedChar.accentColor}10`, border: `1px solid ${selectedChar.accentColor}20` }}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedChar.accentColor }} />
                <span className="text-[10px]" style={{ color: selectedChar.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                  当前: {selectedChar.name} · {selectedChar.title}
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Filters + Random explore */}
          <motion.div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 md:mb-14"
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}>
            <div className="flex gap-1 p-1 rounded-2xl" role="tablist" aria-label="人物分类筛选"
              style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(212,167,106,0.15)' }}>
              {FILTER_TABS.map(tab => {
                const count = tab.key === 'all' ? CHARACTERS.length : CHARACTERS.filter(c => c.category === tab.key).length;
                const isActive = activeFilter === tab.key;
                return (
                  <button type="button" key={tab.key}
                    role="tab" aria-selected={isActive}
                    onClick={() => handleFilterChange(tab.key as typeof activeFilter)}
                    className="relative px-5 md:px-7 py-2.5 rounded-xl text-sm tracking-widest transition-all duration-300 group/ftab"
                    style={{ fontFamily: "'LXGW WenKai', serif", color: isActive ? '#E8E3D1' : 'rgba(232,227,209,0.4)' }}>
                    {isActive && (
                      <motion.div layoutId="filter-bg" className="absolute inset-0 rounded-xl"
                        style={{ backgroundColor: '#7F3222', boxShadow: '0 0 20px rgba(127,50,34,0.3)' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                    )}
                    {/* Hover glow for inactive tabs */}
                    {!isActive && (
                      <div className="absolute inset-0 rounded-xl opacity-0 group-hover/ftab:opacity-100 transition-opacity duration-300"
                        style={{ backgroundColor: 'rgba(212,167,106,0.05)' }} />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      {tab.label}
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full transition-colors duration-300"
                        style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.15)' : 'rgba(212,167,106,0.08)',
                          color: isActive ? '#E8E3D1' : 'rgba(212,167,106,0.5)' }}>
                        {count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <motion.button type="button"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs tracking-wider group/rand"
              style={{ backgroundColor: 'rgba(212,167,106,0.08)', border: '1px solid rgba(212,167,106,0.2)',
                color: '#D4A76A', fontFamily: "'LXGW WenKai', serif" }}
              onClick={() => {
                const candidates = filteredChars.filter(c => c.id !== selectedChar?.id);
                const random = candidates[Math.floor(Math.random() * candidates.length)];
                if (random) handleCharClick(random);
              }}
              whileHover={{ scale: 1.05, backgroundColor: 'rgba(212,167,106,0.15)',
                boxShadow: '0 0 16px rgba(212,167,106,0.12)' }}
              whileTap={{ scale: 0.95, rotate: -3 }}>
              <motion.svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className="transition-transform duration-300 group-hover/rand:rotate-180">
                <polyline points="16 3 21 3 21 8" /><line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" /><line x1="15" y1="15" x2="21" y2="21" />
                <line x1="4" y1="4" x2="9" y2="9" />
              </motion.svg>
              随机探索
            </motion.button>
          </motion.div>

          {/* Character count indicator */}
          <motion.div className="text-center mb-6 flex items-center justify-center gap-3"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.5 }}>
            <motion.div className="h-px w-8"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.12))' }}
              initial={{ scaleX: 0, transformOrigin: 'right' }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.4 }} />
            <span className="text-[10px] tracking-[0.3em] text-[#E8E3D1]/25"
              style={{ fontFamily: "'LXGW WenKai', serif" }}>
              <motion.span key={`${activeFilter}-count`}
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}>
                {filteredChars.length}
              </motion.span> / {CHARACTERS.length} 位人物
            </span>
            <motion.div className="h-px w-8"
              style={{ background: 'linear-gradient(90deg, rgba(212,167,106,0.12), transparent)' }}
              initial={{ scaleX: 0, transformOrigin: 'left' }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.4 }} />
          </motion.div>

          {/* Grid */}
          <AnimatePresence mode="wait">
            <motion.div key={activeFilter}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6"
              initial={{ opacity: 0, y: 10, filter: 'blur(2px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(2px)' }}
              transition={{ duration: 0.35, ease: 'easeOut' }}>
              {filteredChars.map((char, i) => (
                <CharacterCard key={char.id} char={char}
                  onClick={() => handleCharClick(char)}
                  isActive={selectedChar?.id === char.id}
                  interaction={dhState.getInteraction(char.id)}
                  isFavorite={dhState.interactions[char.id]?.isFavorite}
                  index={i}
                  onToggleFavorite={() => {
                    if (!dhState.interactions[char.id]) dhState.recordCharacterView(char.id);
                    dhState.toggleFavorite(char.id);
                  }} />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Dynasty Timeline Strip */}
          <motion.div className="mt-10 md:mt-14 mb-4 overflow-hidden"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <div className="flex items-center gap-2 mb-3">
              <motion.div className="h-px flex-1"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.15))' }}
                initial={{ scaleX: 0, transformOrigin: 'right' }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }} />
              <span className="text-[10px] tracking-[0.4em] text-[#D4A76A]/40 uppercase shrink-0"
                style={{ fontFamily: "'LXGW WenKai', serif" }}>时间长河</span>
              <motion.div className="h-px flex-1"
                style={{ background: 'linear-gradient(90deg, rgba(212,167,106,0.15), transparent)' }}
                initial={{ scaleX: 0, transformOrigin: 'left' }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }} />
            </div>
            <div className="relative h-14 flex items-center">
              {/* Animated timeline spine */}
              <motion.div className="absolute left-0 right-0 top-1/2 h-px"
                style={{ background: 'linear-gradient(90deg, transparent 2%, rgba(212,167,106,0.15) 10%, rgba(212,167,106,0.15) 90%, transparent 98%)' }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }} />
              {CHARACTERS.map((char, ci) => {
                const yearMatch = char.years.match(/(\d+)/);
                const birthYear = yearMatch ? parseInt(yearMatch[1]) : 500;
                const minYear = -150, maxYear = 1250;
                const pct = Math.max(2, Math.min(98, ((birthYear - minYear) / (maxYear - minYear)) * 100));
                const isSelected = selectedChar?.id === char.id;
                return (
                  <motion.button type="button" key={char.id}
                    className="absolute flex flex-col items-center cursor-pointer group/tl"
                    style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
                    onClick={() => handleCharClick(char)}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.5 + ci * 0.04 }}
                    whileHover={{ scale: 1.3 }}>
                    <div className="w-3 h-3 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: isSelected ? char.accentColor : `${char.accentColor}50`,
                        boxShadow: isSelected ? `0 0 14px ${char.accentColor}80, 0 0 4px ${char.accentColor}40` : 'none',
                        border: `1.5px solid ${isSelected ? char.accentColor : 'rgba(255,255,255,0.1)'}`,
                      }} />
                    {/* Hover tooltip */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md whitespace-nowrap opacity-0 group-hover/tl:opacity-100 transition-all duration-200 scale-90 group-hover/tl:scale-100 pointer-events-none"
                      style={{ backgroundColor: 'rgba(0,0,0,0.8)', border: `1px solid ${char.accentColor}30` }}>
                      <span className="text-[8px]" style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                        {char.name}
                      </span>
                    </div>
                    {/* Selected name always visible */}
                    {isSelected && (
                      <motion.span className="text-[8px] mt-1 whitespace-nowrap"
                        style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}
                        initial={{ opacity: 0, y: 4 }} animate={{ opacity: 0.8, y: 0 }}
                        transition={{ duration: 0.3 }}>
                        {char.name}
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>
            <div className="flex justify-between text-[8px] text-[#E8E3D1]/20 mt-1"
              style={{ fontFamily: "'LXGW WenKai', serif" }}>
              <span>汉</span><span>三国</span><span>唐</span><span>宋</span>
            </div>
          </motion.div>

          {/* Detail panel with tabs */}
          <div id="char-detail" className="mt-4 md:mt-6" aria-live="polite" aria-label="人物详情">
            <AnimatePresence mode="wait">
              {selectedChar && (
                <CharacterDetailPanel key={selectedChar.id} char={selectedChar}
                  onClose={() => { setSelectedChar(null); updateURL(activeFilter, null); }}
                  onWake={() => { setOverlayChar(selectedChar); dhState.recordDemoView(selectedChar.id); }}
                  onRecordActivity={(name) => dhState.recordActivity(selectedChar.id, name)}
                  onSelectRelated={(c) => handleCharClick(c)}
                  onPrev={() => {
                    const idx = filteredChars.findIndex(c => c.id === selectedChar.id);
                    const prev = filteredChars[(idx - 1 + filteredChars.length) % filteredChars.length];
                    handleCharClick(prev);
                  }}
                  onNext={() => {
                    const idx = filteredChars.findIndex(c => c.id === selectedChar.id);
                    const next = filteredChars[(idx + 1) % filteredChars.length];
                    handleCharClick(next);
                  }} />
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <InkDivider />

      {/* ==================== INTERACTION MODES ==================== */}
      <section className="relative py-20 md:py-28"
        style={{ background: 'linear-gradient(180deg, #0a0603 0%, #120a05 100%)' }}>
        {/* Atmospheric side glows */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -left-40 top-1/4 w-80 h-80 rounded-full opacity-[0.03]"
            style={{ background: 'radial-gradient(circle, #D4A76A, transparent 70%)' }} />
          <div className="absolute -right-40 top-2/3 w-80 h-80 rounded-full opacity-[0.03]"
            style={{ background: 'radial-gradient(circle, #7F3222, transparent 70%)' }} />
        </div>
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
          <motion.div className="text-center mb-14 md:mb-20"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.8, ease: PREMIUM_EASE }}>
            <div className="text-xs text-[#D4A76A]/60 tracking-[0.5em] uppercase mb-4"
              style={{ fontFamily: "'LXGW WenKai', serif" }}>
              互动形式 · Interaction Modes
            </div>
            <h2 className="text-4xl md:text-5xl font-normal text-[#E8E3D1] mb-4"
              style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
              {['与', '历', '史', '对', '话'].map((ch, i) => (
                <motion.span key={i} className="inline-block"
                  initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: PREMIUM_EASE }}>
                  {ch}
                </motion.span>
              ))}
            </h2>
            <p className="text-sm text-[#E8E3D1]/40 tracking-[0.15em] max-w-lg mx-auto"
              style={{ fontFamily: "'LXGW WenKai', serif" }}>
              通过多种互动方式，感受古代文人武将的风采
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {[
              { icon: '言', title: 'AI 对话', subtitle: 'AI Conversation', desc: '与历史人物进行实时AI对话，聆听他们以第一人称讲述故事、回答问题', color: '#D4A76A', tag: '文字 + 语音输入', charExample: '李白', status: '已上线', num: '01' },
              { icon: '吟', title: '诗词吟诵', subtitle: 'Poetry Recitation', desc: '聆听李白、杜甫、苏轼等文人亲口吟诵经典诗词，逐行呈现', color: '#C8A96E', tag: 'TTS 语音合成', charExample: '杜甫', status: '已上线', num: '02' },
              { icon: '武', title: '武艺展示', subtitle: 'Martial Arts', desc: '观看岳飞、霍去病等武将演示骑马射箭、刀法剑术', color: '#C84040', tag: 'AI 视频生成', charExample: '岳飞', status: '开发中', num: '03' },
              { icon: '艺', title: '数字人视频', subtitle: 'Digital Human Video', desc: '基于自研影像引擎生成高保真数字人表演视频，含音频与动作', color: '#7BA87B', tag: 'AI 影像生成', charExample: '关羽', status: '已上线', num: '04' },
            ].map((mode, i) => (
              <motion.div key={mode.title}
                className="relative p-6 md:p-8 rounded-2xl border overflow-hidden group cursor-pointer"
                style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))', borderColor: `${mode.color}25` }}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6, ease: PREMIUM_EASE }}
                whileHover={{ borderColor: `${mode.color}55`, y: -6, boxShadow: `0 12px 40px ${mode.color}15` }}
                onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}>
                {/* Top accent bar */}
                <div className="absolute top-0 left-6 right-6 h-[2px] rounded-b-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `linear-gradient(90deg, transparent, ${mode.color}60, transparent)` }} />
                {/* Background glow */}
                <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle, ${mode.color}15, transparent 70%)` }} />
                {/* Mode number with reveal */}
                <motion.div className="absolute top-4 right-5 text-[10px] font-mono tracking-wider"
                  style={{ color: mode.color }}
                  initial={{ opacity: 0, y: -8 }}
                  whileInView={{ opacity: 0.15, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}>
                  {mode.num}
                </motion.div>
                <div className="flex items-center justify-between mb-5">
                  <motion.div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl relative"
                    style={{ backgroundColor: `${mode.color}15`, border: `1px solid ${mode.color}30`, fontFamily: "'Ma Shan Zheng', cursive", color: mode.color }}
                    whileHover={{ scale: 1.08, rotate: [0, -3, 3, 0] }}
                    transition={{ duration: 0.4 }}>
                    {mode.icon}
                    {/* Pulse ring on hover */}
                    <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ boxShadow: `0 0 15px ${mode.color}25` }} />
                    {/* Animated outer ring */}
                    <motion.div className="absolute -inset-1.5 rounded-xl border opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ borderColor: `${mode.color}20` }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
                  </motion.div>
                  <motion.span className="text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{ backgroundColor: mode.status === '已上线' ? 'rgba(123,168,123,0.15)' : 'rgba(200,160,64,0.15)',
                      border: `1px solid ${mode.status === '已上线' ? 'rgba(123,168,123,0.35)' : 'rgba(200,160,64,0.35)'}`,
                      color: mode.status === '已上线' ? '#7BA87B' : '#C8A040',
                      fontFamily: "'LXGW WenKai', serif" }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.12, type: 'spring', stiffness: 300, damping: 20 }}>
                    <motion.div className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: mode.status === '已上线' ? '#7BA87B' : '#C8A040' }}
                      animate={mode.status === '已上线' ? { opacity: [0.6, 1, 0.6] } : { opacity: [0.4, 0.8, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} />
                    {mode.status}
                  </motion.span>
                </div>
                <h3 className="text-xl font-normal mb-1" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                  {mode.title}
                </h3>
                <div className="text-xs mb-4 tracking-wider" style={{ color: mode.color, fontFamily: "'LXGW WenKai', serif" }}>
                  {mode.subtitle}
                </div>
                <p className="text-sm text-[#E8E3D1]/45 leading-relaxed mb-5" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                  {mode.desc}
                </p>
                <div className="flex items-center justify-between">
                  <span className="inline-block text-[10px] px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: `${mode.color}10`, border: `1px solid ${mode.color}25`, color: `${mode.color}`, fontFamily: "'LXGW WenKai', serif" }}>
                    {mode.tag}
                  </span>
                  <span className="text-[10px] flex items-center gap-1"
                    style={{ color: '#E8E3D1', fontFamily: "'LXGW WenKai', serif" }}>
                    <span className="opacity-0 group-hover:opacity-60 transition-all duration-300">
                      试试 {mode.charExample}
                    </span>
                    <svg className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-all duration-300 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </span>
                </div>
                {/* Bottom accent glow line on hover */}
                <div className="absolute bottom-0 left-4 right-4 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `linear-gradient(90deg, transparent, ${mode.color}40, transparent)` }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <InkDivider />

      {/* ==================== TECH SECTION ==================== */}
      <section className="relative py-20 md:py-28 overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #120a05 0%, #0a0603 100%)' }}>
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <motion.div className="flex-1"
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.8, ease: PREMIUM_EASE }}>
              <div className="text-xs text-[#D4A76A]/60 tracking-[0.5em] uppercase mb-5"
                style={{ fontFamily: "'LXGW WenKai', serif" }}>技术支撑 · Technology</div>
              <h2 className="text-4xl md:text-5xl font-normal text-[#E8E3D1] mb-6 leading-tight"
                style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                {['A', 'I', '驱', '动'].map((ch, i) => (
                  <motion.span key={i} className="inline-block"
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.5, ease: PREMIUM_EASE }}>
                    {ch}
                  </motion.span>
                ))}
                <br />
                {['古', '今', '重', '生'].map((ch, i) => (
                  <motion.span key={i} className="inline-block"
                    style={{ color: '#D4A76A' }}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.5, ease: PREMIUM_EASE }}>
                    {ch}
                  </motion.span>
                ))}
              </h2>
              <p className="text-base text-[#E8E3D1]/50 leading-relaxed mb-8"
                style={{ fontFamily: "'LXGW WenKai', serif" }}>
                融合大语言模型、数字人生成、TTS语音合成、语音识别等前沿AI技术，将历史文献中的人物形象转化为可交互的数字生命。
              </p>

              <div className="space-y-5">
                {[
                  { label: 'LLM · 对话引擎', desc: '基于大语言模型驱动角色对话，每位人物拥有独立人格', pct: 92, icon: '言' },
                  { label: 'TTS · 语音合成', desc: '文字转语音朗读，诗词吟诵，让历史人物开口说话', pct: 88, icon: '声' },
                  { label: 'STT · 语音识别', desc: '支持语音输入，与数字人进行自然语音对话', pct: 82, icon: '听' },
                  { label: '数字人生成', desc: '自研影像引擎高保真视频生成，还原历史人物风采', pct: 85, icon: '像' },
                ].map((tech, i) => (
                  <motion.div key={tech.label} className="group/tech"
                    initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm text-[#E8E3D1]/70 flex items-center gap-2" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                        <span className="text-[10px] w-5 h-5 rounded flex items-center justify-center transition-colors duration-300 group-hover/tech:bg-[rgba(212,167,106,0.1)]"
                          style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#D4A76A', opacity: 0.4 }}>
                          {tech.icon}
                        </span>
                        {tech.label}
                      </span>
                      <motion.span className="text-xs font-mono" style={{ color: '#D4A76A', fontFamily: "'LXGW WenKai', serif" }}
                        initial={{ opacity: 0 }} whileInView={{ opacity: 0.6 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.8 + i * 0.1, duration: 0.4 }}>
                        {tech.pct}%
                      </motion.span>
                    </div>
                    <div className="relative h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
                      <motion.div className="h-full rounded-full relative"
                        style={{ background: 'linear-gradient(90deg, #7F3222, #D4A76A)' }}
                        initial={{ width: 0 }} whileInView={{ width: `${tech.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 1, ease: PREMIUM_EASE }}>
                        {/* Shimmer sweep on the bar */}
                        <motion.div className="absolute inset-0"
                          style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)' }}
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'linear', delay: 1 + i * 0.5 }} />
                        {/* Glowing end dot */}
                        <motion.div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: '#D4A76A', boxShadow: '0 0 8px #D4A76A80' }}
                          animate={{ opacity: [0.6, 1, 0.6] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} />
                      </motion.div>
                    </div>
                    <div className="text-[10px] text-[#E8E3D1]/25 mt-1 transition-colors duration-300 group-hover/tech:text-[#E8E3D1]/40"
                      style={{ fontFamily: "'LXGW WenKai', serif" }}>
                      {tech.desc}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div className="flex-1 flex justify-center"
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.8, ease: PREMIUM_EASE }}>
              <motion.div className="relative w-72 h-96 rounded-3xl overflow-hidden group/techcard"
                style={{ background: 'linear-gradient(135deg, #1a0e00, #2d1800)',
                  border: '1px solid rgba(212,167,106,0.25)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                  perspective: '800px' }}
                whileHover={{ rotateY: -5, rotateX: 3, boxShadow: '0 25px 70px rgba(0,0,0,0.7), 0 0 40px rgba(212,167,106,0.08)',
                  borderColor: 'rgba(212,167,106,0.4)' }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
                <div className="absolute inset-0">
                  <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
                    <defs><filter id="tech-blur"><feGaussianBlur stdDeviation="30" /></filter></defs>
                    <ellipse cx="200" cy="260" rx="160" ry="200" fill="#D4A76A" opacity="0.12" filter="url(#tech-blur)" />
                    <ellipse cx="100" cy="150" rx="80" ry="100" fill="#D4A76A" opacity="0.07" filter="url(#tech-blur)" />
                  </svg>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[160px] leading-none select-none"
                    style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#D4A76A', opacity: 0.08 }}>仙</span>
                </div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-[80%]">
                  <LiteraryFigureSVG color="#D4A76A" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#1a0e00] to-transparent" />
                <div className="absolute bottom-5 left-0 right-0 text-center transition-transform duration-300 group-hover/techcard:-translate-y-1">
                  <div className="text-2xl text-white font-normal mb-0.5" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                    李白
                  </div>
                  <div className="text-xs text-[#D4A76A]/70 tracking-widest transition-all duration-300 group-hover/techcard:tracking-[0.25em] group-hover/techcard:text-[#D4A76A]/90"
                    style={{ fontFamily: "'LXGW WenKai', serif" }}>
                    诗仙 · Tang Dynasty
                  </div>
                </div>
                {/* Floating particles */}
                {[
                  { x: 30, y: 80, size: 4, delay: 0, dur: 4 },
                  { x: 240, y: 120, size: 3, delay: 1.2, dur: 3.5 },
                  { x: 60, y: 300, size: 5, delay: 0.8, dur: 5 },
                  { x: 200, y: 50, size: 3, delay: 2, dur: 3.8 },
                  { x: 140, y: 200, size: 4, delay: 0.5, dur: 4.2 },
                ].map((p, i) => (
                  <motion.div key={i} className="absolute rounded-full"
                    style={{ left: p.x, top: p.y, width: p.size, height: p.size, backgroundColor: '#D4A76A' }}
                    animate={{ y: [0, -20, 0], opacity: [0.15, 0.5, 0.15], scale: [1, 1.3, 1] }}
                    transition={{ duration: p.dur, repeat: Infinity, delay: p.delay, ease: 'easeInOut' }} />
                ))}
                <motion.div className="absolute top-4 right-4 w-10 h-10 rounded-full border"
                  style={{ borderColor: 'rgba(212,167,106,0.4)' }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.3, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
                {/* Scan line */}
                <motion.div className="absolute left-0 right-0 h-[1px]"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.3), transparent)' }}
                  animate={{ top: ['0%', '100%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }} />
                {/* Corner tech brackets */}
                {[
                  { top: 8, left: 8, bT: true, bL: true },
                  { top: 8, right: 8, bT: true, bR: true },
                  { bottom: 8, left: 8, bB: true, bL: true },
                  { bottom: 8, right: 8, bB: true, bR: true },
                ].map((pos, i) => (
                  <motion.div key={`bracket-${i}`} className="absolute w-4 h-4"
                    style={{
                      ...Object.fromEntries(Object.entries(pos).filter(([k]) => ['top', 'left', 'right', 'bottom'].includes(k))),
                      borderTop: pos.bT ? '1px solid rgba(212,167,106,0.3)' : 'none',
                      borderBottom: pos.bB ? '1px solid rgba(212,167,106,0.3)' : 'none',
                      borderLeft: pos.bL ? '1px solid rgba(212,167,106,0.3)' : 'none',
                      borderRight: pos.bR ? '1px solid rgba(212,167,106,0.3)' : 'none',
                    }}
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }}
                  />
                ))}
                {/* Digital readout overlay */}
                <div className="absolute top-3 left-3 text-[8px] font-mono tracking-wider opacity-20"
                  style={{ color: '#D4A76A' }}>
                  <div>SYS.OK</div>
                  <motion.div
                    animate={{ opacity: [0.2, 1, 1, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'steps(1)', times: [0, 0.1, 0.7, 1] }}>
                    AI_READY
                  </motion.div>
                </div>
                {/* Bottom-right version tag */}
                <motion.div className="absolute bottom-3 right-3 text-[7px] font-mono tracking-widest opacity-10"
                  style={{ color: '#D4A76A' }}
                  animate={{ opacity: [0.06, 0.15, 0.06] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
                  v2.1.0
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== BOTTOM CTA ==================== */}
      <section className="relative py-16 md:py-24 text-center overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #0a0603 0%, #0d0805 50%, #0a0603 100%)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.15), transparent)' }} />
          {/* Central radial glow */}
          <motion.div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[300px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(212,167,106,0.04), transparent 70%)' }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        </div>
        <motion.div className="max-w-2xl mx-auto px-6"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.8, ease: PREMIUM_EASE }}>
          <div className="flex items-center justify-center gap-2 md:gap-3 mb-4 select-none relative">
            {/* Brush stroke underline */}
            <motion.svg viewBox="0 0 300 12" className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-48 md:w-64"
              preserveAspectRatio="none"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              transition={{ delay: 0.8, duration: 0.5 }}>
              <motion.path d="M10 6 Q75 2 150 6 Q225 10 290 6"
                stroke="rgba(212,167,106,0.2)" strokeWidth="2" fill="none" strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 1.2, ease: 'easeInOut' }} />
            </motion.svg>
            {['古', '今', '重', '逢'].map((ch, i) => (
              <motion.span key={ch}
                className="text-5xl md:text-7xl font-normal"
                style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1', opacity: 0.1 }}
                initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
                whileInView={{ opacity: 0.12, y: 0, filter: 'blur(0px)' }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6, ease: PREMIUM_EASE }}
                whileHover={{ opacity: 0.45, scale: 1.1, textShadow: '0 0 30px rgba(212,167,106,0.3)', transition: { duration: 0.2 } }}
              >
                {ch}
              </motion.span>
            ))}
          </div>
          <p className="text-sm text-[#E8E3D1]/40 mb-6 tracking-[0.15em]"
            style={{ fontFamily: "'LXGW WenKai', serif" }}>
            十位历史人物，等待与您跨越时空的对话
          </p>
          {/* Mini character avatar parade */}
          <motion.div className="flex items-center justify-center gap-2 mb-8"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.8 }}>
            {CHARACTERS.slice(0, 6).map((c, i) => (
              <motion.div key={c.id}
                className="relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer group/av"
                style={{ backgroundColor: `${c.accentColor}12`, border: `1px solid ${c.accentColor}20` }}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 + i * 0.08, duration: 0.4, type: 'spring', stiffness: 200 }}
                whileHover={{ scale: 1.25, borderColor: `${c.accentColor}60`, backgroundColor: `${c.accentColor}25`,
                  boxShadow: `0 0 16px ${c.accentColor}20` }}
                onClick={() => handleCharClick(c)}>
                <span className="text-[11px]" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: c.accentColor }}>
                  {c.representChar}
                </span>
                {/* Hover name tooltip */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md whitespace-nowrap opacity-0 group-hover/av:opacity-100 transition-all duration-200 scale-90 group-hover/av:scale-100 pointer-events-none"
                  style={{ backgroundColor: 'rgba(0,0,0,0.85)', border: `1px solid ${c.accentColor}30` }}>
                  <span className="text-[9px]" style={{ color: c.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                    {c.name}
                  </span>
                </div>
              </motion.div>
            ))}
            <motion.span className="text-[10px] text-[#E8E3D1]/20 ml-1 cursor-pointer"
              style={{ fontFamily: "'LXGW WenKai', serif" }}
              whileHover={{ color: 'rgba(212,167,106,0.5)' }}
              onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}>
              +{CHARACTERS.length - 6}
            </motion.span>
          </motion.div>
          <motion.button type="button"
            className="group/bcta px-10 py-3.5 rounded-full text-sm tracking-[0.2em] relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #7F3222, #C85840)', color: '#E8E3D1',
              fontFamily: "'LXGW WenKai', serif", boxShadow: '0 6px 25px rgba(127,50,34,0.3)' }}
            onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            whileHover={{ scale: 1.04, y: -2, boxShadow: '0 12px 40px rgba(127,50,34,0.5), 0 0 0 1px rgba(212,167,106,0.15)' }}
            whileTap={{ scale: 0.97 }}>
            <motion.div className="absolute inset-0 rounded-full pointer-events-none"
              animate={{ boxShadow: ['inset 0 0 0 1px rgba(212,167,106,0)', 'inset 0 0 0 1px rgba(212,167,106,0.2)', 'inset 0 0 0 1px rgba(212,167,106,0)'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
            <span className="relative z-10 flex items-center gap-1.5">
              <motion.span className="inline-block text-[0.85em] opacity-50 group-hover/bcta:opacity-100 transition-opacity"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                {'↑'}
              </motion.span>
              回到顶部 · 开始探索
            </span>
            <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
            <div className="absolute inset-0 rounded-full bg-gradient-to-t from-white/0 to-white/5 opacity-0 group-hover/bcta:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </motion.button>
        </motion.div>
      </section>

      {/* Page watermark seal */}
      <div className="relative py-8 flex items-center justify-center"
        style={{ background: '#0a0603' }}>
        <motion.div className="flex items-center gap-4"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 1 }}>
          <motion.div className="h-px w-20 sm:w-32"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(212,167,106,0.1))' }}
            initial={{ scaleX: 0, transformOrigin: 'right' }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }} />
          <motion.div className="w-10 h-10 rounded-md flex items-center justify-center border"
            style={{ borderColor: 'rgba(212,167,106,0.15)', transform: 'rotate(-6deg)' }}
            initial={{ opacity: 0, scale: 0, rotate: -30 }}
            whileInView={{ opacity: 0.2, scale: 1, rotate: -6 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.5 }}
            whileHover={{ opacity: 0.5, scale: 1.15, boxShadow: '0 0 20px rgba(212,167,106,0.1)' }}>
            <span className="text-lg" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#D4A76A' }}>韵</span>
          </motion.div>
          <motion.div className="h-px w-20 sm:w-32"
            style={{ background: 'linear-gradient(90deg, rgba(212,167,106,0.1), transparent)' }}
            initial={{ scaleX: 0, transformOrigin: 'left' }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3 }} />
        </motion.div>
      </div>

      {/* Floating scroll-to-top + scroll progress */}
      <ScrollProgressBar />
      <ScrollToTopFab />

      <Footer />

      {/* Overlays */}
      <AnimatePresence>
        {overlayChar && (
          <Suspense fallback={null}>
            <DigitalHumanDemoOverlay characterId={overlayChar.id}
              onClose={() => setOverlayChar(null)}
              onGenerateVideo={() => { dhState.recordVideoGeneration(overlayChar.id); setVideoOverlayChar(overlayChar); }} />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {videoOverlayChar && (
          <Suspense fallback={null}>
            <DigitalHumanVideoOverlay characterId={videoOverlayChar.id}
              characterName={videoOverlayChar.name} characterTitle={videoOverlayChar.title}
              dynasty={videoOverlayChar.dynasty} quote={videoOverlayChar.quote}
              accentColor={videoOverlayChar.accentColor} bgGradient={videoOverlayChar.bgGradient}
              representChar={videoOverlayChar.representChar}
              onClose={() => setVideoOverlayChar(null)} />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
}
