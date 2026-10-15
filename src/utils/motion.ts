import React, { useEffect, useState, useRef } from 'react';
import { TargetAndTransition, Transition, Variants } from 'framer-motion';

// Reusable Spring & Ease Timing Configurations
export const springTransition: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
};

export const gentleSpring: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 24,
};

export const smoothEase: Transition = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1],
};

// Page Transition Variants
export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.25, 0.1, 0.25, 1.0],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.18,
      ease: 'easeInOut',
    },
  },
};

// Staggered Container Variants
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

// Children Item Fade Up Variants
export const itemFadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const itemScaleUp: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: gentleSpring,
  },
};

// Interactive Micro-Interactions Props
export const buttonPressProps = {
  whileHover: { scale: 1.02 } as TargetAndTransition,
  whileTap: { scale: 0.98 } as TargetAndTransition,
};

export const cardInteractiveProps = {
  whileHover: {
    y: -4,
    transition: { duration: 0.22, ease: 'easeOut' },
  } as TargetAndTransition,
  whileTap: { scale: 0.99 } as TargetAndTransition,
};

// Animated Number Counter Component
interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 800,
  prefix = '',
  suffix = '',
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(0);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startVal = isInitialMount.current ? 0 : prevValueRef.current;
    isInitialMount.current = false;
    const diff = value - startVal;

    if (diff === 0) {
      setDisplayValue(value);
      return;
    }

    const startTime = performance.now();

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Quartic ease-out: 1 - (1 - progress)^4
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(startVal + diff * easeProgress);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        setDisplayValue(value);
        prevValueRef.current = value;
      }
    };

    const frameId = requestAnimationFrame(updateCounter);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return React.createElement('span', { className }, prefix, displayValue.toLocaleString(), suffix);
};
