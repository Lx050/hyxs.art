/**
 * PoetryReciter — Animated poetry recitation with TTS
 *
 * Displays poems with character-by-character reveal animation
 * synchronized with Web Speech TTS. Each line appears with
 * an ink-brush calligraphy effect.
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Character } from '@/data/characters';

const PREMIUM_EASE = [0.5, 0, 0.3, 1] as const;

interface Poem {
  title: string;
  lines: string[];
}

function SpeakingWave({ color }: { color: string }) {
  return (
    <div className="flex items-center gap-[3px] h-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full"
          style={{ backgroundColor: color }}
          animate={{ height: [6, 16, 6] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.08, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// Decorative ink-wash circles floating in background
function InkWashAmbient({ color }: { color: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Paper texture noise overlay */}
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 20% 30%, ${color}04 0%, transparent 50%), radial-gradient(circle at 80% 70%, ${color}03 0%, transparent 40%)`,
      }} />
      {[
        { x: '10%', y: '20%', size: 120, delay: 0, dur: 8 },
        { x: '80%', y: '60%', size: 80, delay: 2, dur: 6 },
        { x: '50%', y: '80%', size: 100, delay: 4, dur: 7 },
        { x: '25%', y: '70%', size: 60, delay: 1, dur: 9 },
        { x: '70%', y: '15%', size: 90, delay: 3, dur: 7.5 },
      ].map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: orb.x, top: orb.y,
            width: orb.size, height: orb.size,
            background: `radial-gradient(circle, ${color}0${6 + (i % 3)}  , transparent 70%)`,
            transform: 'translate(-50%, -50%)',
          }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3], x: [0, (i % 2 === 0 ? 8 : -8), 0] }}
          transition={{ duration: orb.dur, repeat: Infinity, delay: orb.delay, ease: 'easeInOut' }}
        />
      ))}
      {/* Corner accent gradients */}
      <div className="absolute top-0 right-0 w-32 h-32" style={{
        background: `radial-gradient(circle at 100% 0%, ${color}06, transparent 70%)`,
      }} />
      <div className="absolute bottom-0 left-0 w-40 h-40" style={{
        background: `radial-gradient(circle at 0% 100%, ${color}05, transparent 70%)`,
      }} />
    </div>
  );
}

export default function PoetryReciter({
  character,
  onClose,
}: {
  character: Character;
  onClose: () => void;
}) {
  const poems = character.poems;
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(poems[0] || null);
  const [revealedLines, setRevealedLines] = useState<number>(0);
  const [isReciting, setIsReciting] = useState(false);
  const [currentLineIdx, setCurrentLineIdx] = useState(-1);
  const [showCompletion, setShowCompletion] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const stopReciting = useCallback(() => {
    window.speechSynthesis?.cancel();
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsReciting(false);
    setCurrentLineIdx(-1);
  }, []);

  const startReciting = useCallback(() => {
    if (!selectedPoem || !('speechSynthesis' in window)) return;

    stopReciting();
    setRevealedLines(0);
    setIsReciting(true);

    const lines = selectedPoem.lines;
    let lineIdx = 0;

    const speakLine = () => {
      if (lineIdx >= lines.length) {
        setIsReciting(false);
        setCurrentLineIdx(-1);
        setShowCompletion(true);
        setTimeout(() => setShowCompletion(false), 3000);
        return;
      }

      setCurrentLineIdx(lineIdx);
      setRevealedLines(lineIdx + 1);

      const utterance = new SpeechSynthesisUtterance(lines[lineIdx]);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.7;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const zhVoice = voices.find(v => v.lang.startsWith('zh'));
      if (zhVoice) utterance.voice = zhVoice;

      utterance.onend = () => {
        lineIdx++;
        timerRef.current = setTimeout(speakLine, 600);
      };
      utterance.onerror = () => {
        lineIdx++;
        timerRef.current = setTimeout(speakLine, 600);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    speakLine();
  }, [selectedPoem, stopReciting]);

  const handlePoemSelect = (poem: Poem) => {
    stopReciting();
    setSelectedPoem(poem);
    setRevealedLines(0);
  };

  if (poems.length === 0) {
    return (
      <div
        className="p-8 rounded-2xl text-center"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: `1px solid ${character.accentColor}20`,
        }}
      >
        <span
          className="text-sm opacity-40"
          style={{ fontFamily: "'LXGW WenKai', serif", color: '#E8E3D1' }}
        >
          {character.name}暂无收录诗词
        </span>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.4, ease: PREMIUM_EASE }}
      className="rounded-3xl overflow-hidden relative"
      style={{
        background: 'linear-gradient(180deg, rgba(15,10,5,0.98), rgba(10,6,3,0.98))',
        border: `1px solid ${character.accentColor}25`,
        boxShadow: `0 20px 60px rgba(0,0,0,0.6), inset 0 1px 0 ${character.accentColor}10`,
      }}
    >
      <InkWashAmbient color={character.accentColor} />

      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 relative z-10"
        style={{ borderBottom: `1px solid ${character.accentColor}15` }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${character.accentColor}12`, border: `1px solid ${character.accentColor}25` }}>
            <span
              className="text-lg"
              style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor }}
            >
              {character.representChar}
            </span>
          </div>
          <div>
            <h3
              className="text-base font-normal"
              style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}
            >
              {character.name} · 诗词吟诵
            </h3>
            <span
              className="text-[10px] opacity-35"
              style={{ fontFamily: "'LXGW WenKai', serif", color: '#E8E3D1' }}
            >
              点击播放，聆听千年诗韵
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isReciting && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 px-3 py-1 rounded-full"
              style={{ backgroundColor: `${character.accentColor}15`, border: `1px solid ${character.accentColor}30` }}>
              <motion.div className="w-2 h-2 rounded-full"
                style={{ backgroundColor: character.accentColor }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }} />
              <span className="text-[10px]" style={{ color: character.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                吟诵中
              </span>
            </motion.div>
          )}
          {/* Poem count badge */}
          <span className="text-[9px] px-2 py-0.5 rounded-full hidden sm:inline-block"
            style={{ backgroundColor: `${character.accentColor}10`, border: `1px solid ${character.accentColor}20`,
              color: character.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
            {poems.length}首
          </span>
          <button type="button" onClick={onClose} className="opacity-40 hover:opacity-80 transition-opacity">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8E3D1" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row relative z-10">
        {/* Poem selector sidebar */}
        <div
          className="lg:w-52 shrink-0 p-4 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible"
          style={{ borderRight: `1px solid ${character.accentColor}10` }}
        >
          <div className="text-[10px] text-[#E8E3D1]/25 tracking-[0.2em] uppercase mb-1 hidden lg:block"
            style={{ fontFamily: "'LXGW WenKai', serif" }}>
            诗词目录
          </div>
          {poems.map((poem, i) => {
            const isSelected = selectedPoem?.title === poem.title;
            return (
              <motion.button
                type="button"
                key={poem.title}
                onClick={() => handlePoemSelect(poem)}
                className="shrink-0 px-4 py-2.5 rounded-xl text-left transition-all relative overflow-hidden group/poem"
                style={{
                  backgroundColor: isSelected ? `${character.accentColor}15` : 'transparent',
                  border: `1px solid ${isSelected ? character.accentColor + '35' : 'transparent'}`,
                  opacity: isSelected ? 1 : 0.5,
                }}
                whileHover={{ opacity: 0.9, x: 3, backgroundColor: isSelected ? undefined : `${character.accentColor}08` }}
                transition={{ duration: 0.2 }}
              >
                {isSelected && (
                  <motion.div className="absolute left-0 top-0 bottom-0 w-[2px] rounded-full"
                    style={{ backgroundColor: character.accentColor }}
                    layoutId="poem-indicator"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                )}
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono shrink-0 hidden lg:inline"
                    style={{ color: `${character.accentColor}${isSelected ? '50' : '25'}` }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div
                    className="text-sm whitespace-nowrap"
                    style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}
                  >
                    {poem.title}
                  </div>
                </div>
                <div className="text-[10px] text-[#E8E3D1]/20 mt-0.5 lg:ml-6" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                  {poem.lines.length}句
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Poem display */}
        <div className="flex-1 p-6 md:p-8 min-h-[300px] flex flex-col relative">
          {selectedPoem && (
            <>
              {/* Decorative vertical line with recitation progress */}
              <div className="absolute left-6 top-4 bottom-4 w-[1px] hidden md:block"
                style={{ background: `linear-gradient(to bottom, transparent, ${character.accentColor}15, transparent)` }}>
                {isReciting && selectedPoem.lines.length > 0 && (
                  <motion.div className="absolute top-0 left-0 w-full rounded-full"
                    style={{ backgroundColor: character.accentColor, boxShadow: `0 0 6px ${character.accentColor}60` }}
                    initial={{ height: '0%' }}
                    animate={{ height: `${((currentLineIdx + 1) / selectedPoem.lines.length) * 100}%` }}
                    transition={{ duration: 0.6, ease: PREMIUM_EASE }} />
                )}
              </div>

              {/* Title with calligraphic flourish */}
              <motion.div className="text-center mb-8"
                key={selectedPoem.title}
                initial={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.5, ease: PREMIUM_EASE }}>
                <h4
                  className="text-3xl md:text-4xl font-normal mb-3 relative inline-block"
                  style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor }}
                >
                  {selectedPoem.title}
                  {/* Brush-stroke underline flourish */}
                  <motion.div className="absolute -bottom-1 left-[10%] right-[10%] h-[2px] rounded-full"
                    style={{ background: `linear-gradient(90deg, transparent, ${character.accentColor}60, ${character.accentColor}80, ${character.accentColor}60, transparent)` }}
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: PREMIUM_EASE }} />
                </h4>
                <div className="flex items-center justify-center gap-4 mt-1">
                  <motion.div className="h-[1px] w-12"
                    style={{ background: `linear-gradient(to right, transparent, ${character.accentColor}40)` }}
                    initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, delay: 0.4, ease: PREMIUM_EASE }} />
                  <span
                    className="text-xs opacity-40"
                    style={{ fontFamily: "'LXGW WenKai', serif", color: '#E8E3D1' }}
                  >
                    {character.dynasty} · {character.name}
                  </span>
                  <motion.div className="h-[1px] w-12"
                    style={{ background: `linear-gradient(to left, transparent, ${character.accentColor}40)` }}
                    initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, delay: 0.4, ease: PREMIUM_EASE }} />
                </div>
              </motion.div>

              {/* Lines */}
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <AnimatePresence mode="popLayout">
                  {selectedPoem.lines.map((line, i) => {
                    const isRevealed = i < revealedLines || !isReciting;
                    const isCurrent = i === currentLineIdx;

                    return (
                      <motion.div
                        key={`${selectedPoem.title}-${i}`}
                        initial={isReciting ? { opacity: 0, y: 20, scale: 0.92, filter: 'blur(4px)' } : false}
                        animate={isRevealed
                          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                          : { opacity: 0.12, y: 0, scale: 1, filter: 'blur(0px)' }}
                        transition={{ duration: 0.7, ease: PREMIUM_EASE }}
                        className="text-center relative flex items-center gap-4"
                      >
                        {/* Line number */}
                        <span className="text-[9px] font-mono w-4 text-right shrink-0 hidden md:block"
                          style={{ color: `${character.accentColor}${isRevealed ? '40' : '15'}`, transition: 'color 0.5s' }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {/* Highlight bar behind current line */}
                        {isCurrent && (
                          <motion.div
                            className="absolute -inset-x-6 -inset-y-1 rounded-lg -z-10"
                            style={{ background: `linear-gradient(90deg, transparent, ${character.accentColor}08, transparent)` }}
                            initial={{ opacity: 0, scaleX: 0.7 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            transition={{ duration: 0.4 }}
                          />
                        )}
                        <span
                          className="text-xl md:text-2xl tracking-[0.18em] transition-all duration-500"
                          style={{
                            fontFamily: "'Ma Shan Zheng', cursive",
                            color: isCurrent ? character.accentColor : '#E8E3D1',
                            textShadow: isCurrent
                              ? `0 0 25px ${character.accentColor}50, 0 0 50px ${character.accentColor}20`
                              : 'none',
                            opacity: isRevealed ? (isCurrent ? 1 : 0.6) : 0.12,
                          }}
                        >
                          {line}
                        </span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Progress dots */}
              {isReciting && (
                <div className="flex items-center justify-center gap-1.5 mt-4">
                  {selectedPoem.lines.map((_, i) => (
                    <motion.div key={i} className="rounded-full"
                      style={{
                        width: i === currentLineIdx ? 12 : 4,
                        height: 4,
                        backgroundColor: i <= currentLineIdx ? character.accentColor : '#E8E3D1',
                        opacity: i <= currentLineIdx ? 0.7 : 0.15,
                        borderRadius: 2,
                      }}
                      animate={{ width: i === currentLineIdx ? 12 : 4 }}
                      transition={{ duration: 0.3 }}
                    />
                  ))}
                </div>
              )}

              {/* Completion celebration */}
              <AnimatePresence>
                {showCompletion && (
                  <motion.div
                    className="flex flex-col items-center justify-center gap-3 mt-4"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    transition={{ duration: 0.5, ease: PREMIUM_EASE }}>
                    <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl"
                      style={{ backgroundColor: `${character.accentColor}12`, border: `1px solid ${character.accentColor}30` }}>
                      <motion.span className="text-lg"
                        style={{ fontFamily: "'Ma Shan Zheng', cursive", color: character.accentColor }}
                        animate={{ scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }}
                        transition={{ duration: 0.8, delay: 0.2 }}>
                        妙
                      </motion.span>
                      <span className="text-xs tracking-wider"
                        style={{ fontFamily: "'LXGW WenKai', serif", color: `${character.accentColor}cc` }}>
                        吟诵完毕
                      </span>
                    </div>
                    {/* Replay hint */}
                    <motion.button type="button" onClick={startReciting}
                      className="text-[10px] px-3 py-1 rounded-full"
                      style={{ border: `1px solid ${character.accentColor}25`, color: `${character.accentColor}80`,
                        fontFamily: "'LXGW WenKai', serif" }}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.3 }}
                      whileHover={{ scale: 1.05, borderColor: `${character.accentColor}50` }}>
                      再听一遍
                    </motion.button>
                    {/* Floating sparkle dots */}
                    {Array.from({ length: 8 }).map((_, i) => (
                      <motion.div key={i} className="absolute rounded-full"
                        style={{
                          width: 2 + (i % 2), height: 2 + (i % 2), backgroundColor: character.accentColor,
                          left: `${25 + (i * 7)}%`, top: '45%',
                        }}
                        initial={{ opacity: 0, y: 0 }}
                        animate={{ opacity: [0, 0.7, 0], y: -35 - i * 5, x: (i % 2 === 0 ? 18 : -18) }}
                        transition={{ duration: 1.4, delay: i * 0.08, ease: 'easeOut' }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Controls */}
              <div className="flex items-center justify-center gap-4 mt-6">
                <motion.button
                  type="button"
                  onClick={isReciting ? stopReciting : startReciting}
                  className="flex items-center gap-3 px-6 py-3 rounded-2xl transition-all relative overflow-hidden"
                  style={{
                    background: isReciting
                      ? `linear-gradient(135deg, ${character.accentColor}30, ${character.accentColor}15)`
                      : `linear-gradient(135deg, ${character.accentColor}20, ${character.accentColor}08)`,
                    border: `1px solid ${character.accentColor}${isReciting ? '60' : '35'}`,
                    color: character.accentColor,
                    fontFamily: "'LXGW WenKai', serif",
                  }}
                  animate={!isReciting ? {
                    boxShadow: [`0 0 0px ${character.accentColor}00`, `0 0 18px ${character.accentColor}20`, `0 0 0px ${character.accentColor}00`],
                  } : undefined}
                  transition={!isReciting ? { duration: 2.5, repeat: Infinity, ease: 'easeInOut' } : undefined}
                  whileHover={{ scale: 1.02, boxShadow: `0 4px 20px ${character.accentColor}25` }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isReciting ? (
                    <>
                      <SpeakingWave color={character.accentColor} />
                      <span className="text-sm tracking-wider">停止吟诵</span>
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill={character.accentColor}>
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      <span className="text-sm tracking-wider">开始吟诵</span>
                    </>
                  )}
                  {/* Shimmer */}
                  <motion.div className="absolute inset-0 pointer-events-none"
                    style={{ background: `linear-gradient(90deg, transparent, ${character.accentColor}10, transparent)` }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} />
                </motion.button>

                {/* Show all lines button */}
                {!isReciting && revealedLines < selectedPoem.lines.length && (
                  <motion.button
                    type="button"
                    onClick={() => setRevealedLines(selectedPoem.lines.length)}
                    className="text-xs px-4 py-2.5 rounded-xl transition-all"
                    style={{
                      border: `1px solid rgba(232,227,209,0.15)`,
                      color: '#E8E3D1',
                      fontFamily: "'LXGW WenKai', serif",
                      opacity: 0.5,
                    }}
                    whileHover={{ opacity: 0.8, borderColor: 'rgba(232,227,209,0.3)' }}
                  >
                    显示全文
                  </motion.button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
