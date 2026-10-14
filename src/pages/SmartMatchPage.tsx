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
import { ItemReport, SmartMatch } from '../types';

export const SmartMatchPage: React.FC = () => {
  const { items, currentUser } = useApp();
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
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-purple-600" /> Deterministic Correlation Engine
            </span>
            <span className="text-xs text-outline font-mono">
              Correlation Candidates: {matchCandidates.length}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface mt-1">
            Smart Match Verification Studio
          </h1>
          <p className="text-xs text-on-surface-variant">
            Side-by-side algorithmic property correlation with explainable 4-vector factor breakdowns.
          </p>
        </div>

        {/* Threshold and candidate selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant px-3 py-1.5 rounded-xl text-xs">
            <Sliders className="w-3.5 h-3.5 text-outline" />
            <span className="text-on-surface-variant font-medium">Score Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => {
                setThreshold(Number(e.target.value));
                setCandidateIndex(0);
              }}
              className="bg-transparent font-bold text-primary focus:outline-none"
            >
              <option value={40}>40%+ (Broad)</option>
              <option value={50}>50%+ (Moderate)</option>
              <option value={70}>70%+ (High)</option>
              <option value={85}>85%+ (Strict)</option>
            </select>
          </div>

          {matchCandidates.length > 0 && (
            <div className="flex items-center gap-1.5 bg-surface-container-lowest border border-outline-variant p-1 rounded-xl text-xs">
              <button
                onClick={handlePrev}
                disabled={candidateIndex === 0}
                className="p-1 rounded-lg text-on-surface hover:bg-surface-container disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 font-bold text-on-surface">
                {candidateIndex + 1} of {matchCandidates.length}
              </span>
              <button
                onClick={handleNext}
                disabled={candidateIndex === matchCandidates.length - 1}
                className="p-1 rounded-lg text-on-surface hover:bg-surface-container disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Studio View */}
      {matchCandidates.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-surface-container text-outline flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-purple-600" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-on-surface">
              No matching pairs meet the current threshold ({threshold}%)
            </h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              Try lowering the threshold to 40% to inspect broad cross-references, or report new lost or found property.
            </p>
          </div>
          <button
            onClick={() => setThreshold(40)}
            className="px-4 py-2 bg-primary-container text-on-primary text-xs font-semibold rounded-xl hover:bg-primary transition-colors"
          >
            Lower Threshold to 40%
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Lost Report Specification */}
          <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                  <span className="font-bold text-sm text-on-surface">Loss Report</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-surface-container text-primary">
                  {currentCandidate.lost.id}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-on-surface">
                  {currentCandidate.lost.title}
                </h2>
                <p className="text-xs text-primary font-medium mt-0.5">
                  {currentCandidate.lost.category}
                </p>
              </div>

              <div className="space-y-3 pt-1 text-xs text-on-surface-variant">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-on-surface">Last Seen Location:</div>
                    <div>
                      {currentCandidate.lost.building} ({currentCandidate.lost.specificLocation})
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-on-surface">Incident Date &amp; Window:</div>
                    <div>
                      {currentCandidate.lost.date} — {currentCandidate.lost.timeWindow}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-surface-container-low rounded-xl space-y-1">
                  <div className="font-semibold text-on-surface">Public Description:</div>
                  <p className="leading-relaxed">{currentCandidate.lost.description}</p>
                </div>

                {/* Confidential identifying detail */}
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                    <Lock className="w-3.5 h-3.5 text-blue-700" /> Confidential Identifying Clue
                  </div>
                  <p className="text-blue-950 text-[11px] leading-relaxed">
                    "{currentCandidate.lost.privateProof}"
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-outline-variant/60 text-xs text-outline flex items-center justify-between">
              <span>Reported by: {currentCandidate.lost.reporterName}</span>
              <span className="text-emerald-700 font-bold">Active Record</span>
            </div>
          </div>

          {/* CENTER: Calculated Score Gauge & Factors */}
          <div className="lg:col-span-4 bg-surface-container-low border-2 border-primary-container/30 rounded-2xl p-6 shadow-sm flex flex-col justify-between text-center space-y-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary text-xs font-bold mx-auto">
                <Sparkles className="w-3.5 h-3.5" /> Calculated Match Confidence
              </div>

              {/* Big Circular Score Display */}
              <div className="py-2">
                <div className="w-32 h-32 rounded-full border-8 border-primary-container bg-surface-container-lowest mx-auto flex flex-col items-center justify-center shadow-inner">
                  <span className="text-4xl font-extrabold text-primary leading-none">
                    {currentCandidate.score}
                  </span>
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mt-1">
                    Out of 100
                  </span>
                </div>
                <div className="mt-3 text-sm font-bold text-on-surface">
                  {currentCandidate.score >= 80
                    ? 'High-Confidence Match Candidate'
                    : currentCandidate.score >= 60
                    ? 'Probable Compatibility Correlation'
                    : 'Partial Feature Alignment'}
                </div>
                <p className="text-[11px] text-on-surface-variant max-w-xs mx-auto mt-1 leading-relaxed">
                  Calculated deterministically by evaluating 4 weighted campus correlation vectors.
                </p>
              </div>

              {/* Factor Breakdown Bars */}
              <div className="space-y-3 text-left bg-surface-container-lowest p-4 rounded-xl border border-outline-variant">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-on-surface">Category Alignment (35%)</span>
                    <span className="text-primary font-bold">
                      {currentCandidate.factors.categoryScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.categoryScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-on-surface">Campus Facility Proximity (25%)</span>
                    <span className="text-primary font-bold">
                      {currentCandidate.factors.locationScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.locationScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-on-surface">Timestamp Alignment (20%)</span>
                    <span className="text-primary font-bold">
                      {currentCandidate.factors.dateScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.dateScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1 font-semibold">
                    <span className="text-on-surface">Lexical &amp; Brand Overlap (20%)</span>
                    <span className="text-primary font-bold">
                      {currentCandidate.factors.textScore}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full transition-all duration-300"
                      style={{ width: `${currentCandidate.factors.textScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Explanations summary */}
              <div className="text-left bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/60 text-[11px] text-on-surface-variant space-y-1">
                <div className="font-bold text-on-surface">Why points were assigned:</div>
                <ul className="list-disc list-inside space-y-0.5 text-outline">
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
                className="w-full py-2.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Initiate Ownership Verification Claim
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => handleDismiss(currentCandidate.id)}
                  className="flex-1 py-2 bg-surface-container-lowest hover:bg-surface-container border border-outline-variant text-on-surface text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  Not My Item
                </button>
                <button
                  onClick={() => handleSave(currentCandidate.id)}
                  className="flex-1 py-2 bg-surface-container-lowest hover:bg-surface-container border border-outline-variant text-on-surface text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      savedMatchIds.has(currentCandidate.id)
                        ? 'fill-primary text-primary'
                        : 'text-outline'
                    }`}
                  />
                  {savedMatchIds.has(currentCandidate.id) ? 'Saved' : 'Save for Later'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Found Item Specification */}
          <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                  <span className="font-bold text-sm text-on-surface">Found Item Candidate</span>
                </div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {currentCandidate.found.id}
                </span>
              </div>

              <div>
                <h2 className="text-base font-bold text-on-surface">
                  {currentCandidate.found.title}
                </h2>
                <p className="text-xs text-secondary font-medium mt-0.5">
                  {currentCandidate.found.category}
                </p>
              </div>

              <div className="space-y-3 pt-1 text-xs text-on-surface-variant">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-on-surface">Discovered Location:</div>
                    <div>
                      {currentCandidate.found.building} ({currentCandidate.found.specificLocation})
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-on-surface">Date &amp; Discovery Time:</div>
                    <div>
                      {currentCandidate.found.date} — {currentCandidate.found.timeWindow}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-surface-container-low rounded-xl space-y-1">
                  <div className="font-semibold text-on-surface">Intake Notes:</div>
                  <p className="leading-relaxed">{currentCandidate.found.description}</p>
                </div>

                {/* Custody locker notice */}
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    Physical Custody Secure
                  </div>
                  <p className="text-emerald-950 text-[11px] leading-relaxed">
                    Deposited at Admin Block Custody Office in{' '}
                    <strong>{currentCandidate.found.custodyLocker || 'Locker #14B'}</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-outline-variant/60 text-xs text-outline flex items-center justify-between">
              <span>Intake by: {currentCandidate.found.reporterName}</span>
              <span className="text-primary font-bold">Ready for Claim Review</span>
            </div>
          </div>
        </section>
      )}

      {/* Trust & Transparency Note */}
      <section className="bg-surface-container-low border border-outline-variant rounded-2xl p-5 text-xs text-on-surface-variant flex items-start gap-3">
        <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <span className="font-bold text-on-surface">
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
