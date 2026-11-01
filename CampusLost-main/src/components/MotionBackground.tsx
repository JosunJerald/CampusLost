import React from 'react';
import { motion } from 'framer-motion';

interface MotionBackgroundProps {
  variant?: 'hero' | 'subtle' | 'compact';
  className?: string;
}

export const MotionBackground: React.FC<MotionBackgroundProps> = ({
  variant = 'hero',
  className = '',
}) => {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Soft warm ivory / subtle sage ambient glow 1 */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.35, 0.55, 0.35],
          x: [0, 15, 0],
          y: [0, -10, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-[#EAF2ED]/60 to-[#F5F5F7]/40 dark:from-[#1E3325]/25 dark:to-transparent blur-3xl pointer-events-none"
      />

      {/* Soft ambient glow 2 */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.25, 0.45, 0.25],
          x: [0, -15, 0],
          y: [0, 12, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5,
        }}
        className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full bg-gradient-to-tr from-[#E6EFE9]/40 to-[#FBFBFD]/40 dark:from-[#1E3325]/15 dark:to-transparent blur-3xl pointer-events-none"
      />

      {variant === 'hero' && (
        <div className="absolute inset-0 bg-[radial-gradient(#1D1D1F_1px,transparent_1px)] [background-size:36px_36px] opacity-[0.015] dark:bg-[radial-gradient(#F5F5F2_1px,transparent_1px)] dark:opacity-[0.025]" />
      )}
    </div>
  );
};
