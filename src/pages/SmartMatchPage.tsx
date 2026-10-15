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
            <span className="px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] text-xs font-bold border border-[#8B5CF6]/35 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-[#8B5CF6]" /> Deterministic Correlation Engine
            </span>
            <span className="text-xs text-[#A7B2CE] font-mono">
              Correlation Candidates: {matchCandidates.length}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#F5F7FF] mt-1">
            Smart Match Verification Studio
          </h1>
          <p className="text-xs text-[#A7B2CE]">
            Side-by-side algorithmic property correlation with explainable 4-vector factor breakdowns.
          </p>
        </div>

        {/* Threshold and candidate selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#151D32] border border-[#29324C] px-3 py-1.5 rounded-xl text-xs">
            <Sliders className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span className="text-[#A7B2CE] font-medium">Score Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value));
                setCandidateIndex(0);
              }}
              className="bg-transparent font-bold text-[#8B5CF6] focus:outline-none"
            >
              <option value={40} className="bg-[#151D32] text-[#F5F7FF]">40%+ (Broad)</option>
              <option value={50} className="bg-[#151D32] text-[#F5F7FF]">50%+ (Moderate)</option>
              <option value={70} className="bg-[#151D32] text-[#F5F7FF]">70%+ (High)</option>
              <option value={85} className="bg-[#151D32] text-[#F5F7FF]">85%+ (Strict)</option>
            </select>
          </div>

          {matchCandidates.length > 0 && (
            <div className="flex items-center gap-1.5 bg-[#151D32] border border-[#29324C] p-1 rounded-xl text-xs">
              <button
                onClick={handlePrev}
                disabled={candidateIndex === 0}
                className="p-1 rounded-lg text-[#F5F7FF] hover:bg-[#1B2540] disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold text-[#F5F7FF]">
                {candidateIndex + 1} of {matchCandidates.length}
              </span>
              <button
                onClick={handleNext}
                disabled={candidateIndex === matchCandidates.length - 1}
                className="p-1 rounded-lg text-[#F5F7FF] hover:bg-[#1B2540] disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Studio View */}
      {matchCandidates.length === 0 ? (
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-12 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#1B2540] border border-[#29324C] text-[#8B5CF6] flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-[#8B5CF6]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-[#F5F7FF]">
              No matching pairs meet the current threshold ({threshold}%)
            </h3>
            <p className="text-xs text-[#A7B2CE] max-w-md mx-auto">
              Try lowering the threshold to 40% to inspect broad cross-references, or report new lost or found property.
            </p>
          </div>
          <button
            onClick={() => setThreshold(40)}
            className="px-5 py-2.5 bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl hover:bg-[#7C3AED] transition-colors shadow-md shadow-violet-950/40"
          >
            Lower Threshold to 40%
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Lost Report Specification */}
          <div className="lg:col-span-4 bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#22D3EE] shadow-[0_0_8px_rgba(34,211,238,0.7)]"></span>
                  <span className="font-bold text-sm text-[#F5F7FF]">Loss Report</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#1B2540] border border-[#29324C] text-[#22D3EE]">
                  {currentCandidate.lost.id}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-[#F5F7FF]">
                  {currentCandidate.lost.title}
                </h2>
                <p className="text-xs text-[#22D3EE] font-medium mt-0.5">
                  {currentCandidate.lost.category}
                </p>
              </div>

              <div className="space-y-3 pt-1 text-xs text-[#A7B2CE]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#F5F7FF]">Last Seen Location:</div>
                    <div>
                      {currentCandidate.lost.building} ({currentCandidate.lost.specificLocation})
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#F5F7FF]">Incident Date &amp; Window:</div>
                    <div>
                      {currentCandidate.lost.date} — {currentCandidate.lost.timeWindow}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl space-y-1">
                  <div className="font-semibold text-[#F5F7FF]">Public Description:</div>
                  <p className="leading-relaxed text-[#A7B2CE]">{currentCandidate.lost.description}</p>
                </div>

                {/* Confidential identifying detail */}
                <div className="p-3.5 bg-[#22D3EE]/10 border border-[#22D3EE]/30 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#22D3EE]">
                    <Lock className="w-3.5 h-3.5 text-[#22D3EE]" /> Confidential Identifying Clue
                  </div>
                  <p className="text-[#CFFAFE] text-[11px] leading-relaxed">
                    "{currentCandidate.lost.privateProof}"
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#29324C] text-xs text-[#A7B2CE] flex items-center justify-between">
              <span>Reported by: {currentCandidate.lost.reporterName}</span>
              <span className="text-[#34D399] font-bold">Active Record</span>
            </div>
          </div>

          {/* CENTER: Calculated Score Gauge & Factors */}
          <div className="lg:col-span-4 bg-[#151D32] border-2 border-[#8B5CF6]/50 rounded-3xl p-6 shadow-2xl flex flex-col justify-between text-center space-y-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#8B5CF6] text-white text-xs font-bold mx-auto shadow-md shadow-violet-950/40">
                <Sparkles className="w-3.5 h-3.5" /> Calculated Match Confidence
              </div>

              {/* Big Circular Score Display */}
              <div className="py-2">
                <div className="w-32 h-32 rounded-full border-8 border-[#8B5CF6] bg-[#0B1020] mx-auto flex flex-col items-center justify-center shadow-lg shadow-violet-950/50">
                  <span className="text-4xl font-extrabold text-[#8B5CF6] leading-none">
                    {currentCandidate.score}
                  </span>
                  <span className="text-[10px] font-bold text-[#A7B2CE] uppercase tracking-wider mt-1">
                    Out of 100
                  </span>
                </div>
                <div className="mt-3 text-sm font-bold text-[#F5F7FF]">
                  {currentCandidate.score >= 80
                    ? 'High-Confidence Match Candidate'
                    : currentCandidate.score >= 60
                    ? 'Probable Compatibility Correlation'
                    : 'Partial Feature Alignment'}
                </div>
                <p className="text-[11px] text-[#A7B2CE] max-w-xs mx-auto mt-1 leading-relaxed">
                  Calculated deterministically by evaluating 4 weighted campus correlation vectors.
                </p>
              </div>

              {/* Factor Breakdown Bars */}
              <div className="space-y-3 text-left bg-[#1B2540] p-4 rounded-2xl border border-[#29324C]">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-[#F5F7FF]">Category Alignment (35%)</span>
                    <span className="text-[#22D3EE] font-bold font-mono">
                      {currentCandidate.factors.categoryScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.categoryScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-[#F5F7FF]">Campus Facility Proximity (25%)</span>
                    <span className="text-[#22D3EE] font-bold font-mono">
                      {currentCandidate.factors.locationScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.locationScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-[#F5F7FF]">Timestamp Alignment (20%)</span>
                    <span className="text-[#22D3EE] font-bold font-mono">
                      {currentCandidate.factors.dateScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.dateScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-[#F5F7FF]">Lexical &amp; Brand Overlap (20%)</span>
                    <span className="text-[#22D3EE] font-bold font-mono">
                      {currentCandidate.factors.textScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.textScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Explanations summary */}
              <div className="text-left bg-[#1B2540] p-3.5 rounded-2xl border border-[#29324C] text-[11px] text-[#A7B2CE] space-y-1">
                <div className="font-bold text-[#F5F7FF]">Why points were assigned:</div>
                <ul className="list-disc list-inside space-y-0.5 text-[#A7B2CE]">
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
                className="w-full py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold rounded-xl shadow-md shadow-violet-950/40 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <CheckCircle className="w-4 h-4" />
                Initiate Ownership Verification Claim
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => handleDismiss(currentCandidate.id)}
                  className="flex-1 py-2 bg-[#1B2540] hover:bg-[#222D4D] border border-[#29324C] text-[#F5F7FF] text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5 text-[#F87171]" />
                  Not My Item
                </button>
                <button
                  onClick={() => handleSave(currentCandidate.id)}
                  className="flex-1 py-2 bg-[#1B2540] hover:bg-[#222D4D] border border-[#29324C] text-[#F5F7FF] text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      savedMatchIds.has(currentCandidate.id)
                        ? 'fill-[#8B5CF6] text-[#8B5CF6]'
                        : 'text-[#A7B2CE]'
                    }`}
                  />
                  {savedMatchIds.has(currentCandidate.id) ? 'Saved' : 'Save for Later'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Found Item Specification */}
          <div className="lg:col-span-4 bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.7)]"></span>
                  <span className="font-bold text-sm text-[#F5F7FF]">Found Item Candidate</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#34D399]/15 text-[#6EE7B7] border border-[#34D399]/30">
                  {currentCandidate.found.id}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-[#F5F7FF]">
                  {currentCandidate.found.title}
                </h2>
                <p className="text-xs text-[#22D3EE] font-medium mt-0.5">
                  {currentCandidate.found.category}
                </p>
              </div>

              <div className="space-y-3 pt-1 text-xs text-[#A7B2CE]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#F5F7FF]">Discovered Location:</div>
                    <div>
                      {currentCandidate.found.building} ({currentCandidate.found.specificLocation})
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#F5F7FF]">Date &amp; Discovery Time:</div>
                    <div>
                      {currentCandidate.found.date} — {currentCandidate.found.timeWindow}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl space-y-1">
                  <div className="font-semibold text-[#F5F7FF]">Intake Notes:</div>
                  <p className="leading-relaxed text-[#A7B2CE]">{currentCandidate.found.description}</p>
                </div>

                {/* Custody locker notice */}
                <div className="p-3.5 bg-[#34D399]/15 border border-[#34D399]/30 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#34D399]">
                    <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                    Physical Custody Secure
                  </div>
                  <p className="text-[#A7F3D0] text-[11px] leading-relaxed">
                    Deposited at Admin Block Custody Office in{' '}
                    <strong className="text-[#F5F7FF]">{currentCandidate.found.custodyLocker || 'Locker #14B'}</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#29324C] text-xs text-[#A7B2CE] flex items-center justify-between">
              <span>Intake by: {currentCandidate.found.reporterName}</span>
              <span className="text-[#8B5CF6] font-bold">Ready for Claim Review</span>
            </div>
          </div>
        </section>
      )}

      {/* Trust & Transparency Note */}
      <section className="bg-[#151D32] border border-[#29324C] rounded-2xl p-5 text-xs text-[#A7B2CE] flex items-start gap-3 shadow-xl">
        <Info className="w-5 h-5 text-[#22D3EE] shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <span className="font-bold text-[#F5F7FF]">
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
