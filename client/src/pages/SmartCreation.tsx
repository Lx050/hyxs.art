import asset1 from '@/assets/2672-651.webp';
import asset10 from '@/assets/I2661-571-8899-43674.svg';
import asset11 from '@/assets/I2661-548-8899-35424.svg';
import asset13 from '@/assets/I2661-552-8899-30891.svg';
import asset8 from '@/assets/2661-594.svg';
import asset15 from '@/assets/I2661-597-466-116.svg';
import asset16 from '@/assets/I2661-600-466-136.svg';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { InkDivider } from '@/components/shared/InkDivider';
import { ScrollToTopFab } from '@/components/shared/ScrollToTopFab';
import { useLocation } from 'wouter';
import MobileMenu from '@/components/MobileMenu';
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { TiltCard } from '@/components/shared/TiltCard';
import { containerVariants, cardVariants } from '@/lib/animation-variants';
import { InkBrushStroke, WavePattern, TornEdge, ArchitectureSilhouette, MistEffect, CloudDrift } from '@/components/decorative';
import Footer from '@/components/layout/Footer';
import StickyHeader from '@/components/StickyHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const CREATION_CARDS = [
  {
    title: '书法创作', icon: asset13, image: '/images/beike-shufa/05.jpg', route: '/calligraphy-generation',
    desc: '输入文字即可生成多种书法风格作品',
  },
  {
    title: '风格迁移', icon: asset10, image: '/images/guohua/guohua-60.jpg', route: '/style-transfer',
    desc: '将现代照片转化为传统国画风格',
  },
  {
    title: '线稿上色', icon: asset11, image: '/images/guohua/guohua-20.jpg', route: '/pattern-generation',
    desc: '上传线稿与风格参考图，自动上色生成彩色国画',
  },
  {
    title: '山水画生成', icon: asset10, image: '/images/guohua/guohua-100.jpg', route: '/ai-generation/ink-painting',
    desc: '通过文字描述或引导图生成高质量传统山水画',
  },
  {
    title: '书画融合', icon: asset13, image: '/images/guohua/guohua-75.jpg', route: '/ai-generation/callipaint',
    desc: '将书法文字自然融入山水画，生成诗画合一的国画作品',
  },
  {
    title: '文本引导上色', icon: asset11, image: '/images/guohua/guohua-170.jpg', route: '/text-colorization',
    desc: '基于M3FPainter模型，通过文字描述引导线稿智能上色',
  },
];

const TECH_ITEMS = [
  { icon: asset8, title: '生成式AI', desc: '基于最新的Diffusion模型，实现高质量的艺术图像生成与风格转换', number: '01' },
  { icon: asset15, title: '风格学习', desc: '深度学习传统艺术风格特征，精准捕捉笔墨神韵与构图规律', number: '02' },
  { icon: asset16, title: '人机协作', desc: '提供灵活的控制参数，让AI成为艺术家得心应手的创作助手', number: '03' },
];

const APP_SCENARIOS = [
  {
    image: '/images/jianzhi/jianzhi-30.jpg', title: '文创产品设计',
    desc: '快速生成具有传统文化特色的图案和纹样，应用于文创产品开发',
    items: ['包装设计', '服饰印花', '纪念品开发'],
  },
  {
    image: '/images/bihua/bihua-60.jpg', title: '数字艺术创作',
    desc: '探索传统艺术在数字时代的全新表现形式，创造独特的视觉体验',
    items: ['数字藏品(NFT)', '沉浸式展览', '跨媒体艺术'],
  },
];

export default function SmartCreation() {
  useDocumentTitle('智绘生成');
  const [, navigate] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Parallax refs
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
      {/* Film grain noise — subtle tactile texture */}
      <div
        className="fixed inset-0 z-[100] pointer-events-none"
        style={{
          opacity: 0.015,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px 256px',
        }}
      />

      {/* ── Scroll progress bar with glowing tip ── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #7F3222, #A8452E)',
        }}
      />
      <motion.div
        className="fixed top-0 z-[61] w-2 h-2 rounded-full pointer-events-none"
        style={{
          left: progressDotX,
          background: '#7F3222',
          boxShadow: '0 0 8px rgba(127,50,34,0.8), 0 0 16px rgba(127,50,34,0.4)',
        }}
      />

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="light" title="智绘生成" />

      {/* ══════════════════════════════════════════
          HERO — Light parchment full-screen
      ══════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden"
        style={{ height: '100svh', minHeight: '600px', backgroundColor: '#E8E3D1' }}
      >
        {/* Light parchment gradient overlay for legibility */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(232,227,209,0.35) 0%, rgba(232,227,209,0.15) 40%, rgba(232,227,209,0.55) 80%, rgba(232,227,209,1) 100%)',
          }}
        />

        {/* MistEffect atmosphere */}
        <MistEffect position="bottom" color="#D4A76A" />
        <MistEffect position="top" color="#7F3222" />
        <CloudDrift opacity={0.06} />

        {/* CSS 3D Ink Splatter Particles */}
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden" style={{ perspective: '600px' }}>
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={`ink-${i}`}
              className="absolute rounded-full"
              style={{
                left: `${10 + (i * 7) % 80}%`,
                top: `${15 + (i * 11) % 65}%`,
                width: 4 + (i % 4) * 6,
                height: 4 + (i % 4) * 6,
                background: i % 3 === 0
                  ? 'radial-gradient(circle, rgba(212,167,106,0.5), rgba(212,167,106,0.12))'
                  : i % 3 === 1
                  ? 'radial-gradient(circle, rgba(127,50,34,0.38), rgba(127,50,34,0.07))'
                  : 'radial-gradient(circle, rgba(212,167,106,0.32), rgba(212,167,106,0.06))',
                filter: 'blur(1px)',
              }}
              animate={{
                y: [0, -20 - i * 3, 0],
                x: [0, Math.sin(i) * 15, 0],
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.7, 0.3],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.3,
              }}
            />
          ))}
        </div>

        {/* Floating ink particles — 8 particles, terracotta/gold on light */}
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
                  ? 'radial-gradient(circle, rgba(212,167,106,0.45) 0%, rgba(212,167,106,0) 70%)'
                  : 'radial-gradient(circle, rgba(127,50,34,0.35) 0%, rgba(127,50,34,0) 70%)',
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
              AI 艺术创作平台
            </span>
            <div className="w-10 h-[1px] bg-gradient-to-l from-transparent to-[#7F3222]/70" />
          </motion.div>

          {/* Title — terracotta red gradient */}
          <div className="flex justify-center gap-3 md:gap-5 mb-6">
            {['智', '绘', '生', '成'].map((char, i) => (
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
            {['融合传统美学与现代AI，', '激发无限创意，', '让每个人都能成为艺术创作者'].map((seg, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={i === 2 ? { color: 'rgba(212,167,106,0.9)' } : undefined}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: i === 2 ? 0.9 : 0.82, y: 0 }}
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
              { value: 6, suffix: '+', label: '创作工具' },
              { value: 50, suffix: '+', label: '艺术风格' },
              { value: 3, suffix: 's', label: '生成速度' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-light" style={{ color: '#D4A76A', fontFamily: "'Ma Shan Zheng', serif" }}>
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </span>
                <span className="text-[10px] sm:text-xs tracking-[0.15em] mt-1" style={{ color: 'rgba(212,167,106,0.7)' }}>{stat.label}</span>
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
            className="text-[#7F3222]/50 text-[10px] tracking-[0.45em] uppercase font-light"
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
        {/* Parchment texture overlay for entire light area */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img className="w-full h-full object-cover opacity-30" src={asset1} alt="" />
          <div className="absolute inset-0 bg-[#F5F0E3]/70" />
        </div>

        <div className="relative z-10">

          {/* ══════════════════════════════════════════
              FEATURE CARDS — 创作工具
          ══════════════════════════════════════════ */}
          <div id="ai-features" className="w-full pt-20 pb-16 px-6 lg:px-8 xl:px-12" style={{ perspective: '1200px' }}>
            <div className="max-w-6xl mx-auto">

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
                  创作工具
                </h2>
                <motion.div
                  className="flex justify-center"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15 }}
                >
                  <InkBrushStroke width={180} color="#D4A76A" />
                </motion.div>
              </motion.div>

              <motion.div
                className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 lg:gap-10"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
              >
                {CREATION_CARDS.map((card) => (
                  <motion.div key={card.title} variants={cardVariants}>
                    <TiltCard
                      onClick={() => navigate(card.route)}
                      className="group rounded-[16px] md:rounded-[24px] flex flex-col items-center p-3 md:p-8 relative transition-all duration-300 cursor-pointer"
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
                          background: 'linear-gradient(135deg, rgba(127,50,34,0.12) 0%, rgba(127,50,34,0.06) 100%)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(127,50,34,0.2)',
                          color: 'rgba(127,50,34,0.85)',
                          fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif",
                        }}
                      >
                        开始创作
                      </button>
                    </TiltCard>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* InkBrushStroke divider */}
          <div className="w-full py-10 flex justify-center">
            <InkBrushStroke width={300} color="#D4A76A" />
          </div>
          <InkDivider />

          {/* ══════════════════════════════════════════
              ARCHITECTURE SILHOUETTE before tech
          ══════════════════════════════════════════ */}
          <ArchitectureSilhouette
            variant="mountain"
            color="#7F3222"
            bgColor="#E8E3D1"
            height={110}
            className="opacity-60"
          />

          {/* ══════════════════════════════════════════
              CORE TECHNOLOGY — 核心技术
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
                  核心技术
                </motion.h2>
                <motion.div
                  className="flex justify-center"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <InkBrushStroke width={160} color="#D4A76A" />
                </motion.div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 relative">
                {/* SVG connecting dashed lines between cards (desktop only) */}
                <svg className="hidden md:block absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
                  <motion.line
                    x1="33%"
                    y1="50%"
                    x2="50%"
                    y2="50%"
                    stroke="#D4A76A"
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
                    stroke="#D4A76A"
                    strokeWidth="1.5"
                    strokeDasharray="5,5"
                    initial={{ pathLength: 0, opacity: 0 }}
                    whileInView={{ pathLength: 1, opacity: 0.4 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </svg>

                {TECH_ITEMS.map((tech, idx) => (
                  <motion.div
                    key={tech.title}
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
                      {tech.number}
                    </div>
                    {/* Animated circle behind number */}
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
                        stroke="#D4A76A"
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
                        className="w-16 h-16 rounded-2xl bg-[#F5F0E3]/60 flex items-center justify-center mb-6 group-hover:bg-[#7F3222]/10 transition-colors duration-300"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        <img src={tech.icon} alt={tech.title} className="w-8 h-8 opacity-80 object-contain" />
                      </motion.div>
                      <h3
                        className="text-[#7F3222] text-xl lg:text-2xl font-semibold mb-3"
                        style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                      >
                        {tech.title}
                      </h3>
                      <p
                        className="text-[#7F3222]/70 text-base lg:text-lg font-light leading-relaxed"
                        style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}
                      >
                        {tech.desc}
                      </p>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4A76A]/40 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* InkBrushStroke divider */}
          <div className="w-full py-10 flex justify-center">
            <InkBrushStroke width={300} color="#D4A76A" />
          </div>

          {/* ══════════════════════════════════════════
              CREATIVE APPLICATIONS — 创意应用
          ══════════════════════════════════════════ */}
          <div className="w-full py-24 md:py-28 pb-32">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
              <motion.h2
                className="text-center text-4xl md:text-5xl lg:text-6xl font-normal text-[#7F3222] mb-4"
                style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                创意应用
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
                        className="absolute inset-0 bg-gradient-to-br from-[#D4A76A]/40 via-transparent to-[#D4A76A]/30 pointer-events-none"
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
                      <ul className="text-[#7F3222] text-lg lg:text-xl font-normal space-y-3 mb-6">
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
                      <motion.div
                        className="cursor-pointer w-fit flex items-center gap-2 text-[#D4A76A]"
                        whileHover={{ x: 5 }}
                        onClick={() => document.getElementById('ai-features')?.scrollIntoView({ behavior: 'smooth' })}
                      >
                        <span className="text-base lg:text-lg font-medium">查看详情</span>
                        <motion.span
                          className="inline-block"
                          initial={{ x: 0 }}
                          whileHover={{ x: 5 }}
                          transition={{ duration: 0.2 }}
                        >
                          →
                        </motion.span>
                      </motion.div>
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
                background: 'radial-gradient(circle at 30% 50%, rgba(212,167,106,0.15), transparent 50%)',
                filter: 'blur(60px)',
              }}
              animate={{ x: [-20, 20, -20], y: [-10, 10, -10] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 70% 50%, rgba(127,50,34,0.08), transparent 50%)',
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
                开启您的创作之旅
              </motion.h2>
              <motion.p
                className="text-[#7F3222]/80 text-xl lg:text-2xl mb-12 leading-relaxed"
                style={{ fontFamily: "'LXGW WenKai', 'Noto Serif SC', serif" }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.5, 0, 0.3, 1] }}
              >
                让AI成为您的创作助手，探索传统艺术的无限可能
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
                  className="relative px-14 py-5 text-white text-lg lg:text-xl font-medium rounded-full shadow-lg overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, #7F3222, #5C2418)' }}
                  whileHover={{ scale: 1.05, background: 'linear-gradient(135deg, #5C2418, #7F3222)' } as any}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/calligraphy-generation')}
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
                    animate={{ boxShadow: ['inset 0 0 20px rgba(127,50,34,0)', 'inset 0 0 20px rgba(127,50,34,0.4)', 'inset 0 0 20px rgba(127,50,34,0)'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <span className="relative" style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}>
                    立即体验
                  </span>
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* WavePattern decoration at bottom */}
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
