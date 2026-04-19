/**
 * AnimatedMascots — Interactive cultural mascot characters for the login page.
 *
 * Four mascots themed around 画韵新生 character identities:
 * - 画 (Paint/Restorer): tall indigo-jade drop shape
 * - 韵 (Rhythm/Artist): medium vermillion square with rounded corners
 * - 新 (New/Innovator): wide teal-coral semicircle
 * - 生 (Life/Sage): small amber-gold cylinder
 *
 * Behaviors:
 * - Eyes track mouse position in real time
 * - Random independent blinks per character
 * - Lean toward form when user is typing email/name
 * - Look away when typing password (hidden)
 * - Peek when password is revealed, then guiltily look away
 */
import { useState, useEffect, useRef, useCallback, type CSSProperties } from 'react';

// ─── Pupil ────────────────────────────────────────────────

function Pupil({
  size = 10,
  maxDistance = 5,
  forceLookX,
  forceLookY,
}: {
  size?: number;
  maxDistance?: number;
  forceLookX?: number;
  forceLookY?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (forceLookX !== undefined && forceLookY !== undefined) {
      setOffset({ x: forceLookX, y: forceLookY });
      return;
    }

    const handleMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const clampedDist = Math.min(dist, maxDistance * 20);
      const angle = Math.atan2(dy, dx);
      const px = Math.cos(angle) * Math.min(clampedDist / 20 * maxDistance / maxDistance, maxDistance);
      const py = Math.sin(angle) * Math.min(clampedDist / 20 * maxDistance / maxDistance, maxDistance);
      setOffset({ x: px, y: py });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [maxDistance, forceLookX, forceLookY]);

  return (
    <div
      ref={ref}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: '#1a0e08',
        transform: `translate(${offset.x}px, ${offset.y}px)`,
        transition: 'transform 0.1s ease-out',
        flexShrink: 0,
      }}
    />
  );
}

// ─── EyeBall ──────────────────────────────────────────────

function EyeBall({
  size = 36,
  pupilSize = 12,
  maxDistance = 5,
  isBlinking = false,
  forceLookX,
  forceLookY,
}: {
  size?: number;
  pupilSize?: number;
  maxDistance?: number;
  isBlinking?: boolean;
  forceLookX?: number;
  forceLookY?: number;
}) {
  return (
    <div
      style={{
        width: size,
        height: isBlinking ? 3 : size,
        borderRadius: '50%',
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'height 0.12s ease-in-out',
        overflow: 'hidden',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)',
      }}
    >
      {!isBlinking && (
        <Pupil size={pupilSize} maxDistance={maxDistance} forceLookX={forceLookX} forceLookY={forceLookY} />
      )}
    </div>
  );
}

// ─── Blink Hook ───────────────────────────────────────────

function useBlink() {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const scheduleNext = () => {
      timeout = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleNext();
        }, 150);
      }, Math.random() * 4000 + 3000);
    };

    scheduleNext();
    return () => clearTimeout(timeout);
  }, []);

  return isBlinking;
}

// ─── Main Component ───────────────────────────────────────

export type MascotState = 'idle' | 'typing' | 'password-hidden' | 'password-visible';

interface AnimatedMascotsProps {
  state: MascotState;
  passwordLength: number;
}

export default function AnimatedMascots({ state, passwordLength }: AnimatedMascotsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Blinks
  const blink1 = useBlink();
  const blink2 = useBlink();

  // Peek state for password-visible mode
  const [isPeeking, setIsPeeking] = useState(false);

  useEffect(() => {
    if (state !== 'password-visible' || passwordLength === 0) {
      setIsPeeking(false);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    const schedulePeek = () => {
      timeout = setTimeout(() => {
        setIsPeeking(true);
        setTimeout(() => {
          setIsPeeking(false);
          schedulePeek();
        }, 800);
      }, Math.random() * 3000 + 2000);
    };

    schedulePeek();
    return () => clearTimeout(timeout);
  }, [state, passwordLength, isPeeking]);

  // Compute body transforms for each character based on state
  const getInkDropStyle = useCallback((): CSSProperties => {
    const base: CSSProperties = {
      position: 'absolute',
      bottom: 0,
      left: '8%',
      width: 130,
      height: state === 'typing' ? 320 : 280,
      borderRadius: '45% 45% 50% 50% / 30% 30% 50% 50%',
      background: 'linear-gradient(180deg, #2D4470 0%, #1B2A4A 60%, #0C1424 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: state === 'typing' ? 50 : 60,
      gap: 8,
      transformOrigin: 'bottom center',
      transform: state === 'typing'
        ? 'skewX(-10deg) translateX(30px)'
        : state === 'password-hidden'
          ? 'skewX(8deg) translateX(-15px)'
          : 'skewX(0deg)',
      transition: 'all 0.7s ease-in-out',
      boxShadow: '0 -8px 30px rgba(27,42,74,0.4), inset 0 4px 20px rgba(91,140,106,0.12)',
      zIndex: 4,
    };
    return base;
  }, [state]);

  const getSealStyle = useCallback((): CSSProperties => {
    return {
      position: 'absolute',
      bottom: 0,
      left: '33%',
      width: 100,
      height: state === 'typing' ? 240 : 210,
      borderRadius: '20% 20% 8% 8%',
      background: 'linear-gradient(180deg, #E06848 0%, #C84B31 50%, #A03820 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: state === 'typing' ? 35 : 45,
      gap: 6,
      transformOrigin: 'bottom center',
      transform: state === 'typing'
        ? 'skewX(-7deg) translateX(18px)'
        : state === 'password-hidden'
          ? 'skewX(6deg) translateX(-10px)'
          : 'skewX(0deg)',
      transition: 'all 0.7s ease-in-out',
      boxShadow: '0 -4px 20px rgba(200,75,49,0.3), inset 0 2px 12px rgba(232,184,75,0.15)',
      zIndex: 3,
    };
  }, [state]);

  const getBrushStyle = useCallback((): CSSProperties => {
    return {
      position: 'absolute',
      bottom: 0,
      right: '18%',
      width: 160,
      height: 150,
      borderRadius: '50% 50% 8% 8% / 70% 70% 8% 8%',
      background: 'linear-gradient(180deg, #5BC0C0 0%, #2A7B7B 50%, #1A5555 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 18,
      paddingBottom: 15,
      transformOrigin: 'bottom center',
      transform: state === 'typing'
        ? 'skewX(-4deg) translateX(10px)'
        : state === 'password-hidden'
          ? 'skewX(3deg)'
          : 'skewX(0deg)',
      transition: 'all 0.7s ease-in-out',
      boxShadow: '0 -4px 20px rgba(42,123,123,0.3), inset 0 2px 12px rgba(232,117,109,0.15)',
      zIndex: 2,
    };
  }, [state]);

  const getScrollStyle = useCallback((): CSSProperties => {
    return {
      position: 'absolute',
      bottom: 0,
      right: '2%',
      width: 90,
      height: 170,
      borderRadius: '50% 50% 12% 12% / 40% 40% 12% 12%',
      background: 'linear-gradient(180deg, #E0C08A 0%, #D4A76A 40%, #B8924F 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      paddingTop: 30,
      gap: 4,
      transformOrigin: 'bottom center',
      transform: state === 'typing'
        ? 'skewX(-3deg) translateX(5px)'
        : state === 'password-hidden'
          ? 'skewX(2deg)'
          : 'skewX(0deg)',
      transition: 'all 0.7s ease-in-out',
      boxShadow: '0 -4px 16px rgba(212,167,106,0.3), inset 0 2px 8px rgba(255,235,180,0.2)',
      zIndex: 1,
    };
  }, [state]);

  // Force-look directions based on state
  const getEyeForce = useCallback((charIndex: number): { x?: number; y?: number } => {
    if (state === 'password-hidden') {
      // Look away from form (to the left and up)
      return { x: -4, y: -3 };
    }
    if (state === 'password-visible') {
      if (isPeeking && charIndex <= 1) {
        // Peeking: look toward the password (right and slightly down)
        return { x: 4, y: 3 };
      }
      // Not peeking: look away
      return { x: -4, y: -4 };
    }
    // idle and typing: follow mouse naturally
    return {};
  }, [state, isPeeking]);

  // Decorative: seal character on the SealStamp body
  const sealChar = (
    <div
      style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        fontFamily: "'Ma Shan Zheng', cursive",
        fontSize: 28,
        color: 'rgba(255,255,255,0.2)',
        lineHeight: 1,
        pointerEvents: 'none',
      }}
    >
      韵
    </div>
  );

  // Decorative: smile on scroll
  const scrollSmile = (
    <div
      style={{
        width: 20,
        height: 10,
        borderBottom: '2.5px solid rgba(10,6,3,0.4)',
        borderRadius: '0 0 50% 50%',
        marginTop: 2,
      }}
    />
  );

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 340,
        overflow: 'hidden',
      }}
    >
      {/* 画 (Restorer) — tallest, leftmost, indigo-jade */}
      <div style={getInkDropStyle()}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <EyeBall
            size={38}
            pupilSize={14}
            maxDistance={6}
            isBlinking={blink1}
            forceLookX={getEyeForce(0).x}
            forceLookY={getEyeForce(0).y}
          />
          <EyeBall
            size={38}
            pupilSize={14}
            maxDistance={6}
            isBlinking={blink1}
            forceLookX={getEyeForce(0).x}
            forceLookY={getEyeForce(0).y}
          />
        </div>
        {/* Subtle gold highlight streak */}
        <div
          style={{
            position: 'absolute',
            top: 30,
            left: '15%',
            width: '30%',
            height: 60,
            background: 'linear-gradient(180deg, rgba(91,140,106,0.12), transparent)',
            borderRadius: '50%',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 韵 (Artist) — medium, vermillion-gold */}
      <div style={getSealStyle()}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <EyeBall
            size={30}
            pupilSize={11}
            maxDistance={5}
            isBlinking={blink2}
            forceLookX={getEyeForce(1).x}
            forceLookY={getEyeForce(1).y}
          />
          <EyeBall
            size={30}
            pupilSize={11}
            maxDistance={5}
            isBlinking={blink2}
            forceLookX={getEyeForce(1).x}
            forceLookY={getEyeForce(1).y}
          />
        </div>
        {sealChar}
      </div>

      {/* 新 (Innovator) — wide, teal-coral */}
      <div style={getBrushStyle()}>
        <Pupil
          size={16}
          maxDistance={4}
          forceLookX={getEyeForce(2).x}
          forceLookY={getEyeForce(2).y}
        />
        <Pupil
          size={16}
          maxDistance={4}
          forceLookX={getEyeForce(2).x}
          forceLookY={getEyeForce(2).y}
        />
      </div>

      {/* 生 (Sage) — small, amber-gold */}
      <div style={getScrollStyle()}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Pupil
            size={12}
            maxDistance={4}
            forceLookX={getEyeForce(3).x}
            forceLookY={getEyeForce(3).y}
          />
          <Pupil
            size={12}
            maxDistance={4}
            forceLookX={getEyeForce(3).x}
            forceLookY={getEyeForce(3).y}
          />
        </div>
        {scrollSmile}
        {/* Decorative horizontal lines on scroll body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10, width: '60%' }}>
          {[0.3, 0.5, 0.4, 0.35].map((w, i) => (
            <div
              key={i}
              style={{
                width: `${w * 100}%`,
                height: 1.5,
                backgroundColor: 'rgba(10,6,3,0.2)',
                borderRadius: 1,
                alignSelf: i % 2 === 0 ? 'flex-start' : 'flex-end',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
