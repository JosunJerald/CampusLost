import React, { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';
import { Shield, Sparkles, Activity, Lock, CheckCircle2, AlertTriangle, Eye, Cpu } from 'lucide-react';

export type GuardianVisualState =
  | 'ambient'
  | 'idle'
  | 'loading'
  | 'scanning'
  | 'authenticating'
  | 'email-focus'
  | 'password-focus'
  | 'pointer'
  | 'success'
  | 'error';

export interface AICampusGuardianProps {
  state: GuardianVisualState;
  pointerPos?: { x: number; y: number }; // Normalized coordinates [-1, 1]
  size?: number;
  compact?: boolean;
  className?: string;
  showTelemetry?: boolean;
  telemetryMessage?: string;
}

export const AICampusGuardian: React.FC<AICampusGuardianProps> = ({
  state,
  pointerPos = { x: 0, y: 0 },
  size: customSize,
  compact = false,
  className = '',
  showTelemetry = true,
  telemetryMessage,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Compute target gaze coordinates based on visual state
  let targetGazeX = pointerPos.x;
  let targetGazeY = pointerPos.y;

  if (state === 'email-focus') {
    targetGazeX = 0.55;
    targetGazeY = -0.15;
  } else if (state === 'password-focus') {
    targetGazeX = 0.15;
    targetGazeY = 0.05;
  } else if (
    state === 'loading' ||
    state === 'scanning' ||
    state === 'authenticating' ||
    state === 'success' ||
    state === 'ambient' ||
    state === 'idle'
  ) {
    targetGazeX = 0;
    targetGazeY = 0;
  }

  // Smooth organic spring physics for gaze and pupil tracking
  const springConfig = { stiffness: 120, damping: 18, mass: 0.7 };
  const gazeX = useSpring(reducedMotion ? 0 : targetGazeX, springConfig);
  const gazeY = useSpring(reducedMotion ? 0 : targetGazeY, springConfig);

  useEffect(() => {
    if (!reducedMotion) {
      gazeX.set(targetGazeX);
      gazeY.set(targetGazeY);
    }
  }, [targetGazeX, targetGazeY, reducedMotion, gazeX, gazeY]);

  // Color palettes and themed telemetry by state
  const getThemeColors = () => {
    switch (state) {
      case 'success':
        return {
          primary: '#10B981',
          secondary: '#06B6D4',
          core: '#34D399',
          glow: 'rgba(16, 185, 129, 0.45)',
          badgeBg: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
          status: 'ACCESS AUTHORIZED // IDENTITY VERIFIED',
        };
      case 'error':
        return {
          primary: '#F43F5E',
          secondary: '#FB7185',
          core: '#FDA4AF',
          glow: 'rgba(244, 63, 94, 0.45)',
          badgeBg: 'bg-rose-950/70 border-rose-500/40 text-rose-300',
          status: 'AUTHENTICATION DENIED // VERIFY CREDENTIALS',
        };
      case 'scanning':
      case 'authenticating':
        return {
          primary: '#38BDF8',
          secondary: '#60A5FA',
          core: '#E0F2FE',
          glow: 'rgba(56, 189, 248, 0.55)',
          badgeBg: 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300',
          status: 'SCANNING CAMPUS DIRECTORY & KEYS...',
        };
      case 'loading':
        return {
          primary: '#06B6D4',
          secondary: '#38BDF8',
          core: '#CFFAFE',
          glow: 'rgba(6, 182, 212, 0.5)',
          badgeBg: 'bg-cyan-950/80 border-cyan-400/50 text-cyan-200',
          status: telemetryMessage || 'INITIALIZING CAMPUS SENTINEL // CORE ACTIVATION',
        };
      case 'password-focus':
        return {
          primary: '#6366F1',
          secondary: '#38BDF8',
          core: '#C7D2FE',
          glow: 'rgba(99, 102, 241, 0.4)',
          badgeBg: 'bg-indigo-950/70 border-indigo-500/40 text-indigo-300',
          status: 'CRYPTOGRAPHIC SHIELD ACTIVE // PRIVACY LOCK',
        };
      case 'email-focus':
        return {
          primary: '#38BDF8',
          secondary: '#2563EB',
          core: '#BAE6FD',
          glow: 'rgba(56, 189, 248, 0.4)',
          badgeBg: 'bg-sky-950/70 border-sky-500/40 text-sky-300',
          status: 'RECEPTIVE // AWAITING INSTITUTIONAL ID',
        };
      case 'pointer':
        return {
          primary: '#38BDF8',
          secondary: '#1D4ED8',
          core: '#93C5FD',
          glow: 'rgba(56, 189, 248, 0.35)',
          badgeBg: 'bg-blue-950/70 border-blue-500/30 text-blue-300',
          status: 'SENTINEL ACTIVE // TRACKING USER PRESENCE',
        };
      case 'ambient':
      case 'idle':
      default:
        return {
          primary: '#2563EB',
          secondary: '#38BDF8',
          core: '#BFDBFE',
          glow: 'rgba(37, 99, 235, 0.3)',
          badgeBg: 'bg-slate-900/80 border-blue-500/25 text-slate-300',
          status: 'CAMPUS GUARDIAN ONLINE // STANDBY',
        };
    }
  };

  const theme = getThemeColors();

  // Dynamic dimension scaling
  const effectiveSize = customSize || (compact ? 220 : 340);
  const center = effectiveSize / 2;
  const coreRadius = compact ? 32 : (effectiveSize * 0.135);
  const outerRingRadius = compact ? 92 : (effectiveSize * 0.42);
  const midRingRadius = compact ? 74 : (effectiveSize * 0.34);
  const innerRingRadius = compact ? 56 : (effectiveSize * 0.26);

  const isScanning = state === 'scanning' || state === 'authenticating';
  const isLoading = state === 'loading';

  return (
    <div
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      {/* Volumetric Radial Aura */}
      <motion.div
        animate={
          reducedMotion
            ? { opacity: 0.4 }
            : {
                scale: isScanning || isLoading ? [1, 1.25, 1] : [1, 1.08, 1],
                opacity: isScanning || isLoading ? [0.45, 0.75, 0.45] : [0.3, 0.5, 0.3],
              }
        }
        transition={{
          duration: isScanning || isLoading ? 1.4 : 4.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute rounded-full pointer-events-none blur-3xl -z-10"
        style={{
          width: effectiveSize * 1.35,
          height: effectiveSize * 1.35,
          background: `radial-gradient(circle, ${theme.glow} 0%, rgba(16, 31, 60, 0) 70%)`,
        }}
      />

      {/* SVG Canvas for Layered Precision Orb & Gyroscope Rings */}
      <motion.div
        animate={
          state === 'error' && !reducedMotion
            ? { x: [-4, 4, -3, 3, -1, 1, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.45 }}
        className="relative"
        style={{ width: effectiveSize, height: effectiveSize }}
      >
        <svg
          width={effectiveSize}
          height={effectiveSize}
          viewBox={`0 0 ${effectiveSize} ${effectiveSize}`}
          className="overflow-visible"
        >
          <defs>
            <radialGradient id={`guardianCoreGlow-${effectiveSize}`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="25%" stopColor={theme.core} stopOpacity="0.95" />
              <stop offset="65%" stopColor={theme.primary} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0B1528" stopOpacity="0.9" />
            </radialGradient>

            <radialGradient id={`guardianAtmosphere-${effectiveSize}`} cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor={theme.primary} stopOpacity="0.3" />
              <stop offset="100%" stopColor={theme.secondary} stopOpacity="0" />
            </radialGradient>

            <linearGradient id={`ringGradientA-${effectiveSize}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.85" />
              <stop offset="50%" stopColor={theme.secondary} stopOpacity="0.2" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0.85" />
            </linearGradient>

            <linearGradient id={`ringGradientB-${effectiveSize}`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={theme.secondary} stopOpacity="0.9" />
              <stop offset="50%" stopColor={theme.primary} stopOpacity="0.1" />
              <stop offset="100%" stopColor={theme.secondary} stopOpacity="0.9" />
            </linearGradient>

            <filter id={`orbBloom-${effectiveSize}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Success / Loading Shockwave Pulse */}
          {(state === 'success' || isLoading) && !reducedMotion && (
            <>
              <motion.circle
                cx={center}
                cy={center}
                r={coreRadius}
                fill="none"
                stroke={theme.primary}
                strokeWidth="2.5"
                initial={{ r: coreRadius, opacity: 0.9 }}
                animate={{ r: outerRingRadius * 1.35, opacity: 0 }}
                transition={{ duration: isLoading ? 1.6 : 0.9, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.circle
                cx={center}
                cy={center}
                r={coreRadius}
                fill="none"
                stroke={theme.secondary}
                strokeWidth="1.5"
                initial={{ r: coreRadius, opacity: 0.8 }}
                animate={{ r: outerRingRadius * 1.6, opacity: 0 }}
                transition={{ duration: isLoading ? 1.8 : 1.1, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
              />
            </>
          )}

          {/* LAYER 1: Ambient Outer Celestial Ring */}
          <motion.g
            animate={
              reducedMotion
                ? {}
                : {
                    rotate: 360,
                  }
            }
            transition={{
              duration: isScanning ? 12 : isLoading ? 16 : 36,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ transformOrigin: `${center}px ${center}px` }}
          >
            <circle
              cx={center}
              cy={center}
              r={outerRingRadius}
              fill="none"
              stroke={`url(#ringGradientA-${effectiveSize})`}
              strokeWidth="1.5"
              strokeDasharray="6 8 20 8"
              opacity="0.55"
            />
            <circle cx={center} cy={center - outerRingRadius} r="2.5" fill={theme.primary} />
            <circle cx={center + outerRingRadius} cy={center} r="2" fill={theme.secondary} />
            <circle cx={center} cy={center + outerRingRadius} r="2.5" fill={theme.primary} />
            <circle cx={center - outerRingRadius} cy={center} r="2" fill={theme.secondary} />
          </motion.g>

          {/* LAYER 2: Gyro Axis Ring B (Tilted Ellipse Counter-Clockwise) */}
          <motion.g
            animate={
              reducedMotion
                ? {}
                : {
                    rotate: -360,
                  }
            }
            transition={{
              duration: isScanning ? 8 : isLoading ? 10 : 26,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ transformOrigin: `${center}px ${center}px` }}
          >
            <ellipse
              cx={center}
              cy={center}
              rx={midRingRadius}
              ry={midRingRadius * 0.72}
              fill="none"
              stroke={`url(#ringGradientB-${effectiveSize})`}
              strokeWidth="1.5"
              strokeDasharray="14 10 4 10"
              opacity="0.65"
            />
            <motion.circle
              cx={center + midRingRadius * 0.85}
              cy={center - midRingRadius * 0.35}
              r="3.2"
              fill={theme.primary}
              filter={`url(#orbBloom-${effectiveSize})`}
            />
          </motion.g>

          {/* LAYER 3: Gyro Axis Ring A (Opposite Tilted Ellipse Clockwise) */}
          <motion.g
            animate={
              reducedMotion
                ? {}
                : {
                    rotate: 360,
                  }
            }
            transition={{
              duration: isScanning ? 6 : isLoading ? 8 : 22,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ transformOrigin: `${center}px ${center}px` }}
          >
            <ellipse
              cx={center}
              cy={center}
              rx={innerRingRadius * 1.15}
              ry={innerRingRadius * 0.58}
              fill="none"
              stroke={theme.primary}
              strokeWidth="1.5"
              strokeDasharray="18 6 2 6"
              opacity="0.75"
            />
            <circle
              cx={center - innerRingRadius * 0.9}
              cy={center + innerRingRadius * 0.28}
              r="2.8"
              fill={theme.secondary}
              filter={`url(#orbBloom-${effectiveSize})`}
            />
          </motion.g>

          {/* LAYER 4: High-Velocity Scanning Arc */}
          {(isScanning || isLoading || state === 'password-focus') && !reducedMotion && (
            <motion.g
              animate={{ rotate: 360 }}
              transition={{
                duration: isScanning ? 1.2 : isLoading ? 2.0 : 3.5,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ transformOrigin: `${center}px ${center}px` }}
            >
              <circle
                cx={center}
                cy={center}
                r={innerRingRadius * 0.95}
                fill="none"
                stroke={theme.primary}
                strokeWidth="2.5"
                strokeDasharray={`40 ${innerRingRadius * 4.5}`}
                strokeLinecap="round"
                filter={`url(#orbBloom-${effectiveSize})`}
              />
            </motion.g>
          )}

          {/* LAYER 5: Parallax Core Base Atmosphere */}
          <circle
            cx={center}
            cy={center}
            r={coreRadius * 1.3}
            fill={`url(#guardianAtmosphere-${effectiveSize})`}
          />

          {/* LAYER 6: 3D Tracking Guardian Core Sphere */}
          <g>
            <circle
              cx={center}
              cy={center}
              r={coreRadius}
              fill="#070E1C"
              stroke={theme.primary}
              strokeWidth="1.5"
              opacity="0.9"
            />

            <circle
              cx={center}
              cy={center}
              r={coreRadius - 1.5}
              fill={`url(#guardianCoreGlow-${effectiveSize})`}
              filter={`url(#orbBloom-${effectiveSize})`}
            />

            {/* Dynamic Parallax Iris / Pupil Aperture */}
            <motion.g
              style={{
                x: gazeX,
                y: gazeY,
                transformOrigin: `${center}px ${center}px`,
              }}
            >
              <circle
                cx={center}
                cy={center}
                r={coreRadius * 0.48}
                fill="none"
                stroke={theme.secondary}
                strokeWidth="1.5"
                strokeDasharray="4 3"
                opacity="0.8"
              />

              <circle
                cx={center}
                cy={center}
                r={coreRadius * 0.28}
                fill={theme.core}
                filter={`url(#orbBloom-${effectiveSize})`}
              />

              <circle
                cx={center}
                cy={center}
                r={coreRadius * 0.12}
                fill="#FFFFFF"
              />

              <ellipse
                cx={center - coreRadius * 0.28}
                cy={center - coreRadius * 0.28}
                rx={coreRadius * 0.22}
                ry={coreRadius * 0.12}
                fill="#FFFFFF"
                opacity="0.65"
                transform={`rotate(-35 ${center - coreRadius * 0.28} ${center - coreRadius * 0.28})`}
              />
            </motion.g>

            {/* Inner Crosshairs */}
            <line
              x1={center - coreRadius * 0.85}
              y1={center}
              x2={center - coreRadius * 0.55}
              y2={center}
              stroke={theme.primary}
              strokeWidth="1"
              opacity="0.6"
            />
            <line
              x1={center + coreRadius * 0.55}
              y1={center}
              x2={center + coreRadius * 0.85}
              y2={center}
              stroke={theme.primary}
              strokeWidth="1"
              opacity="0.6"
            />
            <line
              x1={center}
              y1={center - coreRadius * 0.85}
              x2={center}
              y2={center - coreRadius * 0.55}
              stroke={theme.primary}
              strokeWidth="1"
              opacity="0.6"
            />
            <line
              x1={center}
              y1={center + coreRadius * 0.55}
              x2={center}
              y2={center + coreRadius * 0.85}
              stroke={theme.primary}
              strokeWidth="1"
              opacity="0.6"
            />
          </g>
        </svg>
      </motion.div>

      {/* Cybernetic Telemetry / Status Pill */}
      {showTelemetry && (
        <div className="mt-4 flex flex-col items-center gap-1.5 z-10">
          <motion.div
            key={state}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase border flex items-center gap-1.5 shadow-sm backdrop-blur-md ${theme.badgeBg}`}
          >
            {isScanning && <Activity className="w-3 h-3 animate-spin text-cyan-400" />}
            {isLoading && <Cpu className="w-3 h-3 animate-pulse text-cyan-300" />}
            {state === 'password-focus' && <Lock className="w-3 h-3 text-indigo-300" />}
            {state === 'email-focus' && <Eye className="w-3 h-3 text-sky-300" />}
            {state === 'success' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
            {state === 'error' && <AlertTriangle className="w-3 h-3 text-rose-400" />}
            {(state === 'ambient' || state === 'idle') && <Shield className="w-3 h-3 text-blue-400" />}
            {state === 'pointer' && <Sparkles className="w-3 h-3 text-blue-300" />}
            <span className="font-semibold">{theme.status}</span>
          </motion.div>

          {/* Real-time Telemetry Bars */}
          {!compact && (
            <div className="flex items-center gap-1 opacity-70">
              {[0.4, 0.8, 0.3, 0.9, 0.5, 0.7, 0.4].map((h, i) => (
                <motion.div
                  key={i}
                  animate={
                    reducedMotion
                      ? { height: 10 }
                      : {
                          height:
                            isScanning || isLoading
                              ? [6, 18, 8, 22, 6]
                              : [6 * h, 14 * h, 6 * h],
                        }
                  }
                  transition={{
                    duration: isScanning || isLoading ? 0.6 : 1.8,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: 'easeInOut',
                  }}
                  className="w-1 rounded-full bg-cyan-400/60"
                  style={{ minHeight: '4px' }}
                />
              ))}
              <span className="text-[9px] font-mono text-slate-400 ml-1.5">
                SENTINEL-EEC // LATENCY: 3ms
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
