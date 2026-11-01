import React, { useState, useMemo, useEffect } from 'react';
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
  Cpu,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateMatchScore } from '../utils/matchingAlgorithm';
import { ClaimModal } from '../components/ClaimModal';
import { ItemReport } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedCounter } from '../utils/motion';

export const SmartMatchPage: React.FC = () => {
  const { items } = useApp();
  const navigate = useNavigate();

  const [threshold, setThreshold] = useState<number>(50);
  const [candidateIndex, setCandidateIndex] = useState<number>(0);
  const [dismissedMatchIds, setDismissedMatchIds] = useState<Set<string>>(new Set());
  const [savedMatchIds, setSavedMatchIds] = useState<Set<string>>(new Set());
  const [claimModalItem, setClaimModalItem] = useState<ItemReport | null>(null);

  // Java Backend Engine calculation state
  const [javaVerified, setJavaVerified] = useState<boolean>(false);
  const [javaScore, setJavaScore] = useState<number | null>(null);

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

  // Request similarity score calculation from Java Spring Boot Backend (Port 8080) with Visual Hashing
  useEffect(() => {
    if (!currentCandidate) return;

    let isMounted = true;
    setJavaVerified(false);

    fetch('http://localhost:8080/api/custody/match-score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lostTitle: currentCandidate.lost.title,
        lostDescription: currentCandidate.lost.description,
        foundTitle: currentCandidate.found.title,
        foundDescription: currentCandidate.found.description,
        lostBuilding: currentCandidate.lost.building,
        foundBuilding: currentCandidate.found.building,
        lostImageUrl: (currentCandidate.lost as any).imageUrl || '',
        foundImageUrl: (currentCandidate.found as any).imageUrl || '',
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Java endpoint unavailable');
        return res.json();
      })
      .then((data) => {
        if (isMounted && data && typeof data.matchScore === 'number') {
          setJavaScore(Math.round(data.matchScore));
          setJavaVerified(true);
          console.log('⚡ Smart Match scored by Java Vision Core (port 8080):', data);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setJavaVerified(false);
          setJavaScore(null);
          console.warn('Java match engine standby; using client algorithm fallback:', err);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [currentCandidate]);

  const displayScore = javaVerified && javaScore !== null ? javaScore : currentCandidate?.score || 0;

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
    <div className="space-y-6 pb-16">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] text-xs font-medium border border-[#D1E2D7] dark:border-[#8BB79A]/20 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Algorithmic Correlation
            </span>
            <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-mono">
              Candidates: {matchCandidates.length}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight mt-1.5">
            Smart Match Center
          </h1>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
            Side-by-side property correlation with visual comparison and campus proximity analysis.
          </p>
        </div>

        {/* Threshold and candidate selector */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] px-3.5 py-1.5 rounded-full text-xs shadow-xs">
            <Sliders className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span className="text-[#6E6E73] dark:text-[#A6AAA6]">Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value));
                setCandidateIndex(0);
              }}
              className="bg-transparent font-medium text-[#2D5A43] dark:text-[#8BB79A] outline-hidden cursor-pointer"
            >
              <option value={40} className="bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2]">40%+ (Broad)</option>
              <option value={50} className="bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2]">50%+ (Moderate)</option>
              <option value={70} className="bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2]">70%+ (High)</option>
              <option value={85} className="bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2]">85%+ (Strict)</option>
            </select>
          </div>

          {matchCandidates.length > 0 && (
            <div className="flex items-center gap-1 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] p-1 rounded-full text-xs shadow-xs">
              <button
                onClick={handlePrev}
                disabled={candidateIndex === 0}
                className="p-1 rounded-full text-[#1D1D1F] dark:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] disabled:opacity-30 transition-colors cursor-pointer"
                title="Previous Candidate"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-medium text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">
                {candidateIndex + 1} / {matchCandidates.length}
              </span>
              <button
                onClick={handleNext}
                disabled={candidateIndex === matchCandidates.length - 1}
                className="p-1 rounded-full text-[#1D1D1F] dark:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] disabled:opacity-30 transition-colors cursor-pointer"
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
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-12 text-center space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
              No matches meeting the current threshold ({threshold}%)
            </h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] max-w-md mx-auto">
              Try adjusting the threshold to 40% to inspect broad correlations, or submit a new report.
            </p>
          </div>
          <button
            onClick={() => setThreshold(40)}
            className="px-5 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full transition-colors shadow-xs cursor-pointer"
          >
            Adjust Threshold to 40%
          </button>
        </motion.section>
      ) : (
        <AnimatePresence mode="wait">
          <motion.section
            key={currentCandidate.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* LEFT: Lost Report Specification */}
            <div className="lg:col-span-4 bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]"></span>
                    <span className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Reported Lost</span>
                  </div>
                  <span className="text-xs font-mono text-[#2D5A43] dark:text-[#8BB79A] px-2 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20">
                    #{currentCandidate.lost.id}
                  </span>
                </div>

                {/* Lost Image Thumbnail Preview */}
                {(currentCandidate.lost as any).imageUrl && (
                  <div className="w-full h-44 rounded-2xl overflow-hidden border border-black/[0.04] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#292D2A] relative">
                    <img
                      src={(currentCandidate.lost as any).imageUrl}
                      alt={currentCandidate.lost.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-0.5 bg-black/60 backdrop-blur-md text-white rounded-full text-[10px] font-medium flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" /> Photo Attached
                    </div>
                  </div>
                )}

                <div>
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    {currentCandidate.lost.title}
                  </h2>
                  <p className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium mt-0.5">
                    {currentCandidate.lost.category}
                  </p>
                </div>

                <div className="space-y-3 pt-1 text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Last Seen:</div>
                      <div>
                        {currentCandidate.lost.building} ({currentCandidate.lost.specificLocation})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Date &amp; Window:</div>
                      <div>
                        {currentCandidate.lost.date} · {currentCandidate.lost.timeWindow}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl space-y-1">
                    <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Public Description:</div>
                    <p className="leading-relaxed text-[#6E6E73] dark:text-[#A6AAA6]">{currentCandidate.lost.description}</p>
                  </div>

                  {/* Confidential identifying detail */}
                  <div className="p-3.5 bg-[#F9FBF9] dark:bg-[#1E2620] border border-[#D2E4D8] dark:border-[#8BB79A]/20 rounded-2xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
                      <Lock className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Confidential Identifying Clue
                    </div>
                    <p className="text-[#557563] dark:text-[#A6AAA6] text-[11px] leading-relaxed">
                      "{currentCandidate.lost.privateProof || 'Identifying marks logged on file.'}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-xs text-[#86868B] dark:text-[#A6AAA6] flex items-center justify-between">
                <span>Reporter: <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-medium">{currentCandidate.lost.reporterName || 'Student'}</strong></span>
                <span className="text-[#2D5A43] dark:text-[#8BB79A] font-medium">Active Record</span>
              </div>
            </div>

            {/* CENTER: Calculated Score Gauge & Factors */}
            <div className="lg:col-span-4 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] flex flex-col justify-between text-center space-y-4">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-xs font-medium mx-auto">
                  <Sparkles className="w-3.5 h-3.5" /> Correlation Score
                </div>

                {/* Java Backend Active Tag */}
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                  <Cpu className={`w-3.5 h-3.5 ${javaVerified ? 'text-[#2D5A43] dark:text-[#8BB79A]' : 'text-[#86868B] dark:text-[#A6AAA6]'}`} />
                  <span>Engine: </span>
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${javaVerified ? 'bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20' : 'bg-[#F5F5F7] dark:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2]'}`}>
                    {javaVerified ? 'Java Vision & SmartMatch (Port 8080)' : 'Client Correlation Alg'}
                  </span>
                </div>

                {/* Score Display (SVG Radial Gauge) */}
                <div className="py-2 flex flex-col items-center">
                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 150 150">
                      <circle
                        cx="75"
                        cy="75"
                        r="58"
                        fill="transparent"
                        className="stroke-[#F5F5F7] dark:stroke-[#292D2A]"
                        strokeWidth="8"
                      />
                      <motion.circle
                        cx="75"
                        cy="75"
                        r="58"
                        fill="transparent"
                        className="stroke-[#2D5A43] dark:stroke-[#8BB79A]"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={364.425}
                        initial={{ strokeDashoffset: 364.425 }}
                        animate={{
                          strokeDashoffset:
                            364.425 * (1 - Math.max(0, Math.min(100, displayScore)) / 100),
                        }}
                        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-4xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] leading-none tracking-tight font-mono">
                        <AnimatedCounter value={displayScore} duration={1000} />
                      </span>
                      <span className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] uppercase tracking-wider mt-1.5">
                        out of 100
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    {displayScore >= 80
                      ? 'High-Confidence Match'
                      : displayScore >= 60
                      ? 'Probable Compatibility'
                      : 'Partial Feature Overlap'}
                  </div>
                  <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] max-w-xs mx-auto mt-1 leading-relaxed">
                    Evaluated across category taxonomy, campus building proximity, timeframe, and descriptive features.
                  </p>
                </div>

                {/* Factor Breakdown Bars */}
                <div className="space-y-2.5 text-left bg-[#F5F5F7] dark:bg-[#292D2A] p-4 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                  {/* Factor 1: Category */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-[#1D1D1F] dark:text-[#F5F5F2]">Category Alignment (35%)</span>
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-mono font-semibold">
                        {currentCandidate.factors.categoryScore}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#2D5A43] dark:bg-[#8BB79A] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.categoryScore}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>

                  {/* Factor 2: Proximity */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-[#1D1D1F] dark:text-[#F5F5F2]">Building Proximity (25%)</span>
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-mono font-semibold">
                        {currentCandidate.factors.locationScore}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#2D5A43] dark:bg-[#8BB79A] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.locationScore}%` }}
                        transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>

                  {/* Factor 3: Date */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-[#1D1D1F] dark:text-[#F5F5F2]">Timestamp Alignment (20%)</span>
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-mono font-semibold">
                        {currentCandidate.factors.dateScore}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#2D5A43] dark:bg-[#8BB79A] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.dateScore}%` }}
                        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>

                  {/* Factor 4: Overlap */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium">
                      <span className="text-[#1D1D1F] dark:text-[#F5F5F2]">Lexical &amp; Feature Overlap (20%)</span>
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-mono font-semibold">
                        {currentCandidate.factors.textScore}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-black/[0.06] dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#2D5A43] dark:bg-[#8BB79A] rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${currentCandidate.factors.textScore}%` }}
                        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                </div>

                {/* Explanations summary */}
                <div className="text-left bg-[#F5F5F7] dark:bg-[#292D2A] p-3.5 rounded-2xl border border-black/[0.04] dark:border-white/[0.08] text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] space-y-1">
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Match Correlation Factors:</div>
                  <ul className="list-disc list-inside space-y-0.5 text-[#6E6E73] dark:text-[#A6AAA6]">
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
                <button
                  onClick={() => setClaimModalItem(currentCandidate.found)}
                  className="w-full py-2.5 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Initiate Ownership Claim
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleDismiss(currentCandidate.id)}
                    className="flex-1 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5 text-[#86868B] dark:text-[#A6AAA6]" />
                    Not My Item
                  </button>
                  <button
                    onClick={() => handleSave(currentCandidate.id)}
                    className="flex-1 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        savedMatchIds.has(currentCandidate.id)
                          ? 'fill-[#2D5A43] dark:fill-[#8BB79A] text-[#2D5A43] dark:text-[#8BB79A]'
                          : 'text-[#86868B] dark:text-[#A6AAA6]'
                      }`}
                    />
                    {savedMatchIds.has(currentCandidate.id) ? 'Saved' : 'Save for Later'}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: Found Item Specification */}
            <div className="lg:col-span-4 bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]"></span>
                    <span className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Found in Custody</span>
                  </div>
                  <span className="text-xs font-mono text-[#2D5A43] dark:text-[#8BB79A] px-2 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20">
                    #{currentCandidate.found.id}
                  </span>
                </div>

                {/* Found Image Thumbnail Preview */}
                {(currentCandidate.found as any).imageUrl && (
                  <div className="w-full h-44 rounded-2xl overflow-hidden border border-black/[0.04] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#292D2A] relative">
                    <img
                      src={(currentCandidate.found as any).imageUrl}
                      alt={currentCandidate.found.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-0.5 bg-black/60 backdrop-blur-md text-white rounded-full text-[10px] font-medium flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" /> Photo Attached
                    </div>
                  </div>
                )}

                <div>
                  <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    {currentCandidate.found.title}
                  </h2>
                  <p className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium mt-0.5">
                    {currentCandidate.found.category}
                  </p>
                </div>

                <div className="space-y-3 pt-1 text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Discovered:</div>
                      <div>
                        {currentCandidate.found.building} ({currentCandidate.found.specificLocation})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Date &amp; Discovery Time:</div>
                      <div>
                        {currentCandidate.found.date} · {currentCandidate.found.timeWindow}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl space-y-1">
                    <div className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Intake Notes:</div>
                    <p className="leading-relaxed text-[#6E6E73] dark:text-[#A6AAA6]">{currentCandidate.found.description}</p>
                  </div>

                  {/* Custody locker notice */}
                  <div className="p-3.5 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 rounded-2xl space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#204633] dark:text-[#8BB79A]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                      Physical Custody Secured
                    </div>
                    <p className="text-[#527461] dark:text-[#A6AAA6] text-[11px] leading-relaxed">
                      Deposited at Admin Block Room 104 in{' '}
                      <strong className="text-[#1D1D1F] dark:text-[#F5F5F2]">{currentCandidate.found.custodyLocker || 'Locker #14B'}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-xs text-[#86868B] dark:text-[#A6AAA6] flex items-center justify-between">
                <span>Intake: <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-medium">{currentCandidate.found.reporterName || 'Security Desk'}</strong></span>
                <span className="text-[#2D5A43] dark:text-[#8BB79A] font-medium">Ready for Review</span>
              </div>
            </div>
          </motion.section>
        </AnimatePresence>
      )}

      {/* Trust & Transparency Note */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-5 text-xs text-[#6E6E73] dark:text-[#A6AAA6] flex items-start gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]">
        <Info className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
            Deterministic Correlation Notice:
          </span>{' '}
          Calculated scores indicate property feature correlation based on category taxonomy, building proximity, dates, text keywords, and Java image analysis computed on port 8080.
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
