export const PREMIUM_EASE = [0.5, 0, 0.3, 1] as const;

export const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

export const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.5, 0, 0.3, 1] as const },
  },
};
