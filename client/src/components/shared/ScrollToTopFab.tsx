import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function ScrollToTopFab() {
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
