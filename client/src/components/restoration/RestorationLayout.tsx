import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import MobileMenu from '@/components/MobileMenu';
import StickyHeader from '@/components/StickyHeader';

interface RestorationLayoutProps {
  backgroundImage: string;
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  resultsSection?: React.ReactNode;
  actionsSection: React.ReactNode;
}

export default function RestorationLayout({
  backgroundImage,
  leftPanel,
  rightPanel,
  resultsSection,
  actionsSection,
}: RestorationLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 500], [0, 60]);

  return (
    <div className="w-full bg-[#E8E3D1] overflow-hidden font-sans min-h-screen relative">
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      {/* Background: image with heavy parchment overlay - barely visible texture */}
      <motion.div className="fixed inset-0 z-0" style={{ y: backgroundY }}>
        <img
          className="w-full h-full object-cover"
          src={backgroundImage}
          alt=""
        />
        {/* Heavy overlay: image becomes a very subtle hint, not distracting */}
        <div className="absolute inset-0 bg-[#E8E3D1]/[0.82]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#E8E3D1]/20 via-transparent to-[#E8E3D1]/40" />
      </motion.div>

      {/* Header */}
      <StickyHeader onMobileMenuOpen={() => setIsMobileMenuOpen(true)} theme="light" />

      {/* Main Content - full viewport width with minimal padding */}
      <div className="relative z-5 pt-20 pb-12 px-3 sm:px-4 md:px-5 lg:px-6">
        <div className="w-full">
          {/* Two-column layout - fills viewport */}
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-5">
            {/* Left Panel - Upload area */}
            <motion.div
              className="w-full lg:w-[42%]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.5, 0, 0.3, 1], delay: 0.1 }}
            >
              {leftPanel}
            </motion.div>

            {/* Right Panel - Settings */}
            <motion.div
              className="w-full lg:w-[58%]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.5, 0, 0.3, 1], delay: 0.2 }}
            >
              {rightPanel}
            </motion.div>
          </div>

          {/* Actions row - full width, compact */}
          <motion.div
            className="mt-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            {actionsSection}
          </motion.div>

          {/* Results Section */}
          <div aria-live="polite" aria-atomic="true">
            {resultsSection && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                {resultsSection}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
