import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useLocation } from 'wouter';
import StickyHeader from '@/components/StickyHeader';
import MobileMenu from '@/components/MobileMenu';
import Footer from '@/components/layout/Footer';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useDigitalHumanState } from '@/hooks/useDigitalHumanState';
import {
  CHARACTERS,
  ACTIVITY_COLORS,
  type Character,
} from '@/data/characters';
import { CharacterSilhouette } from '@/components/digital-human/CharacterSilhouettes';

const CharacterChat = lazy(() => import('@/components/digital-human/CharacterChat'));
const PoetryReciter = lazy(() => import('@/components/digital-human/PoetryReciter'));
const DigitalHumanVideoOverlay = lazy(() => import('@/components/DigitalHumanVideoOverlay'));
const DigitalHumanDemoOverlay = lazy(() => import('@/components/DigitalHumanDemoOverlay'));

type TabKey = 'overview' | 'chat' | 'poetry';

const PREMIUM_EASE = [0.5, 0, 0.3, 1] as const;

function LoadingSpinner({ color }: { color: string }) {
  return (
    <div className="flex items-center justify-center py-20">
      <motion.div className="w-8 h-8 rounded-full border-2 border-t-transparent"
        style={{ borderColor: `${color}40`, borderTopColor: 'transparent' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
    </div>
  );
}

export default function DigitalHumanCharacterPage() {
  const params = useParams<{ characterId: string }>();
  const [, navigate] = useLocation();
  const dhState = useDigitalHumanState();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [overlayChar, setOverlayChar] = useState<Character | null>(null);
  const [videoOverlayChar, setVideoOverlayChar] = useState<Character | null>(null);

  const char = useMemo(() => CHARACTERS.find(c => c.id === params.characterId), [params.characterId]);

  useDocumentTitle(char ? `${char.name} · ${char.title} - 数字人` : '数字人');

  // Record view on mount
  useEffect(() => {
    if (char) dhState.recordCharacterView(char.id);
  }, [char?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Navigate to list if character not found
  if (!char) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0603', color: '#E8E3D1' }}>
        <div className="text-center">
          <div className="text-6xl mb-4" style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>?</div>
          <p className="text-[#E8E3D1]/60 mb-6" style={{ fontFamily: "'LXGW WenKai', serif" }}>
            未找到该历史人物
          </p>
          <button type="button" onClick={() => navigate('/digital-human')}
            className="px-6 py-2.5 rounded-full text-sm tracking-wider"
            style={{ background: 'linear-gradient(135deg, #7F3222, #C85840)', color: '#E8E3D1', fontFamily: "'LXGW WenKai', serif" }}>
            返回人物列表
          </button>
        </div>
      </div>
    );
  }

  // Get adjacent characters for prev/next navigation
  const charIndex = CHARACTERS.findIndex(c => c.id === char.id);
  const prevChar = CHARACTERS[(charIndex - 1 + CHARACTERS.length) % CHARACTERS.length];
  const nextChar = CHARACTERS[(charIndex + 1) % CHARACTERS.length];

  // Related characters (same dynasty or category)
  const relatedChars = CHARACTERS
    .filter(c => c.id !== char.id && (c.dynasty === char.dynasty || c.category === char.category))
    .slice(0, 4);

  const tabs: { key: TabKey; label: string; icon: string }[] = [
    { key: 'overview', label: '概览', icon: '览' },
    { key: 'chat', label: '对话', icon: '言' },
    { key: 'poetry', label: '吟诵', icon: '诗' },
  ];

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#0a0603', color: '#E8E3D1' }}>
      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="dark" title={char.name} />
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* Hero section with character info */}
      <section className="relative pt-20 pb-8 overflow-hidden"
        style={{ background: char.bgGradient }}>
        {/* Background ink glow */}
        <div className="absolute inset-0 pointer-events-none">
          <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            <defs><filter id="char-blur"><feGaussianBlur stdDeviation="50" /></filter></defs>
            <ellipse cx="650" cy="200" rx="250" ry="300" fill={char.accentColor} opacity="0.08" filter="url(#char-blur)" />
            <ellipse cx="150" cy="100" rx="150" ry="200" fill={char.accentColor} opacity="0.05" filter="url(#char-blur)" />
          </svg>
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div key={i} className="absolute rounded-full"
              style={{
                left: `${10 + (i * 15) % 80}%`, top: `${15 + (i * 20) % 70}%`,
                width: 2 + (i % 3), height: 2 + (i % 3), backgroundColor: char.accentColor,
              }}
              animate={{ y: [0, -15 - (i % 10), 0], opacity: [0.08, 0.25, 0.08] }}
              transition={{ duration: 4 + (i % 4), repeat: Infinity, delay: i * 0.7, ease: 'easeInOut' }} />
          ))}
        </div>

        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 relative z-10">
          {/* Back button + nav */}
          <motion.div className="flex items-center justify-between mb-8"
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}>
            <button type="button" onClick={() => navigate('/digital-human')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm tracking-wider group"
              style={{ backgroundColor: 'rgba(0,0,0,0.3)', border: `1px solid ${char.accentColor}25`,
                color: `${char.accentColor}`, fontFamily: "'LXGW WenKai', serif" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className="transition-transform group-hover:-translate-x-1">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              返回人物列表
            </button>
            <div className="flex items-center gap-2">
              <motion.button type="button" onClick={() => navigate(`/digital-human/${prevChar.id}`)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(0,0,0,0.3)', border: `1px solid ${char.accentColor}25` }}
                whileHover={{ scale: 1.1, backgroundColor: `${char.accentColor}20` }}
                whileTap={{ scale: 0.9 }}
                title={`上一位: ${prevChar.name}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={char.accentColor} strokeWidth="2">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </motion.button>
              <motion.button type="button" onClick={() => navigate(`/digital-human/${nextChar.id}`)}
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'rgba(0,0,0,0.3)', border: `1px solid ${char.accentColor}25` }}
                whileHover={{ scale: 1.1, backgroundColor: `${char.accentColor}20` }}
                whileTap={{ scale: 0.9 }}
                title={`下一位: ${nextChar.name}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={char.accentColor} strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </motion.button>
            </div>
          </motion.div>

          {/* Character info */}
          <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
            {/* Left: Portrait silhouette + Name */}
            <motion.div className="flex-shrink-0"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: PREMIUM_EASE }}>
              {/* Character silhouette */}
              <div className="relative w-36 h-48 md:w-44 md:h-56 mx-auto md:mx-0 mb-4 rounded-2xl overflow-hidden"
                style={{ background: char.bgGradient, border: `1px solid ${char.accentColor}25` }}>
                <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
                  style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>
                  <span className="text-[100px] md:text-[120px] leading-none" style={{ color: char.accentColor, opacity: 0.06 }}>
                    {char.representChar}
                  </span>
                </div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                  <CharacterSilhouette name={char.name} color={char.accentColor} size={160} />
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="flex items-end gap-4 mb-4">
                <div className="w-12 h-12 rounded-full border flex items-center justify-center"
                  style={{ borderColor: `${char.accentColor}40`, backgroundColor: 'rgba(0,0,0,0.3)' }}>
                  <span className="text-lg" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor }}>
                    {char.representChar}
                  </span>
                </div>
                <div>
                  <h1 className="text-5xl md:text-6xl font-normal leading-none"
                    style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                    {char.name}
                  </h1>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-sm tracking-wider" style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                      {char.title}
                    </span>
                    <span className="text-xs text-[#E8E3D1]/30">|</span>
                    <span className="text-xs text-[#E8E3D1]/50" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                      {char.dynasty} · {char.years}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right: Description and quote */}
            <motion.div className="flex-1 min-w-0"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: PREMIUM_EASE }}>
              <p className="text-base text-[#E8E3D1]/60 leading-relaxed mb-4"
                style={{ fontFamily: "'LXGW WenKai', serif" }}>
                {char.longDesc}
              </p>
              <div className="pl-4 py-2" style={{ borderLeft: `2px solid ${char.accentColor}40` }}>
                <p className="text-sm italic" style={{ color: `${char.accentColor}90`, fontFamily: "'LXGW WenKai', serif" }}>
                  "{char.quote}"
                </p>
              </div>

              {/* Activities */}
              <div className="flex flex-wrap gap-2 mt-5">
                {char.activities.map((act) => (
                  <motion.span key={act.name}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
                    style={{
                      backgroundColor: `${ACTIVITY_COLORS[act.type]}12`,
                      border: `1px solid ${ACTIVITY_COLORS[act.type]}25`,
                      color: ACTIVITY_COLORS[act.type],
                      fontFamily: "'LXGW WenKai', serif",
                    }}
                    whileHover={{ scale: 1.05, backgroundColor: `${ACTIVITY_COLORS[act.type]}20` }}
                    onClick={() => dhState.recordActivity(char.id, act.name)}>
                    <span style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>{act.icon}</span>
                    {act.name}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Wake button */}
          <motion.div className="mt-8 flex items-center gap-4"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}>
            <motion.button type="button"
              className="px-8 py-3 rounded-full text-sm tracking-[0.2em] relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${char.accentColor}CC, ${char.accentColor})`,
                color: '#0a0603', fontFamily: "'LXGW WenKai', serif",
                boxShadow: `0 6px 25px ${char.accentColor}35`,
              }}
              onClick={() => { setOverlayChar(char); dhState.recordDemoView(char.id); }}
              whileHover={{ scale: 1.04, y: -2, boxShadow: `0 12px 40px ${char.accentColor}50` }}
              whileTap={{ scale: 0.97 }}>
              <span className="relative z-10 font-medium">唤醒 {char.name}</span>
              <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
            </motion.button>
            <span className="text-xs text-[#E8E3D1]/30" style={{ fontFamily: "'LXGW WenKai', serif" }}>
              AI 数字人视频生成
            </span>
          </motion.div>
        </div>

        {/* Bottom accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${char.accentColor}30, transparent)` }} />
      </section>

      {/* Tab navigation */}
      <section className="sticky top-16 z-30" style={{ backgroundColor: '#0a0603', borderBottom: `1px solid ${char.accentColor}15` }}>
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-3">
          <div className="flex items-center gap-1 p-1 rounded-xl w-fit"
            style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: `1px solid ${char.accentColor}15` }}>
            {tabs.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button type="button" key={tab.key} onClick={() => setActiveTab(tab.key)}
                  className="relative px-5 py-2.5 rounded-lg text-sm tracking-wider transition-all duration-300"
                  style={{ fontFamily: "'LXGW WenKai', serif", color: isActive ? '#E8E3D1' : 'rgba(232,227,209,0.4)' }}>
                  {isActive && (
                    <motion.div layoutId="char-tab-bg" className="absolute inset-0 rounded-lg"
                      style={{ backgroundColor: `${char.accentColor}25`, border: `1px solid ${char.accentColor}40`,
                        boxShadow: `0 0 12px ${char.accentColor}15` }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span style={{ fontFamily: "'Ma Shan Zheng', cursive" }}>{tab.icon}</span>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tab content */}
      <section className="relative" style={{ background: 'linear-gradient(180deg, #0a0603 0%, #0f0906 100%)', minHeight: '60vh' }}>
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div key="overview"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: PREMIUM_EASE }}>

                {/* Poems preview */}
                {char.poems.length > 0 && (
                  <div className="mb-10">
                    <h3 className="text-2xl font-normal mb-6"
                      style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                      代表诗词
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {char.poems.slice(0, 4).map((poem, pi) => (
                        <motion.div key={poem.title}
                          className="p-5 rounded-2xl cursor-pointer group"
                          style={{
                            background: 'rgba(255,255,255,0.02)',
                            border: `1px solid ${char.accentColor}15`,
                          }}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: pi * 0.08, duration: 0.4 }}
                          whileHover={{ borderColor: `${char.accentColor}40`, backgroundColor: `${char.accentColor}08` }}
                          onClick={() => setActiveTab('poetry')}>
                          <h4 className="text-base mb-3 flex items-center gap-2"
                            style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor }}>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ backgroundColor: `${char.accentColor}15`, border: `1px solid ${char.accentColor}25` }}>
                              {char.dynasty}
                            </span>
                            {poem.title}
                          </h4>
                          <div className="space-y-1">
                            {poem.lines.slice(0, 4).map((line, li) => (
                              <p key={li} className="text-sm text-[#E8E3D1]/45"
                                style={{ fontFamily: "'LXGW WenKai', serif" }}>
                                {line}
                              </p>
                            ))}
                            {poem.lines.length > 4 && (
                              <p className="text-xs text-[#E8E3D1]/25 mt-2" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                                ......
                              </p>
                            )}
                          </div>
                          <div className="mt-3 text-[10px] opacity-0 group-hover:opacity-60 transition-opacity"
                            style={{ color: char.accentColor, fontFamily: "'LXGW WenKai', serif" }}>
                            点击进入吟诵模式 {'-->'}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick actions */}
                <div className="mb-10">
                  <h3 className="text-2xl font-normal mb-6"
                    style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                    互动方式
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { key: 'chat' as TabKey, icon: '言', title: 'AI 对话', desc: `与${char.name}进行跨越时空的对话`, color: '#D4A76A' },
                      { key: 'poetry' as TabKey, icon: '诗', title: '诗词吟诵', desc: `聆听${char.name}吟诵经典诗词`, color: '#C8A96E' },
                      { key: 'wake' as const, icon: '像', title: '唤醒数字人', desc: `生成${char.name}的数字人视频`, color: '#7BA87B' },
                    ].map((mode, i) => (
                      <motion.button type="button" key={mode.title}
                        className="p-5 rounded-2xl text-left group border transition-all"
                        style={{ background: 'rgba(255,255,255,0.02)', borderColor: `${mode.color}15` }}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                        whileHover={{ borderColor: `${mode.color}50`, y: -4, boxShadow: `0 8px 30px ${mode.color}12` }}
                        onClick={() => {
                          if (mode.key === 'wake') {
                            setOverlayChar(char);
                            dhState.recordDemoView(char.id);
                          } else {
                            setActiveTab(mode.key);
                          }
                        }}>
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-3"
                          style={{ backgroundColor: `${mode.color}15`, border: `1px solid ${mode.color}30`,
                            fontFamily: "'Ma Shan Zheng', cursive", color: mode.color }}>
                          {mode.icon}
                        </div>
                        <h4 className="text-base font-normal mb-1"
                          style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                          {mode.title}
                        </h4>
                        <p className="text-xs text-[#E8E3D1]/40" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                          {mode.desc}
                        </p>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Related characters */}
                {relatedChars.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <h3 className="text-xl font-normal"
                        style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                        相关人物
                      </h3>
                      <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${char.accentColor}15, transparent)` }} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {relatedChars.map((rc, ri) => (
                        <motion.button type="button" key={rc.id}
                          className="p-4 rounded-xl text-left group border transition-all"
                          style={{ background: 'rgba(255,255,255,0.02)', borderColor: `${rc.accentColor}15` }}
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + ri * 0.06, duration: 0.4 }}
                          whileHover={{ borderColor: `${rc.accentColor}40`, y: -3, boxShadow: `0 6px 20px ${rc.accentColor}10` }}
                          onClick={() => navigate(`/digital-human/${rc.id}`)}>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center border overflow-hidden"
                              style={{ borderColor: `${rc.accentColor}40`, backgroundColor: `${rc.accentColor}10` }}>
                              <CharacterSilhouette name={rc.name} color={rc.accentColor} size={32} />
                            </div>
                            <div>
                              <div className="text-base" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                                {rc.name}
                              </div>
                              <div className="text-[10px] text-[#E8E3D1]/35" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                                {rc.dynasty} · {rc.title}
                              </div>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'chat' && (
              <motion.div key="chat"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: PREMIUM_EASE }}>
                <Suspense fallback={<LoadingSpinner color={char.accentColor} />}>
                  <CharacterChat character={char} onClose={() => setActiveTab('overview')} />
                </Suspense>
              </motion.div>
            )}

            {activeTab === 'poetry' && (
              <motion.div key="poetry"
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: PREMIUM_EASE }}>
                {char.poems.length > 0 ? (
                  <Suspense fallback={<LoadingSpinner color={char.accentColor} />}>
                    <PoetryReciter character={char} onClose={() => setActiveTab('overview')} />
                  </Suspense>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                      style={{ backgroundColor: `${char.accentColor}10`, border: `1px solid ${char.accentColor}20` }}>
                      <span className="text-3xl" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: char.accentColor }}>
                        {char.representChar}
                      </span>
                    </div>
                    <p className="text-lg mb-2" style={{ fontFamily: "'Ma Shan Zheng', cursive", color: '#E8E3D1' }}>
                      {char.name}以武功传世
                    </p>
                    <p className="text-sm text-[#E8E3D1]/40 max-w-md" style={{ fontFamily: "'LXGW WenKai', serif" }}>
                      {char.name}以赫赫战功闻名于世，虽无诗词传世，但其英勇事迹同样流传千古。
                      可通过「对话」功能与{char.name}畅谈其传奇经历。
                    </p>
                    <button type="button" onClick={() => setActiveTab('chat')}
                      className="mt-6 px-6 py-2.5 rounded-full text-sm tracking-wider"
                      style={{
                        background: `linear-gradient(135deg, ${char.accentColor}CC, ${char.accentColor})`,
                        color: '#0a0603', fontFamily: "'LXGW WenKai', serif",
                      }}>
                      与{char.name}对话
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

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
