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
      {/* Primary Luminous Orb 1 */}
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.18, 0.28, 0.18],
          x: [0, 20, 0],
          y: [0, -15, 0],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-24 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-400/20 blur-3xl"
      />

      {/* Primary Luminous Orb 2 */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.12, 0.22, 0.12],
          x: [0, -25, 0],
          y: [0, 20, 0],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5,
        }}
        className="absolute -bottom-24 -left-20 w-96 h-96 rounded-full bg-gradient-to-tr from-indigo-600/25 to-blue-400/15 blur-3xl"
      />

      {variant === 'hero' && (
        <>
          {/* Subtle Electric Cyan Accent Trail */}
          <motion.div
            animate={{
              opacity: [0.08, 0.18, 0.08],
              scale: [0.95, 1.05, 0.95],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[520px] h-64 bg-radial from-cyan-400/15 via-blue-600/10 to-transparent blur-2xl"
          />

          {/* Minimal Floating Decorative Grid Points */}
          <div className="absolute inset-0 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.07]" />
        </>
      )}

      {/* Decorative Rotating Geometric Ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 60,
          repeat: Infinity,
          ease: 'linear',
        }}
        className="absolute -top-32 right-12 w-80 h-80 rounded-full border border-blue-400/10 pointer-events-none"
      />
    </div>
  );
};
