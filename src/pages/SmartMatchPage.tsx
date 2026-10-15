import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  MapPin,
  Calendar,
  Lock,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Bookmark,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Info,
  Scale,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateMatchScore } from '../utils/matchingAlgorithm';
import { ClaimModal } from '../components/ClaimModal';
import { ItemReport } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedCounter, springTransition, smoothEase } from '../utils/motion';

export const SmartMatchPage: React.FC = () => {
  const { items } = useApp();
  const navigate = useNavigate();

  const [threshold, setThreshold] = useState<number>(50);
  const [candidateIndex, setCandidateIndex] = useState<number>(0);
  const [dismissedMatchIds, setDismissedMatchIds] = useState<Set<string>>(new Set());
  const [savedMatchIds, setSavedMatchIds] = useState<Set<string>>(new Set());
  const [claimModalItem, setClaimModalItem] = useState<ItemReport | null>(null);

  // Compute all potential matches between lost and found items
  const matchCandidates = useMemo(() => {
    const lostItems = items.filter((i) => i.type === 'lost' && i.status !== 'returned');
    const foundItems = items.filter((i) => i.type === 'found' && i.status !== 'returned');

    const results: Array<{
      id: string;
      lost: ItemReport;
      found: ItemReport;
      score: number;
      factors: ReturnType<typeof calculateMatchScore>['factors'];
    }> = [];

    lostItems.forEach((lost) => {
      foundItems.forEach((found) => {
        const matchId = `match-${lost.id}-${found.id}`;
        if (dismissedMatchIds.has(matchId)) return;

        const { totalScore, factors } = calculateMatchScore(lost, found);
        if (totalScore >= threshold) {
          results.push({
            id: matchId,
            lost,
            found,
            score: totalScore,
            factors,
          });
        }
      });
    });

    return results.sort((a, b) => b.score - a.score);
  }, [items, threshold, dismissedMatchIds]);

  const currentCandidate = matchCandidates[candidateIndex] || matchCandidates[0];

  const handleNext = () => {
    if (candidateIndex < matchCandidates.length - 1) {
      setCandidateIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (candidateIndex > 0) {
      setCandidateIndex((i) => i - 1);
    }
  };

  const handleDismiss = (id: string) => {
    setDismissedMatchIds((prev) => new Set([...prev, id]));
    if (candidateIndex >= matchCandidates.length - 1 && candidateIndex > 0) {
      setCandidateIndex((i) => i - 1);
    }
  };

  const handleSave = (id: string) => {
    setSavedMatchIds((prev) => new Set([...prev, id]));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold border border-blue-200 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-[#2563EB]" /> Deterministic Correlation Engine
            </span>
            <span className="text-xs text-[#64748B] font-mono">
              Correlation Candidates: {matchCandidates.length}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] mt-1.5">
            Smart Match Verification Studio
          </h1>
          <p className="text-xs text-[#64748B]">
            Side-by-side algorithmic property correlation with explainable 4-vector factor breakdowns.
          </p>
        </div>

        {/* Threshold and candidate selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-xl text-xs shadow-xs">
            <Sliders className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="text-[#64748B] font-medium">Score Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value));
                setCandidateIndex(0);
              }}
              className="bg-transparent font-bold text-[#2563EB] outline-hidden cursor-pointer"
            >
              <option value={40} className="bg-white text-[#0F172A]">40%+ (Broad)</option>
              <option value={50} className="bg-white text-[#0F172A]">50%+ (Moderate)</option>
              <option value={70} className="bg-white text-[#0F172A]">70%+ (High)</option>
              <option value={85} className="bg-white text-[#0F172A]">85%+ (Strict)</option>
            </select>
          </div>

          {matchCandidates.length > 0 && (
            <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] p-1 rounded-xl text-xs shadow-xs">
              <button
                onClick={handlePrev}
                disabled={candidateIndex === 0}
                className="p-1 rounded-lg text-[#0F172A] hover:bg-slate-100 disabled:opacity-30 transition-colors"
                title="Previous Candidate"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold text-[#0F172A]">
                {candidateIndex + 1} of {matchCandidates.length}
              </span>
              <button
                onClick={handleNext}
                disabled={candidateIndex === matchCandidates.length - 1}
                className="p-1 rounded-lg text-[#0F172A] hover:bg-slate-100 disabled:opacity-30 transition-colors"
                title="Next Candidate"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Studio View */}
      {matchCandidates.length === 0 ? (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springTransition}
          className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-12 text-center space-y-4 shadow-xs"
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-[#2563EB]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-[#0F172A]">
              No matching pairs meet the current threshold ({threshold}%)
            </h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              Try lowering the threshold to 40% to inspect broad cross-references, or report new lost or found property.
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setThreshold(40)}
            className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-semibold rounded-xl hover:bg-[#1D4ED8] transition-colors shadow-xs"
          >
            Lower Threshold to 40%
          </motion.button>
        </motion.section>
      ) : (
        <AnimatePresence mode="wait">
          <motion.section
            key={currentCandidate.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* LEFT: Lost Report Specification */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] animate-pulse"></span>
                    <span className="font-bold text-sm text-[#0F172A]">Loss Report</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-[#2563EB]">
                    {currentCandidate.lost.id}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    {currentCandidate.lost.title}
                  </h2>
                  <p className="text-xs text-[#2563EB] font-medium mt-0.5">
                    {currentCandidate.lost.category}
                  </p>
                </div>

                <div className="space-y-3 pt-1 text-xs text-[#64748B]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#0F172A]">Last Seen Location:</div>
                      <div>
                        {currentCandidate.lost.building} ({currentCandidate.lost.specificLocation})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#0F172A]">Incident Date &amp; Window:</div>
                      <div>
                        {currentCandidate.lost.date} — {currentCandidate.lost.timeWindow}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl space-y-1">
                    <div className="font-semibold text-[#0F172A]">Public Description:</div>
                    <p className="leading-relaxed text-[#64748B]">{currentCandidate.lost.description}</p>
                  </div>

                  {/* Confidential identifying detail */}
                  <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                      <Lock className="w-3.5 h-3.5 text-amber-600" /> Confidential Identifying Clue
                    </div>
                    <p className="text-amber-900 text-[11px] leading-relaxed font-medium">
                      "{currentCandidate.lost.privateProof}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B] flex items-center justify-between">
                <span>Reported by: <strong className="text-[#0F172A]">{currentCandidate.lost.reporterName}</strong></span>
                <span className="text-emerald-700 font-bold">Active Record</span>
              </div>
            </motion.div>

            {/* CENTER: Calculated Score Gauge & Factors */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="lg:col-span-4 bg-white border-2 border-[#2563EB]/40 rounded-2xl sm:rounded-3xl p-6 shadow-md flex flex-col justify-between text-center space-y-4"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#2563EB] text-white text-xs font-bold mx-auto shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" /> Calculated Match Confidence
                </div>

                {/* Big Circular Score Display (SVG Radial Gauge) */}
                <div className="py-2 flex flex-col items-center">
                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    {/* Ambient Glow Aura */}
                    <div className="absolute inset-2 rounded-full bg-radial from-blue-100/70 via-cyan-50/30 to-transparent blur-md -z-10" />

                    <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 150 150">
                      <defs>
                        <linearGradient id="smartMatchGaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#2563EB" />
                          <stop offset="50%" stopColor="#3B82F6" />
                          <stop offset="100%" stopColor="#06B6D4" />
                        </linearGradient>
                        <filter id="gaugeGlowShadow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="0" stdDeviation="3.5" floodColor="#2563EB" floodOpacity="0.35" />
                        </filter>
                      </defs>

                      {/* Background circular track */}
                      <circle
                        cx="75"
                        cy="75"
                        r="58"
                        fill="transparent"
                        stroke="#E2E8F0"
                        strokeWidth="10"
                      />

                      {/* Animated circular progress stroke */}
                      <motion.circle
                        cx="75"
                        cy="75"
                        r="58"
                        fill="transparent"
                        stroke="url(#smartMatchGaugeGradient)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={364.425}
                        initial={{ strokeDashoffset: 364.425 }}
                        animate={{
                          strokeDashoffset:
                            364.425 * (1 - Math.max(0, Math.min(100, currentCandidate.score)) / 100),
                        }}
                        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                        filter="url(#gaugeGlowShadow)"
                      />
                    </svg>

                    {/* Numeric Count-up Center */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-4xl font-black text-[#0F172A] leading-none tracking-tight">
                        <AnimatedCounter value={currentCandidate.score} duration={1100} />
                      </span>
                      <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mt-1.5">
                        Out of 100
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-sm font-bold text-[#0F172A]">
                    {currentCandidate.score >= 80
                      ? 'High-Confidence Match Candidate'
                      : currentCandidate.score >= 60
                      ? 'Probable Compatibility Correlation'
                      : 'Partial Feature Alignment'}
                  </div>
                  <p className="text-[11px] text-[#64748B] max-w-xs mx-auto mt-1 leading-relaxed">
                    Calculated deterministically by evaluating 4 weighted campus correlation vectors.
                  </p>
                </div>

                {/* Factor Breakdown Bars */}
                <div className="space-y-2.5 text-left bg-slate-50 p-4 rounded-2xl border border-[#E2E8F0]">
                  {/* Factor 1: Category Alignment */}
                  <div className="group p-2 -mx-1.5 rounded-xl transition-all duration-200 hover:bg-white hover:border-[#E2E8F0] border border-transparent hover:shadow-xs">
                    <div className="flex justify-between text-xs mb-1.5 font-semibold">
                      <span className="text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        Category Alignment (35%)
                      </span>
                      <span className="text-[#2563EB] font-bold font-mono">
                        <AnimatedCounter value={currentCandidate.factors.categoryScore} duration={850} />%
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden p-0.5 border border-slate-300/40 relative"
                      role="progressbar"
                      aria-valuenow={currentCandidate.factors.categoryScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Category Alignment: 35% weight"
                    >
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#101F3C] via-[#2563EB] to-[#0284C7] rounded-full relative overflow-hidden group-hover:shadow-[0_0_10px_rgba(37,99,235,0.35)] transition-shadow duration-200"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.categoryScore}%` }}
                        transition={{ duration: 0.75, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep pointer-events-none" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Factor 2: Campus Facility Proximity */}
                  <div className="group p-2 -mx-1.5 rounded-xl transition-all duration-200 hover:bg-white hover:border-[#E2E8F0] border border-transparent hover:shadow-xs">
                    <div className="flex justify-between text-xs mb-1.5 font-semibold">
                      <span className="text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        Campus Facility Proximity (25%)
                      </span>
                      <span className="text-[#2563EB] font-bold font-mono">
                        <AnimatedCounter value={currentCandidate.factors.locationScore} duration={850} />%
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden p-0.5 border border-slate-300/40 relative"
                      role="progressbar"
                      aria-valuenow={currentCandidate.factors.locationScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Campus Facility Proximity: 25% weight"
                    >
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#101F3C] via-[#2563EB] to-[#0284C7] rounded-full relative overflow-hidden group-hover:shadow-[0_0_10px_rgba(37,99,235,0.35)] transition-shadow duration-200"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.locationScore}%` }}
                        transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep pointer-events-none" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Factor 3: Timestamp Alignment */}
                  <div className="group p-2 -mx-1.5 rounded-xl transition-all duration-200 hover:bg-white hover:border-[#E2E8F0] border border-transparent hover:shadow-xs">
                    <div className="flex justify-between text-xs mb-1.5 font-semibold">
                      <span className="text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        Timestamp Alignment (20%)
                      </span>
                      <span className="text-[#2563EB] font-bold font-mono">
                        <AnimatedCounter value={currentCandidate.factors.dateScore} duration={850} />%
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden p-0.5 border border-slate-300/40 relative"
                      role="progressbar"
                      aria-valuenow={currentCandidate.factors.dateScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Timestamp Alignment: 20% weight"
                    >
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#101F3C] via-[#2563EB] to-[#0284C7] rounded-full relative overflow-hidden group-hover:shadow-[0_0_10px_rgba(37,99,235,0.35)] transition-shadow duration-200"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.dateScore}%` }}
                        transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep pointer-events-none" />
                      </motion.div>
                    </div>
                  </div>

                  {/* Factor 4: Lexical & Brand Overlap */}
                  <div className="group p-2 -mx-1.5 rounded-xl transition-all duration-200 hover:bg-white hover:border-[#E2E8F0] border border-transparent hover:shadow-xs">
                    <div className="flex justify-between text-xs mb-1.5 font-semibold">
                      <span className="text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        Lexical &amp; Brand Overlap (20%)
                      </span>
                      <span className="text-[#2563EB] font-bold font-mono">
                        <AnimatedCounter value={currentCandidate.factors.textScore} duration={850} />%
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden p-0.5 border border-slate-300/40 relative"
                      role="progressbar"
                      aria-valuenow={currentCandidate.factors.textScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Lexical & Brand Overlap: 20% weight"
                    >
                      <motion.div
                        className="h-full bg-gradient-to-r from-[#101F3C] via-[#2563EB] to-[#0284C7] rounded-full relative overflow-hidden group-hover:shadow-[0_0_10px_rgba(37,99,235,0.35)] transition-shadow duration-200"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.textScore}%` }}
                        transition={{ duration: 0.75, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-sweep pointer-events-none" />
                      </motion.div>
                    </div>
                  </div>
                </div>

                {/* Explanations summary */}
                <div className="text-left bg-slate-50 p-3.5 rounded-2xl border border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
                  <div className="font-bold text-[#0F172A]">Why points were assigned:</div>
                  <ul className="list-disc list-inside space-y-0.5 text-[#64748B]">
                    {currentCandidate.factors.explanations.map((exp, idx) => (
                      <li key={idx} className="leading-snug">
                        {exp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actions Cluster */}
              <div className="pt-2 space-y-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setClaimModalItem(currentCandidate.found)}
                  className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Initiate Ownership Verification Claim
                </motion.button>

                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleDismiss(currentCandidate.id)}
                    className="flex-1 py-2 bg-white hover:bg-slate-50 border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    Not My Item
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSave(currentCandidate.id)}
                    className="flex-1 py-2 bg-white hover:bg-slate-50 border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        savedMatchIds.has(currentCandidate.id)
                          ? 'fill-[#2563EB] text-[#2563EB]'
                          : 'text-[#64748B]'
                      }`}
                    />
                    {savedMatchIds.has(currentCandidate.id) ? 'Saved' : 'Save for Later'}
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* RIGHT: Found Item Specification */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                    <span className="font-bold text-sm text-[#0F172A]">Found Item Candidate</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {currentCandidate.found.id}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    {currentCandidate.found.title}
                  </h2>
                  <p className="text-xs text-[#2563EB] font-medium mt-0.5">
                    {currentCandidate.found.category}
                  </p>
                </div>

                <div className="space-y-3 pt-1 text-xs text-[#64748B]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#0F172A]">Discovered Location:</div>
                      <div>
                        {currentCandidate.found.building} ({currentCandidate.found.specificLocation})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#0F172A]">Date &amp; Discovery Time:</div>
                      <div>
                        {currentCandidate.found.date} — {currentCandidate.found.timeWindow}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl space-y-1">
                    <div className="font-semibold text-[#0F172A]">Intake Notes:</div>
                    <p className="leading-relaxed text-[#64748B]">{currentCandidate.found.description}</p>
                  </div>

                  {/* Custody locker notice */}
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Physical Custody Secure
                    </div>
                    <p className="text-emerald-900 text-[11px] leading-relaxed">
                      Deposited at Admin Block Custody Office in{' '}
                      <strong className="text-[#0F172A]">{currentCandidate.found.custodyLocker || 'Locker #14B'}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B] flex items-center justify-between">
                <span>Intake by: <strong className="text-[#0F172A]">{currentCandidate.found.reporterName}</strong></span>
                <span className="text-[#2563EB] font-bold">Ready for Claim Review</span>
              </div>
            </motion.div>
          </motion.section>
        </AnimatePresence>
      )}

      {/* Trust & Transparency Note */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 text-xs text-[#64748B] flex items-start gap-3 shadow-xs">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <span className="font-bold text-[#0F172A]">
            Deterministic Algorithm Disclaimer:
          </span>{' '}
          Calculated scores indicate property feature correlation based on category taxonomy, building proximity, dates, and text keywords. Potential matches are recommendations to assist student recovery and do not constitute legal proof of ownership.
        </div>
      </section>

      {/* Claim Modal */}
      <ClaimModal
        item={claimModalItem}
        isOpen={!!claimModalItem}
        onClose={() => setClaimModalItem(null)}
        onSuccess={() => navigate('/claims')}
      />
    </div>
  );
};
