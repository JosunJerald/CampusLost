import React, { useEffect, useState, useMemo } from 'react';
import { motion, useSpring } from 'framer-motion';

interface CampusNightEnvironmentProps {
  pointerPos: { x: number; y: number }; // Normalized [-1, 1]
  className?: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export const CampusNightEnvironment: React.FC<CampusNightEnvironmentProps> = ({
  pointerPos,
  className = '',
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Soft parallax spring for background depth
  const springConfig = { stiffness: 60, damping: 25 };
  const bgParallaxX = useSpring(reducedMotion ? 0 : -pointerPos.x * 12, springConfig);
  const bgParallaxY = useSpring(reducedMotion ? 0 : -pointerPos.y * 8, springConfig);

  useEffect(() => {
    if (!reducedMotion) {
      bgParallaxX.set(-pointerPos.x * 12);
      bgParallaxY.set(-pointerPos.y * 8);
    }
  }, [pointerPos, reducedMotion, bgParallaxX, bgParallaxY]);

  // Pre-generate deterministic floating particles
  const particles: Particle[] = useMemo(() => {
    const list: Particle[] = [];
    for (let i = 0; i < 28; i++) {
      list.push({
        id: i,
        x: (i * 3.7 + 12) % 100,
        y: (i * 7.3 + 8) % 100,
        size: (i % 3) * 1 + 1.5,
        duration: 8 + (i % 7) * 2,
        delay: (i % 5) * 1.2,
        opacity: 0.2 + (i % 4) * 0.15,
      });
    }
    return list;
  }, []);

  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Deep Navy Atmosphere Background Base */}
      <div className="absolute inset-0 bg-[#070D1A]" />

      {/* Layered Volumetric Light Cones & Radial Halos */}
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-radial from-blue-600/15 via-blue-950/20 to-transparent blur-3xl" />
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] rounded-full bg-radial from-cyan-500/10 via-indigo-950/15 to-transparent blur-3xl" />
      <div className="absolute -bottom-40 right-10 w-[700px] h-[600px] rounded-full bg-radial from-blue-700/15 via-slate-900/30 to-transparent blur-3xl" />

      {/* Digital Campus Grid Floor Perspective */}
      <div
        className="absolute bottom-0 inset-x-0 h-64 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(56, 189, 248, 0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(56, 189, 248, 0.15) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
        }}
      />

      {/* Floating Ambient Dust & Luminous Data Points */}
      {!reducedMotion &&
        particles.map((p) => (
          <motion.div
            key={p.id}
            animate={{
              y: [`${p.y}%`, `${(p.y - 12 + 100) % 100}%`],
              opacity: [p.opacity * 0.4, p.opacity, p.opacity * 0.4],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-cyan-400"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              boxShadow: `0 0 8px 1px rgba(56, 189, 248, 0.5)`,
            }}
          />
        ))}

      {/* Stylized Futuristic Campus Skyline Backdrop (Silhouette with Cyan Windows & Light Tracks) */}
      <motion.div
        style={{ x: bgParallaxX, y: bgParallaxY }}
        className="absolute bottom-0 inset-x-0 h-44 opacity-25 flex items-end justify-between px-6 z-0"
      >
        <svg
          viewBox="0 0 1200 240"
          className="w-full h-full preserve-3d"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="buildingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0B1329" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="lightTrack" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Campus Architectural Blocks */}
          <rect x="20" y="90" width="85" height="150" fill="url(#buildingGrad)" />
          <rect x="40" y="110" width="10" height="14" fill="#38BDF8" opacity="0.6" />
          <rect x="65" y="110" width="10" height="14" fill="#38BDF8" opacity="0.75" />
          <rect x="40" y="140" width="10" height="14" fill="#38BDF8" opacity="0.4" />
          <rect x="65" y="140" width="10" height="14" fill="#38BDF8" opacity="0.7" />

          {/* Library / Auditorium Central Dome Structure */}
          <path d="M 120 240 L 120 120 Q 180 60 240 120 L 240 240 Z" fill="url(#buildingGrad)" />
          <circle cx="180" cy="110" r="14" fill="#0284C7" opacity="0.5" />
          <line x1="180" y1="60" x2="180" y2="40" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="180" cy="38" r="3" fill="#38BDF8" />

          {/* Computer Science & Engineering Tower */}
          <rect x="260" y="50" width="110" height="190" fill="url(#buildingGrad)" />
          <rect x="280" y="70" width="12" height="16" fill="#38BDF8" opacity="0.8" />
          <rect x="305" y="70" width="12" height="16" fill="#38BDF8" opacity="0.9" />
          <rect x="330" y="70" width="12" height="16" fill="#38BDF8" opacity="0.5" />
          <rect x="280" y="100" width="12" height="16" fill="#38BDF8" opacity="0.6" />
          <rect x="305" y="100" width="12" height="16" fill="#38BDF8" opacity="0.8" />
          <rect x="330" y="100" width="12" height="16" fill="#38BDF8" opacity="0.7" />
          <rect x="280" y="130" width="12" height="16" fill="#38BDF8" opacity="0.5" />
          <rect x="305" y="130" width="12" height="16" fill="#38BDF8" opacity="0.9" />

          {/* Science & Research Center */}
          <rect x="390" y="100" width="160" height="140" fill="url(#buildingGrad)" />
          <line x1="390" y1="120" x2="550" y2="120" stroke="#38BDF8" strokeWidth="1" opacity="0.5" />
          <line x1="390" y1="150" x2="550" y2="150" stroke="#38BDF8" strokeWidth="1" opacity="0.5" />

          {/* Administration Wing */}
          <rect x="570" y="80" width="130" height="160" fill="url(#buildingGrad)" />
          <rect x="590" y="100" width="14" height="20" fill="#38BDF8" opacity="0.6" />
          <rect x="620" y="100" width="14" height="20" fill="#38BDF8" opacity="0.75" />
          <rect x="650" y="100" width="14" height="20" fill="#38BDF8" opacity="0.6" />

          {/* Right Campus Complex */}
          <rect x="720" y="110" width="180" height="130" fill="url(#buildingGrad)" />
          <rect x="920" y="60" width="140" height="180" fill="url(#buildingGrad)" />
          <rect x="945" y="85" width="14" height="18" fill="#38BDF8" opacity="0.8" />
          <rect x="975" y="85" width="14" height="18" fill="#38BDF8" opacity="0.6" />
          <rect x="1005" y="85" width="14" height="18" fill="#38BDF8" opacity="0.7" />

          <rect x="1080" y="120" width="100" height="120" fill="url(#buildingGrad)" />

          {/* Luminous Light Trail / Circuit Transit Line */}
          <path
            d="M 0 210 Q 300 200 600 215 T 1200 205"
            stroke="url(#lightTrack)"
            strokeWidth="2.5"
            fill="none"
          />
        </svg>
      </motion.div>
    </div>
  );
};
