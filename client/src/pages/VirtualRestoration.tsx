import asset1 from '@/assets/2672-651.webp';
import asset3 from '@/assets/2661-577.webp';
import asset8 from '@/assets/2661-594.svg';
import asset9 from '@/assets/I2661-556-8899-16345.svg';
import asset10 from '@/assets/I2661-571-8899-43674.svg';
import asset11 from '@/assets/I2661-548-8899-35424.svg';
import asset12 from '@/assets/I2686-118-8899-35424.svg';
import asset13 from '@/assets/I2661-552-8899-30891.svg';
import asset14 from '@/assets/I2686-122-8899-30891.svg';
import asset15 from '@/assets/I2661-597-466-116.svg';
import asset16 from '@/assets/I2661-600-466-136.svg';
import { useLocation } from 'wouter';
import MobileMenu from '@/components/MobileMenu';
import React from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { TiltCard } from '@/components/shared/TiltCard';
import { containerVariants, cardVariants } from '@/lib/animation-variants';
import Footer from '@/components/layout/Footer';
import StickyHeader from '@/components/StickyHeader';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { TornEdge, ArchitectureSilhouette, MistEffect, CloudDrift, InkBrushStroke, SealStamp, WavePattern } from '@/components/decorative';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { InkDivider } from '@/components/shared/InkDivider';
import { ScrollToTopFab } from '@/components/shared/ScrollToTopFab';


const FEATURE_CARDS = [
  { title: '古画修复', icon: asset10, image: '/images/guohua/guohua-1.jpg', route: '/ancient-painting-restoration', desc: '多算法协同修复古代画作破损与褪色' },
  { title: '壁画修复', icon: asset11, image: '/images/bihua/bihua-50.jpg', route: '/mural-restoration', desc: '基于DCADif的壁画结构与风格重建' },
  { title: '书法碑林', icon: asset13, image: '/images/beike-shufa/01.jpg', route: '/stele-restoration', desc: '碑刻拓片的高精度数字化修复' },
  { title: '轮廓解析', icon: asset9, image: '/images/bihua/bihua-15.jpg', route: '/outline-analysis', desc: '半监督壁画轮廓线稿自动提取' },
  { title: '语义分割', icon: asset12, image: '/images/guohua/guohua-90.jpg', route: '/semantic-segmentation', desc: '语义级别的文物图像分割分析' },
  { title: '超分重建', icon: asset14, image: '/images/guohua/guohua-80.jpg', route: '/super-resolution', desc: '低分辨率文物图像的超清重建' },
  { title: '融合修复', icon: asset10, image: '/images/guohua/guohua-150.jpg', route: '/fusion-repair', desc: '基于Mamba模型的古画智能融合修复' },
];

const ADVANTAGES = [
  { icon: asset8, title: 'AI智能算法', desc: '集成多种先进AI模型，包括SGRGAN、Mamba、ALICE等，提供高精度修复效果', number: '01' },
  { icon: asset15, title: '文化遗产保护', desc: '非接触式数字化修复，最大程度保护文物原貌，为文化传承提供技术支持', number: '02' },
  { icon: asset16, title: '高效便捷', desc: '简化复杂操作流程，用户只需上传图像即可获得专业级修复效果', number: '03' },
];

const SCENARIOS = [
  {
    image: '/images/guohua/guohua-190.jpg', title: '博物馆与研究机构',
    desc: '为文物修复专家提供数字化修复工具，辅助古画、壁画的保护和研究工作',
    items: ['高精度文物数字化存档', '辅助修复方案制定', '文物状态监测与分析'],
  },
  {
    image: '/images/guohua/guohua-42.jpg', title: '艺术创作与教育',
    desc: '为艺术家、设计师和学生提供传统艺术学习和创作的数字工具平台',
    items: ['传统艺术技法学习', '创作灵感获取', '艺术作品数字化展示'],
  },
];


function ScenarioListItem({ item, index }: { item: string; index: number }) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <motion.li
      className="flex items-center gap-3"
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.3 + index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.span
        className="rounded-full bg-[#5B8C6A] flex-shrink-0"
        animate={isHovered ? {
          width: '10px',
          height: '10px',
          boxShadow: '0 0 8px rgba(91, 140, 106, 0.6)'
        } : {
          width: '8px',
          height: '8px',
          boxShadow: 'none'
        }}
        transition={{ duration: 0.2 }}
      />
      {item}
    </motion.li>
  );
}


export default function VirtualRestoration() {
  useDocumentTitle('虚拟复原');
  const [, navigate] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const heroRef = React.useRef<HTMLDivElement>(null);

  // Hero parallax
  const { scrollYProgress: heroScrollY } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroScrollY, [0, 1], ['0%', '20%']);
  const heroOpacity = useTransform(heroScrollY, [0, 0.7], [1, 0]);

  // Global scroll progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 60, damping: 25 });
  const progressDotX = useTransform(scaleX, (v: number) => `calc(${v * 100}% - 4px)`);

  return (
    <div
      className="w-full overflow-hidden min-h-screen relative"
      style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif", backgroundColor: '#E8E3D1' }}
    >
      {/* ── Film grain noise — subtle tactile texture ── */}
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
          background: 'linear-gradient(90deg, #5B8C6A, #7AAD8A)',
        }}
      />
      <motion.div
        className="fixed top-0 z-[61] w-2 h-2 rounded-full pointer-events-none"
        style={{
          left: progressDotX,
          background: '#5B8C6A',
          boxShadow: '0 0 8px rgba(91,140,106,0.8), 0 0 16px rgba(91,140,106,0.4)',
        }}
      />

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="light" title="虚拟复原" />

      {/* ═══════════════════════════════════════════════════
          LIGHT PARCHMENT HERO
      ═══════════════════════════════════════════════════ */}
      <div
        ref={heroRef}
        className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #E8E3D1 0%, #F5F0E3 50%, #E8E3D1 100%)' }}
      >
        {/* Parallax background image layers */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{ y: heroImgY }}
        >
          <img
            src={asset1}
            alt=""
            className="w-full h-full object-cover"
            style={{ opacity: 0.18 }}
          />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(232,227,209,0.6) 0%, rgba(232,227,209,0.3) 40%, rgba(232,227,209,0.7) 100%)' }} />
        </motion.div>

        {/* Secondary parallax layer with restored image */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{ y: useTransform(scrollYProgress, [0, 1], ['0%', '12%']) }}
        >
          <img
            src={asset3}
            alt=""
            className="w-full h-full object-cover"
            style={{ opacity: 0.07, mixBlendMode: 'multiply' }}
          />
        </motion.div>

        {/* Atmospheric glow blobs */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 'min(700px, 90vw)',
              height: 'min(700px, 90vw)',
              left: '10%',
              top: '20%',
              background: 'radial-gradient(circle, rgba(91,140,106,0.08) 0%, transparent 70%)',
              filter: 'blur(80px)',
            }}
            animate={{ x: [-30, 30, -30], y: [-20, 20, -20] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute rounded-full"
            style={{
              width: 'min(600px, 80vw)',
              height: 'min(600px, 80vw)',
              right: '5%',
              top: '30%',
              background: 'radial-gradient(circle, rgba(212,167,106,0.1) 0%, transparent 70%)',
              filter: 'blur(100px)',
            }}
            animate={{ x: [20, -40, 20], y: [10, -30, 10] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Mist at top */}
        <MistEffect position="top" color="#D4A76A" className="z-[1]" />

        {/* Floating clouds */}
        <CloudDrift className="absolute inset-0 z-[1] pointer-events-none" />

        {/* CSS 3D Floating Fragments */}
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden" style={{ perspective: '800px' }}>
          {[
            { x: '15%', y: '20%', size: 80, rotate: 15, delay: 0, color: '#7F3222' },
            { x: '70%', y: '15%', size: 60, rotate: -20, delay: 0.5, color: '#5B8C6A' },
            { x: '25%', y: '65%', size: 50, rotate: 30, delay: 1, color: '#7AAD8A' },
            { x: '80%', y: '60%', size: 70, rotate: -10, delay: 1.5, color: '#7F3222' },
            { x: '50%', y: '35%', size: 45, rotate: 25, delay: 0.8, color: '#5B8C6A' },
          ].map((frag, i) => (
            <motion.div
              key={`frag-${i}`}
              className="absolute rounded-sm"
              style={{
                left: frag.x,
                top: frag.y,
                width: frag.size,
                height: frag.size * 1.3,
                background: `linear-gradient(135deg, ${frag.color}40, ${frag.color}20)`,
                border: `1px solid ${frag.color}30`,
                backdropFilter: 'blur(2px)',
                transformStyle: 'preserve-3d',
              }}
              animate={{
                y: [0, -15, 0],
                rotateX: [frag.rotate, frag.rotate + 8, frag.rotate],
                rotateY: [0, 10, 0],
                rotateZ: [frag.rotate, frag.rotate - 5, frag.rotate],
                opacity: [0.4, 0.6, 0.4],
              }}
              transition={{
                duration: 6 + i * 0.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: frag.delay,
              }}
            />
          ))}
        </div>

        {/* Hero content */}
        <motion.div
          className="relative z-10 text-center px-6 pt-24 pb-32"
          style={{ opacity: heroOpacity }}
        >
          {/* Eyebrow label */}
          <motion.div
            className="flex items-center justify-center gap-3 mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <span className="block h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, rgba(91,140,106,0.6))' }} />
            <span
              className="text-xs md:text-sm tracking-[0.3em] uppercase"
              style={{ color: 'rgba(91,140,106,0.85)', fontFamily: "'LXGW WenKai', sans-serif" }}
            >
              AI 文物数字化修复
            </span>
            <span className="block h-px w-12" style={{ background: 'linear-gradient(90deg, rgba(91,140,106,0.6), transparent)' }} />
          </motion.div>

          {/* Title characters with jade shimmer */}
          <div className="flex justify-center gap-3 md:gap-5 mb-6 md:mb-8">
            {['虚', '拟', '复', '原'].map((char, i) => (
              <motion.span
                key={`title-${i}`}
                className="text-5xl md:text-8xl lg:text-9xl font-normal inline-block relative"
                style={{
                  fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive",
                  color: '#2C1810',
                }}
                initial={{ opacity: 0, y: -40, rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  opacity: { delay: 0.2 + i * 0.13, duration: 0.7 },
                  y: { delay: 0.2 + i * 0.13, duration: 0.7 },
                  rotateX: { delay: 0.2 + i * 0.13, duration: 0.7, type: 'spring', stiffness: 100 },
                }}
              >
                {char}
              </motion.span>
            ))}
          </div>

          {/* Subtitle */}
          <motion.p
            className="text-base md:text-xl lg:text-2xl font-light max-w-2xl mx-auto leading-relaxed"
            style={{ color: 'rgba(127,50,34,0.75)', fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
          >
            {['运用先进AI技术，', '重现古画、壁画、书法的原始风貌，', '让文化遗产焕发新生'].map((seg, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.0 + i * 0.15 }}
              >
                {seg}
              </motion.span>
            ))}
          </motion.p>

          {/* Decorative line below subtitle */}
          <motion.div
            className="mx-auto mt-8 h-px"
            style={{
              width: 120,
              background: 'linear-gradient(90deg, transparent, rgba(127,50,34,0.4), transparent)',
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
          />

          {/* SealStamp accent */}
          <motion.div
            className="flex justify-center mt-6"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.55, scale: 1 }}
            transition={{ delay: 1.8, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <SealStamp text="修" size={44} color="rgba(127,50,34,0.7)" delay={1.8} />
          </motion.div>

          {/* ── Hero stats row ── */}
          <motion.div
            className="flex items-center justify-center gap-6 sm:gap-10 mt-8"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.0, duration: 0.7 }}
          >
            {[
              { value: 7, suffix: '+', label: '修复算法' },
              { value: 95, suffix: '%', label: '修复精度' },
              { value: 1000, suffix: '+', label: '已修复' },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-light" style={{ color: '#7F3222', fontFamily: "'Ma Shan Zheng', serif" }}>
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </span>
                <span className="text-[10px] sm:text-xs tracking-[0.15em] mt-1" style={{ color: 'rgba(127,50,34,0.5)' }}>{stat.label}</span>
                {i < 2 && <div className="absolute hidden" />}
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.8 }}
        >
          <span className="text-xs tracking-[0.2em]" style={{ color: 'rgba(127,50,34,0.5)' }}>SCROLL</span>
          <motion.div
            className="w-px h-10"
            style={{ background: 'linear-gradient(180deg, rgba(127,50,34,0.5), transparent)' }}
            animate={{ scaleY: [1, 0.4, 1], opacity: [0.6, 0.2, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* Mist at bottom of hero */}
        <MistEffect position="bottom" color="#D4A76A" className="z-[2]" />
      </div>

      {/* ═══════════════════════════════════════════════════
          TORN EDGE: parchment → parchment section
      ═══════════════════════════════════════════════════ */}
      <TornEdge
        topColor="#E8E3D1"
        bottomColor="#F5F0E3"
        height={110}
        variant="rough"
      />

      {/* ═══════════════════════════════════════════════════
          PARCHMENT CONTENT AREA
      ═══════════════════════════════════════════════════ */}
      <div className="relative" style={{ backgroundColor: '#E8E3D1' }}>
        {/* Subtle parchment texture overlay */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <img src={asset1} alt="" className="w-full h-full object-cover" style={{ opacity: 0.12 }} />
          <div className="absolute inset-0" style={{ background: 'rgba(232,227,209,0.75)' }} />
        </div>


        {/* ═════════════════════════════════════════════════
            ARCHITECTURE SILHOUETTE TRANSITION
        ═════════════════════════════════════════════════ */}
        <div className="relative z-10">
          <ArchitectureSilhouette
            variant="palace"
            color="#7F3222"
            bgColor="#E8E3D1"
            height={130}
          />
        </div>

        {/* ═════════════════════════════════════════════════
            FEATURE CARDS GRID
        ═════════════════════════════════════════════════ */}
        <div className="relative z-10 w-full py-12 md:py-16 px-6 lg:px-8 xl:px-12" style={{ perspective: '1200px' }}>
          <div className="max-w-[1400px] mx-auto">
            {/* Section title */}
            <div className="text-center mb-10 md:mb-14">
              <motion.h2
                className="text-3xl md:text-5xl lg:text-6xl font-normal mb-3"
                style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: 'rgba(127,50,34,0.85)' }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                修复功能
              </motion.h2>
              <motion.div
                className="flex justify-center"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1 }}
              >
                <InkBrushStroke width={160} color="#7F3222" />
              </motion.div>
            </div>

            <motion.div
              className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8 lg:gap-10"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
            >
              {FEATURE_CARDS.map((card) => (
                <motion.div key={card.title} variants={cardVariants}>
                  <TiltCard
                    onClick={() => navigate(card.route)}
                    className="group rounded-[16px] md:rounded-[24px] flex flex-col items-center p-3 md:p-8 relative transition-all duration-300 cursor-pointer"
                    style={{
                      background: 'rgba(255,255,255,0.75)',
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
                        className="text-sm md:text-xl font-medium"
                        style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: 'rgba(127,50,34,0.85)' }}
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
                      className="text-xs md:text-base mb-2 md:mb-5 text-center leading-relaxed w-full font-light line-clamp-2"
                      style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif", color: 'rgba(127,50,34,0.55)' }}
                    >
                      {card.desc}
                    </p>

                    {/* CTA Button */}
                    <button
                      type="button"
                      className="w-24 md:w-40 rounded-[12px] md:rounded-[16px] py-1.5 md:py-3 text-xs md:text-base font-light text-center transition-all duration-300 relative overflow-hidden cursor-pointer hover:shadow-md bg-[#7F3222] hover:bg-[#5C2418] text-white"
                      style={{ fontFamily: "'LXGW WenKai', sans-serif" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(card.route);
                      }}
                    >
                      开始修复
                    </button>
                  </TiltCard>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* InkDivider between features and advantages */}
        <div className="relative z-10 w-full py-10 flex justify-center">
          <InkBrushStroke width={300} color="#7F3222" />
        </div>
        <InkDivider />

        {/* ═════════════════════════════════════════════════
            TECHNICAL ADVANTAGES
        ═════════════════════════════════════════════════ */}
        <div className="relative z-10 w-full py-16 md:py-24">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
            <motion.div className="text-center mb-16" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <motion.h2
                className="text-4xl md:text-5xl lg:text-6xl font-normal mb-4"
                style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: 'rgba(127,50,34,0.85)' }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.5, 0, 0.3, 1] }}
              >
                技术优势
              </motion.h2>
              <motion.div
                className="flex justify-center"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1 }}
              >
                <InkBrushStroke width={140} color="#7F3222" />
              </motion.div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
              {ADVANTAGES.map((adv, idx) => (
                <motion.div
                  key={adv.title}
                  className="group relative rounded-[16px] p-10 transition-all duration-300"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, rgba(245,240,227,0.4) 50%, rgba(91,140,106,0.06) 100%)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(190,184,163,0.3)',
                    boxShadow: '0 4px 24px rgba(127,50,34,0.06), 0 2px 8px rgba(0,0,0,0.03)',
                  }}
                  initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: idx * 0.15, ease: [0.5, 0, 0.3, 1] }}
                  whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(127,50,34,0.1), 0 4px 12px rgba(0,0,0,0.04)' }}
                >
                  <div
                    className="absolute top-4 right-6 text-[80px] font-bold leading-none select-none"
                    style={{ color: 'rgba(127,50,34,0.04)', fontFamily: "'Ma Shan Zheng', cursive" }}
                  >
                    {adv.number}
                  </div>
                  <div className="relative z-10">
                    <motion.div
                      className="w-16 h-16 rounded-[16px] flex items-center justify-center mb-6 group-hover:bg-[#7F3222]/10 transition-colors duration-300"
                      style={{ background: 'rgba(232,227,209,0.5)' }}
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <img src={adv.icon} alt={adv.title} className="w-9 h-9 opacity-70 object-contain" />
                    </motion.div>
                    <h3
                      className="text-2xl font-medium mb-4"
                      style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: 'rgba(127,50,34,0.9)' }}
                    >
                      {adv.title}
                    </h3>
                    <p
                      className="text-lg font-light leading-relaxed"
                      style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif", color: 'rgba(127,50,34,0.6)' }}
                    >
                      {adv.desc}
                    </p>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#7F3222]/30 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* InkBrushStroke divider */}
        <div className="relative z-10 w-full py-10 flex justify-center">
          <InkBrushStroke width={300} color="#7F3222" />
        </div>

        {/* ═════════════════════════════════════════════════
            APPLICATION SCENARIOS
        ═════════════════════════════════════════════════ */}
        <div className="relative z-10 w-full py-16 md:py-24 pb-28 md:pb-36">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-8 xl:px-12">
            <motion.h2
              className="text-center text-4xl md:text-5xl lg:text-6xl font-normal mb-4"
              style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: '#7F3222' }}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {SCENARIOS.map((sc, idx) => (
                <motion.div
                  key={sc.title}
                  className="group rounded-[16px] overflow-hidden transition-all duration-500"
                  style={{
                    background: 'rgba(255,255,255,0.75)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(190,184,163,0.3)',
                    boxShadow: '0 4px 24px rgba(127,50,34,0.06), 0 2px 8px rgba(0,0,0,0.03)',
                  }}
                  initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: idx * 0.2, ease: [0.5, 0, 0.3, 1] }}
                  whileHover={{ y: -6, boxShadow: '0 20px 40px -12px rgba(127, 50, 34, 0.2)' }}
                >
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <motion.img
                      src={sc.image}
                      alt={sc.title}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.05, y: -4 }}
                      transition={{ duration: 0.7 }}
                    />
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-[#7F3222]/30 via-transparent to-[#5B8C6A]/20 pointer-events-none"
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      transition={{ duration: 0.5 }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#E8E3D1]/80 to-transparent" />
                    <h3
                      className="absolute bottom-6 left-8 text-3xl lg:text-4xl font-normal"
                      style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: '#7F3222' }}
                    >
                      {sc.title}
                    </h3>
                  </div>
                  <div className="p-10">
                    <p
                      className="text-xl font-light mb-8 leading-relaxed"
                      style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif", color: 'rgba(127,50,34,0.7)' }}
                    >
                      {sc.desc}
                    </p>
                    <ul className="text-lg font-light space-y-4" style={{ color: 'rgba(127,50,34,0.8)' }}>
                      {sc.items.map((item, i) => (
                        <ScenarioListItem key={item} item={item} index={i} />
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* ═════════════════════════════════════════════════
            BOTTOM CTA — terracotta filled style
        ═════════════════════════════════════════════════ */}
        <div className="relative z-10 w-full py-20 md:py-32 pb-24 md:pb-36 overflow-hidden">
          {/* Aurora gradient layers */}
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 'min(600px, 80vw)',
                height: 'min(600px, 80vw)',
                left: '20%',
                top: '30%',
                background: 'radial-gradient(circle, rgba(91,140,106,0.1) 0%, transparent 70%)',
                filter: 'blur(60px)',
              }}
              animate={{ x: [-20, 40, -20], y: [-30, 20, -30] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 'min(700px, 90vw)',
                height: 'min(700px, 90vw)',
                right: '15%',
                top: '20%',
                background: 'radial-gradient(circle, rgba(127,50,34,0.08) 0%, transparent 70%)',
                filter: 'blur(80px)',
              }}
              animate={{ x: [30, -40, 30], y: [20, -25, 20] }}
              transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          <div className="max-w-5xl mx-auto px-6 lg:px-8 xl:px-12 text-center relative z-10">
            <motion.h2
              className="text-3xl md:text-4xl lg:text-5xl font-normal mb-6 mt-8"
              style={{ fontFamily: "'Ma Shan Zheng', 'LXGW WenKai', cursive", color: '#7F3222' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.5, 0, 0.3, 1] }}
            >
              开启您的文化遗产修复之旅
            </motion.h2>

            <motion.p
              className="text-xl md:text-2xl mb-12 leading-relaxed"
              style={{ fontFamily: "'LXGW WenKai', 'Noto Serif SC', serif", color: 'rgba(127,50,34,0.7)' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.5, 0, 0.3, 1] }}
            >
              选择适合您需求的修复类型，体验AI赋能的文物数字化修复技术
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
                  background: 'radial-gradient(circle, rgba(127,50,34,0.2), transparent 70%)',
                  filter: 'blur(20px)',
                }}
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />

              <motion.button
                type="button"
                className="relative px-14 py-5 bg-[#7F3222] text-white text-lg lg:text-xl font-medium rounded-full shadow-lg hover:bg-[#5C2418] transition-colors duration-300 overflow-hidden"
                style={{ fontFamily: "'LXGW WenKai', 'Noto Sans SC', sans-serif" }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                {/* Shimmer sweep */}
                <motion.span
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                />
                {/* Breathing inset glow */}
                <motion.div
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  animate={{ boxShadow: ['inset 0 0 20px rgba(127,50,34,0)', 'inset 0 0 20px rgba(127,50,34,0.25)', 'inset 0 0 20px rgba(127,50,34,0)'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
                <span className="relative">探索修复功能</span>
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* WavePattern before footer */}
        <WavePattern />

        <Footer />
      </div>
      <ScrollToTopFab />
    </div>
  );
}
