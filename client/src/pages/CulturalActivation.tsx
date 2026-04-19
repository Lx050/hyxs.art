import asset1 from '@/assets/2672-651.webp';
import asset3 from '@/assets/I2686-122-8899-30891.svg';
import asset4 from '@/assets/I2661-597-466-116.svg';
import asset5 from '@/assets/I2661-600-466-136.svg';
import { useLocation } from 'wouter';
import MobileMenu from '@/components/MobileMenu';
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { InkBrushStroke, WavePattern, TornEdge, ArchitectureSilhouette, MistEffect, CloudDrift } from '@/components/decorative';
import { TiltCard } from '@/components/shared/TiltCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { InkDivider } from '@/components/shared/InkDivider';
import { ScrollToTopFab } from '@/components/shared/ScrollToTopFab';
import Footer from '@/components/layout/Footer';
import StickyHeader from '@/components/StickyHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const ACTIVATION_CARDS = [
  {
    title: '图像外推',
    icon: asset3,
    image: '/images/guohua/guohua-30.jpg',
    route: '/cultural-activation/image-outpainting',
    desc: '基于对比学习与 Transformer 的古画边缘延伸与画幅扩展',
  },
  {
    title: '多视角生成',
    icon: asset4,
    image: '/images/guohua/guohua-50.jpg',
    route: '/cultural-activation/multi-view',
    desc: '基于 AdaMPI 自适应多平面图像技术，从单张古画生成多视角漫游视频',
  },
  {
    title: '数字人互动',
    icon: asset4,
    image: '/images/bihua/bihua-90.jpg',
    route: '/digital-human',
    desc: '与历史人物AI数字人对话，沉浸式体验传统文化',
  },
  {
    title: '文物展览',
    icon: asset5,
    image: '/images/qingtong/qingtong-20.jpeg',
    route: '/gallery/guohua',
    desc: '高清数字化文物浏览与智能分类展示',
  },
];

const TECH_ITEMS = [
  { icon: asset4, title: '智能延伸', desc: '通过深度学习理解画面风格与构图规律，将图像自然向外延伸', number: '01' },
  { icon: asset5, title: '风格一致', desc: '保持笔墨韵律与色彩氛围的高度一致性，无缝融合扩展区域', number: '02' },
  { icon: asset3, title: '遗产活化', desc: '为古代艺术作品提供新的展示形式，让文物以更完整的面貌呈现', number: '03' },
];

const APP_SCENARIOS = [
  {
    image: '/images/bihua/bihua-76.jpg', title: '文物修复展示',
    desc: '将残损古画通过 AI 外推还原更完整的画面，辅助学术研究与展览策划',
    items: ['古画画幅延伸', '残损边缘补全', '数字化修复存档'],
  },
  {
    image: '/images/jianzhi/jianzhi-11.jpg', title: '数字创意应用',
    desc: '为数字文创提供高质量的扩展图像资产，拓展传统艺术的展示边界',
    items: ['沉浸式展览背景', '文创产品延伸图案', '影视动画素材'],
  },
];

export default function CulturalActivation() {
  useDocumentTitle('活化应用');
  const [, navigate] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScrollY } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(heroScrollY, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(heroScrollY, [0, 0.7], [1, 0]);
  const titleY = useTransform(heroScrollY, [0, 1], ['0%', '50%']);

  // Global scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 60, damping: 25 });
  const progressDotX = useTransform(scaleX, (v: number) => `calc(${v * 100}% - 4px)`);

  return (
    <div
      className="w-full overflow-hidden min-h-screen relative"
      style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif", backgroundColor: '#E8E3D1' }}
    >
      {/* Film grain noise */}
      <div
        className="fixed inset-0 z-[100] pointer-events-none"
        style={{
          opacity: 0.015,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px 256px',
        }}
      />

      {/* ── Scroll progress bar with warm tip ── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #7F3222, #D4A76A)',
        }}
      />
      <motion.div
        className="fixed top-0 z-[61] w-2 h-2 rounded-full pointer-events-none"
        style={{
          left: progressDotX,
          background: '#D4A76A',
          boxShadow: '0 0 8px rgba(212,167,106,0.8), 0 0 16px rgba(212,167,106,0.4)',
        }}
      />

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="light" title="活化应用" />

      {/* ══════════════════════════════════════════
          HERO — Light parchment full-screen
      ══════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden"
        style={{ height: '100svh', minHeight: '600px', backgroundColor: '#E8E3D1' }}
      >
        {/* Light gradient overlay for legibility */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(232,227,209,0.55) 0%, rgba(232,227,209,0.25) 40%, rgba(232,227,209,0.65) 80%, rgba(232,227,209,1) 100%)',
          }}
        />

        {/* MistEffect atmosphere — warm tones */}
        <MistEffect position="bottom" color="#D4A76A" />
        <MistEffect position="top" color="#7F3222" />

        {/* CloudDrift with reduced opacity for light hero */}
        <CloudDrift opacity={0.08} />

        {/* CSS 3D Orbiting Artifact Symbols */}
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden flex items-center justify-center">
          {/* Responsive scale wrapper: shrinks to 50% on small screens, 75% on md, full on lg+ */}
          <div
            className="relative flex items-center justify-center"
            style={{ width: 0, height: 0, transform: 'scale(clamp(0.45, 4vw + 0.1, 1))' }}
          >
          {[
            { size: 40, radius: 180, speed: 20, delay: 0, shape: 'rounded-full', border: '#7F3222' },
            { size: 30, radius: 220, speed: 25, delay: 2, shape: 'rounded-sm rotate-45', border: '#D4A76A' },
            { size: 35, radius: 160, speed: 18, delay: 4, shape: 'rounded-full', border: '#7F3222' },
            { size: 25, radius: 250, speed: 30, delay: 1, shape: 'rounded-sm', border: '#D4A76A' },
            { size: 20, radius: 200, speed: 22, delay: 3, shape: 'rounded-full', border: '#C47A5A' },
          ].map((orb, i) => (
            <motion.div
              key={`orb-${i}`}
              className={`absolute ${orb.shape}`}
              style={{
                width: orb.size,
                height: orb.size,
                border: `1.5px solid ${orb.border}40`,
                boxShadow: `0 0 12px ${orb.border}20, inset 0 0 8px ${orb.border}10`,
              }}
              animate={{
                rotate: [0, 360],
                x: [
                  Math.cos(i * 1.2) * orb.radius,
                  Math.cos(i * 1.2 + Math.PI) * orb.radius,
                  Math.cos(i * 1.2) * orb.radius,
                ],
                y: [
                  Math.sin(i * 1.2) * orb.radius * 0.5,
                  Math.sin(i * 1.2 + Math.PI) * orb.radius * 0.5,
                  Math.sin(i * 1.2) * orb.radius * 0.5,
                ],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                rotate: { duration: orb.speed, repeat: Infinity, ease: 'linear' },
                x: { duration: orb.speed, repeat: Infinity, ease: 'easeInOut', delay: orb.delay },
                y: { duration: orb.speed, repeat: Infinity, ease: 'easeInOut', delay: orb.delay },
                opacity: { duration: orb.speed / 2, repeat: Infinity, ease: 'easeInOut' },
              }}
            />
          ))}
          {/* Central pulsing orb */}
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 8,
              height: 8,
              background: 'radial-gradient(circle, rgba(127,50,34,0.6), rgba(127,50,34,0.1))',
              boxShadow: '0 0 20px rgba(127,50,34,0.3)',
            }}
            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          </div>{/* end responsive scale wrapper */}
        </div>

        {/* Floating ink particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={`particle-${i}`}
              className="absolute rounded-full"
              style={{
                width: `${10 + i * 4}px`,
                height: `${10 + i * 4}px`,
                left: `${8 + i * 11}%`,
                top: `${25 + Math.sin(i * 0.9) * 30}%`,
                background: i % 2 === 0
                  ? 'radial-gradient(circle, rgba(127,50,34,0.35) 0%, rgba(127,50,34,0) 70%)'
                  : 'radial-gradient(circle, rgba(212,167,106,0.45) 0%, rgba(212,167,106,0) 70%)',
                filter: 'blur(3px)',
              }}
              animate={{
                y: [0, -(25 + i * 6), 0],
                x: [0, Math.sin(i * 1.3) * 14, 0],
                opacity: [0.3, 0.75, 0.3],
                scale: [1, 1.15, 1],
              }}
              transition={{
                duration: 3.5 + i * 0.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.35,
              }}
            />
          ))}
        </div>

        {/* Hero content */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
          style={{ y: titleY, opacity: heroOpacity }}
        >
          {/* Eyebrow label */}
          <motion.div
            className="mb-6 flex items-center gap-3"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <div className="w-10 h-[1px] bg-gradient-to-r from-transparent to-[#7F3222]/70" />
            <span
              className="text-[#7F3222]/80 text-xs tracking-[0.45em] uppercase font-light"
              style={{ fontFamily: "'LXGW WenKai', sans-serif" }}
            >
              AI 文化遗产活化平台
            </span>
            <div className="w-10 h-[1px] bg-gradient-to-l from-transparent to-[#7F3222]/70" />
          </motion.div>

          {/* Title — pine-soot ink black */}
          <div className="flex justify-center gap-3 md:gap-5 mb-6">
            {['活', '化', '应', '用'].map((char, i) => (
              <motion.span
                key={`title-${i}`}
                className="inline-block"
                style={{
                  fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive",
                  fontSize: 'clamp(3.2rem, 11vw, 9rem)',
                  color: '#2C1810',
                  fontWeight: 400,
                }}
                initial={{ opacity: 0, y: 40, rotateX: -80 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  opacity: { delay: 0.3 + i * 0.12, duration: 0.7 },
                  y: { delay: 0.3 + i * 0.12, duration: 0.7, type: 'spring', stiffness: 120 },
                  rotateX: { delay: 0.3 + i * 0.12, duration: 0.7, type: 'spring' },
                }}
              >
                {char}
              </motion.span>
            ))}
          </div>

          {/* InkBrushStroke under title */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.85 }}
          >
            <InkBrushStroke width={220} color="#7F3222" />
          </motion.div>

          {/* Subtitle */}
          <motion.p
            className="text-[#7F3222]/80 text-lg md:text-2xl lg:text-3xl font-light max-w-3xl leading-relaxed"
            style={{ fontFamily: "'LXGW WenKai', 'Noto Serif SC', serif" }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
          >
            {['以现代技术延伸传统边界，', '让古典艺术', '在数字时代焕发新生'].map((seg, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={i >= 1 ? { color: 'rgba(127,50,34,0.9)' } : undefined}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: i >= 1 ? 0.9 : 0.82, y: 0 }}
                transition={{ duration: 0.5, delay: 1.0 + i * 0.15 }}
              >
                {seg}
              </motion.span>
            ))}
          </motion.p>
          {/* ── Hero stats row ── */}
          <motion.div
            className="flex items-center justify-center gap-6 sm:gap-10 mt-8"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.0, duration: 0.7 }}
          >
            {[
              { value: 4, suffix: '+', label: '活化功能' },
              { value: 360, suffix: '°', label: '多视角' },
              { value: 100, suffix: '%', label: 'AI驱动' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-light" style={{ color: '#7F3222', fontFamily: "'Ma Shan Zheng', serif" }}>
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </span>
                <span className="text-[10px] sm:text-xs tracking-[0.15em] mt-1" style={{ color: 'rgba(127,50,34,0.5)' }}>{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 md:bottom-14 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1 }}
        >
          <span
            className="text-[#7F3222]/40 text-[10px] tracking-[0.45em] uppercase font-light"
            style={{ fontFamily: "'LXGW WenKai', sans-serif" }}
          >
            Scroll to explore
          </span>
          <motion.div
            className="w-[1px] h-10 bg-gradient-to-b from-[#7F3222]/60 to-transparent"
            animate={{ scaleY: [0, 1, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top' }}
          />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════
          TornEdge — parchment to parchment transition
      ══════════════════════════════════════════ */}
      <TornEdge topColor="#E8E3D1" bottomColor="#F5F0E3" height={90} variant="rough" />

      {/* ══════════════════════════════════════════
          LIGHT CONTENT AREA — parchment background
      ══════════════════════════════════════════ */}
      <div className="w-full bg-[#F5F0E3] relative">
        {/* Parchment texture overlay */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img className="w-full h-full object-cover opacity-30" src={asset1} alt="" />
          <div className="absolute inset-0 bg-[#F5F0E3]/70" />
        </div>

        <div className="relative z-10">

          {/* ══════════════════════════════════════════
              FEATURE CARDS — 活化功能 (2×2 grid)
          ══════════════════════════════════════════ */}
          <div id="activation-features" className="w-full pt-20 pb-16 px-6 lg:px-8 xl:px-12" style={{ perspective: '1200px' }}>
            <div className="max-w-5xl mx-auto">

              {/* Section title */}
              <motion.div
                className="text-center mb-14"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                <h2
                  className="text-4xl md:text-5xl lg:text-6xl font-normal text-[#7F3222] mb-4"
                  style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                >
                  活化功能
                </h2>
                <motion.div
                  className="flex justify-center"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15 }}
                >
                  <InkBrushStroke width={180} color="#7F3222" />
                </motion.div>
              </motion.div>

              {/* 2×2 grid on desktop */}
              <div className="grid grid-cols-2 gap-3 md:gap-8 lg:gap-10">
                {ACTIVATION_CARDS.map((card, idx) => (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: idx * 0.12, ease: [0.5, 0, 0.3, 1] }}
                  >
                    <TiltCard>
                      <div
                        className="group rounded-[16px] md:rounded-[24px] flex flex-col items-center p-3 md:p-8 cursor-pointer transition-all duration-300 relative overflow-hidden"
                        style={{
                          background: 'rgba(255,255,255,0.65)',
                          backdropFilter: 'blur(12px)',
                          WebkitBackdropFilter: 'blur(12px)',
                          border: '1px solid rgba(190,184,163,0.3)',
                          boxShadow: '0 4px 24px rgba(127,50,34,0.06), 0 2px 8px rgba(0,0,0,0.03)',
                        }}
                      >
                        {/* Header with icon */}
                        <div className="flex items-center gap-1.5 md:gap-3 mb-2 md:mb-5 w-full">
                          <img src={card.icon} alt="" className="w-5 h-5 md:w-7 md:h-7 opacity-75 object-contain" />
                          <h3
                            className="text-[#7F3222]/85 text-sm md:text-xl font-medium"
                            style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                          >
                            {card.title}
                          </h3>
                        </div>

                        {/* Image */}
                        <div className="w-full aspect-[4/3] rounded-[10px] md:rounded-[16px] overflow-hidden mb-2 md:mb-6 relative">
                          <img
                            src={card.image}
                            alt={card.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>

                        {/* Description */}
                        <p
                          className="text-[#7F3222]/55 text-xs md:text-base mb-2 md:mb-5 text-center leading-relaxed w-full font-light line-clamp-2"
                          style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}
                        >
                          {card.desc}
                        </p>

                        {/* CTA Button */}
                        <button
                          type="button"
                          onClick={() => navigate(card.route)}
                          className="w-24 md:w-40 rounded-[12px] md:rounded-[16px] py-1.5 md:py-3 text-xs md:text-base font-light text-center transition-all duration-300 relative overflow-hidden cursor-pointer hover:shadow-md active:scale-95"
                          style={{
                            background: 'linear-gradient(135deg, rgba(245,240,227,0.8) 0%, rgba(127,50,34,0.12) 100%)',
                            backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(127,50,34,0.25)',
                            color: 'rgba(127,50,34,0.85)',
                            fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif",
                          }}
                        >
                          开始使用
                        </button>

                        {/* Bottom gradient line on hover */}
                        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#7F3222]/40 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                      </div>
                    </TiltCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* InkBrushStroke divider */}
          <div className="w-full py-10 flex justify-center">
            <InkBrushStroke width={300} color="#7F3222" />
          </div>
          <InkDivider />

          {/* ══════════════════════════════════════════
              ARCHITECTURE SILHOUETTE — citywall variant
          ══════════════════════════════════════════ */}
          <ArchitectureSilhouette
            variant="citywall"
            color="#7F3222"
            bgColor="#E8E3D1"
            height={110}
            className="opacity-60"
          />

          {/* ══════════════════════════════════════════
              CORE ADVANTAGES — 核心优势
          ══════════════════════════════════════════ */}
          <div className="w-full py-24 md:py-28">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <motion.h2
                  className="text-4xl md:text-5xl lg:text-6xl font-normal text-[#7F3222] mb-4"
                  style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
                >
                  核心优势
                </motion.h2>
                <motion.div
                  className="flex justify-center"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <InkBrushStroke width={160} color="#7F3222" />
                </motion.div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 relative">
                {/* SVG circle animation connecting cards */}
                <svg className="hidden md:block absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
                  <motion.line
                    x1="33%"
                    y1="50%"
                    x2="50%"
                    y2="50%"
                    stroke="#7F3222"
                    strokeWidth="1.5"
                    strokeDasharray="5,5"
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 0.4 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                  <motion.line
                    x1="66%"
                    y1="50%"
                    x2="83%"
                    y2="50%"
                    stroke="#7F3222"
                    strokeWidth="1.5"
                    strokeDasharray="5,5"
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 0.4 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </svg>

                {TECH_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.title}
                    className="group relative backdrop-blur-sm rounded-[16px] p-8 lg:p-10 border border-[#BEB8A3]/30 hover:shadow-xl transition-all duration-300"
                    style={{ background: 'rgba(255,255,255,0.65)', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}
                    initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: idx * 0.15, ease: [0.5, 0, 0.3, 1] }}
                    whileHover={{ y: -6, boxShadow: '0 20px 40px -12px rgba(127, 50, 34, 0.2)' }}
                  >
                    <div
                      className="absolute top-4 right-6 text-[80px] font-bold text-[#7F3222]/5 leading-none select-none"
                      style={{ fontFamily: "'Ma Shan Zheng', cursive" }}
                    >
                      {item.number}
                    </div>

                    {/* SVG circle animation behind number */}
                    <motion.svg
                      className="absolute top-4 right-6 pointer-events-none"
                      width="90"
                      height="90"
                      viewBox="0 0 90 90"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: idx * 0.15 + 0.3 }}
                    >
                      <motion.circle
                        cx="45"
                        cy="45"
                        r="40"
                        fill="none"
                        stroke="#7F3222"
                        strokeWidth="1.5"
                        opacity="0.2"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: idx * 0.15 + 0.5, ease: 'easeInOut' }}
                      />
                    </motion.svg>

                    <div className="relative z-10">
                      <motion.div
                        className="w-16 h-16 rounded-2xl bg-[#F5F0E3]/40 flex items-center justify-center mb-6 group-hover:bg-[#7F3222]/10 transition-colors duration-300"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        <img src={item.icon} alt={item.title} className="w-8 h-8 opacity-80 object-contain" />
                      </motion.div>
                      <h3
                        className="text-[#7F3222] text-xl lg:text-2xl font-semibold mb-3"
                        style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="text-[#7F3222]/70 text-base lg:text-lg font-light leading-relaxed"
                        style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}
                      >
                        {item.desc}
                      </p>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#7F3222]/40 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* InkBrushStroke divider */}
          <div className="w-full py-10 flex justify-center">
            <InkBrushStroke width={300} color="#7F3222" />
          </div>

          {/* ══════════════════════════════════════════
              APPLICATION SCENARIOS — 应用场景
          ══════════════════════════════════════════ */}
          <div className="w-full py-24 md:py-28 pb-16">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
              <motion.h2
                className="text-center text-4xl md:text-5xl lg:text-6xl font-normal text-[#7F3222] mb-4"
                style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                应用场景
              </motion.h2>
              <motion.div
                className="flex justify-center mb-16"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <InkBrushStroke width={160} color="#7F3222" />
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
                {APP_SCENARIOS.map((sc, idx) => (
                  <motion.div
                    key={sc.title}
                    className="group rounded-[16px] overflow-hidden backdrop-blur-sm border border-[#BEB8A3]/30 hover:shadow-xl transition-all duration-500"
                    style={{ background: 'rgba(255,255,255,0.65)', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}
                    initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: idx * 0.2, ease: [0.5, 0, 0.3, 1] }}
                    whileHover={{ y: -6, boxShadow: '0 20px 40px -12px rgba(127, 50, 34, 0.2)' }}
                  >
                    <div className="aspect-[16/9] overflow-hidden relative">
                      <motion.img
                        src={sc.image}
                        alt={sc.title}
                        className="w-full h-full object-cover"
                        whileHover={{ scale: 1.05, y: -4 }}
                        transition={{ duration: 0.7 }}
                      />

                      {/* Warm shimmer overlay on hover */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-[#7F3222]/30 via-transparent to-[#D4A76A]/30 pointer-events-none"
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <h3
                        className="absolute bottom-6 left-8 text-white text-3xl lg:text-4xl font-bold"
                        style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                      >
                        {sc.title}
                      </h3>
                    </div>
                    <div className="p-8 lg:p-10">
                      <p
                        className="text-[#7F3222]/90 text-lg lg:text-xl font-light mb-6 leading-relaxed"
                        style={{ fontFamily: "'LXGW WenKai', 'Noto Serif SC', serif" }}
                      >
                        {sc.desc}
                      </p>
                      <ul className="text-[#7F3222] text-lg lg:text-xl font-normal space-y-3">
                        {sc.items.map((item, i) => (
                          <motion.li
                            key={item}
                            className="flex items-center gap-3"
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 + i * 0.1 }}
                          >
                            <span className="w-2 h-2 rounded-full bg-[#D4A76A] flex-shrink-0" />
                            {item}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════
              BOTTOM CTA — warm parchment gradient
          ══════════════════════════════════════════ */}
          <div className="w-full py-32 md:py-40 relative overflow-hidden">
            {/* Warm aurora gradient layers */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 30% 50%, rgba(127,50,34,0.12), transparent 50%)',
                filter: 'blur(60px)',
              }}
              animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 70% 50%, rgba(212,167,106,0.12), transparent 50%)',
                filter: 'blur(80px)',
              }}
              animate={{ x: [20, -20, 20], y: [10, -10, 10] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />

            <div className="max-w-5xl mx-auto px-6 lg:px-8 xl:px-12 text-center relative z-10">
              <motion.h2
                className="text-4xl md:text-5xl lg:text-6xl font-normal text-[#7F3222] mb-6"
                style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                让文物走向世界
              </motion.h2>
              <motion.p
                className="text-[#7F3222]/80 text-xl lg:text-2xl mb-12 leading-relaxed"
                style={{ fontFamily: "'LXGW WenKai', 'Noto Serif SC', serif" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.5, 0, 0.3, 1] }}
              >
                探索AI赋能的文化遗产活化新路径
              </motion.p>

              <motion.div
                className="relative inline-block"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {/* Pulsing glow ring */}
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'radial-gradient(circle, rgba(127,50,34,0.25), transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />

                <motion.button
                  type="button"
                  className="relative px-14 py-5 text-white text-lg lg:text-xl font-medium rounded-full shadow-lg transition-colors duration-300 overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #7F3222, #C4623A)' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/cultural-activation/image-outpainting')}
                >
                  {/* Gold shimmer sweep — continuous idle loop */}
                  <motion.span
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D4A76A]/40 to-transparent"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                  />
                  {/* Breathing inset glow */}
                  <motion.div
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    animate={{ boxShadow: ['inset 0 0 20px rgba(127,50,34,0)', 'inset 0 0 20px rgba(127,50,34,0.25)', 'inset 0 0 20px rgba(127,50,34,0)'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span className="relative" style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}>
                    开始探索
                  </span>
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* WavePattern decoration before Footer */}
          <div className="w-full">
            <WavePattern />
          </div>

          <Footer />
        </div>
      </div>
      <ScrollToTopFab />
    </div>
  );
}
