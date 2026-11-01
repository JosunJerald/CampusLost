import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  PlusCircle,
  Package,
  QrCode,
  FileText,
  Clock,
  Shield,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { ClaimModal } from '../components/ClaimModal';
import { ItemReport } from '../types';
import { MotionBackground } from '../components/MotionBackground';
import { AnimatedCounter, staggerContainer, itemFadeUp } from '../utils/motion';
import { calculateMatchScore } from '../utils/matchingAlgorithm';

export const DashboardPage: React.FC = () => {
  const { currentUser, items, claims } = useApp();
  const navigate = useNavigate();

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemReport | null>(null);
  const [selectedItemForClaim, setSelectedItemForClaim] = useState<ItemReport | null>(null);

  if (!currentUser) return null;

  // User's own items
  const myLostItems = items.filter(
    (item) => item.reporterId === currentUser.id && item.type === 'lost' && item.status !== 'returned'
  );
  const myFoundItems = items.filter(
    (item) => item.reporterId === currentUser.id && item.type === 'found' && item.status !== 'returned'
  );

  // User's claims
  const myActiveClaims = claims.filter(
    (c) => c.claimantId === currentUser.id && c.status !== 'returned' && c.status !== 'rejected'
  );
  const recoveredClaims = claims.filter(
    (c) => c.claimantId === currentUser.id && c.status === 'returned'
  );

  // Algorithmic candidate matching for current student
  const userMatches = useMemo(() => {
    if (myLostItems.length === 0) return [];
    const foundItems = items.filter((i) => i.type === 'found' && i.status !== 'returned');
    const results: Array<{ lost: ItemReport; found: ItemReport; score: number }> = [];
    myLostItems.forEach((lost) => {
      foundItems.forEach((found) => {
        const { totalScore } = calculateMatchScore(lost, found);
        if (totalScore >= 50) {
          results.push({ lost, found, score: totalScore });
        }
      });
    });
    return results.sort((a, b) => b.score - a.score);
  }, [myLostItems, items]);

  const topMatch = userMatches[0] || null;

  return (
    <div className="space-y-8 pb-16">
      {/* 1. WELCOME HEADER BANNER */}
      <section className="bg-white dark:bg-[#202321] rounded-3xl p-6 md:p-8 border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-[#1D1D1F] dark:text-[#F5F5F2]">
        <MotionBackground variant="compact" />

        <div className="space-y-2.5 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[#2D5A43] dark:text-[#8BB79A] text-xs font-medium">
            <span>👋</span>
            <span>
              {currentUser.rollNumber ? `Roll: ${currentUser.rollNumber} · ` : ''}{currentUser.department}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
            Welcome back, {currentUser.name}
          </h1>

          <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            {topMatch ? (
              <>
                Your reported item <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">{topMatch.lost.title}</strong> has an algorithmic potential match ready for review in {topMatch.found.building}.
              </>
            ) : myLostItems.length > 0 ? (
              'Your reported items are actively being monitored. The Smart Match Engine cross-references new intake automatically.'
            ) : (
              'Welcome to your student property dashboard. Track your lost reports, ownership claims, and campus custody status.'
            )}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap md:flex-col lg:flex-row items-stretch gap-2.5 shrink-0 relative z-10">
          <Link
            to="/report?mode=lost"
            className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full flex items-center justify-center gap-1.5 shadow-xs transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Report Lost Item
          </Link>

          <Link
            to="/report?mode=found"
            className="px-4 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium rounded-full flex items-center justify-center gap-1.5 transition-colors"
          >
            <Package className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            Report Found Item
          </Link>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="px-4 py-2 bg-white dark:bg-[#202321] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium rounded-full flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            title="Scan QR Code on Smart Lockers"
          >
            <QrCode className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A6AAA6]" />
            Scan Locker QR
          </button>
        </div>
      </section>

      {/* 2. 4 KEY KPI METRICS CARDS */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -2, transition: { duration: 0.2 } }}>
          <Link
            to="/my-reports"
            className="block bg-white dark:bg-[#202321] p-5 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] hover:border-black/[0.12] dark:hover:border-white/[0.16] transition-all group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A6AAA6]">My Reports</span>
              <div className="w-8 h-8 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center justify-center group-hover:bg-[#EAF2ED] dark:group-hover:bg-[#1E3325] group-hover:text-[#2D5A43] dark:group-hover:text-[#8BB79A] transition-colors">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">
              <AnimatedCounter value={myLostItems.length + myFoundItems.length} /> <span className="text-sm font-sans font-normal text-[#6E6E73] dark:text-[#A6AAA6]">Active</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-[#2D5A43] dark:text-[#8BB79A] truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A] shrink-0"></span>
              <span className="truncate font-medium">
                {myLostItems[0]?.title || (myFoundItems[0] ? `Found: ${myFoundItems[0].title}` : 'No active reports')}
              </span>
            </div>
          </Link>
        </motion.div>

        {/* KPI 2 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -2, transition: { duration: 0.2 } }}>
          <Link
            to="/smart-match"
            className="block bg-white dark:bg-[#202321] p-5 rounded-3xl border border-[#D1E2D7] dark:border-[#8BB79A]/30 bg-[#FBFDFB] dark:bg-[#1B241E] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] hover:border-[#2D5A43] dark:hover:border-[#8BB79A] transition-all group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#2D5A43] dark:text-[#8BB79A]">Match Candidates</span>
              <div className="w-8 h-8 rounded-xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">
              <AnimatedCounter value={userMatches.length} /> <span className="text-sm font-sans font-normal text-[#6E6E73] dark:text-[#A6AAA6]">Items</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs">
              {userMatches.length > 0 ? (
                userMatches.slice(0, 2).map((m, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-medium border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[10px]">
                    {m.score}% Match
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">No candidate matches</span>
              )}
            </div>
          </Link>
        </motion.div>

        {/* KPI 3 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -2, transition: { duration: 0.2 } }}>
          <Link
            to="/claims"
            className="block bg-white dark:bg-[#202321] p-5 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] hover:border-black/[0.12] dark:hover:border-white/[0.16] transition-all group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A6AAA6]">Active Claims</span>
              <div className="w-8 h-8 rounded-xl bg-[#FAF4E8] dark:bg-[#2C2619] text-[#7D5414] dark:text-[#E2C37E] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">
              <AnimatedCounter value={myActiveClaims.length} /> <span className="text-sm font-sans font-normal text-[#6E6E73] dark:text-[#A6AAA6]">In Review</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-[#7D5414] dark:text-[#E2C37E] truncate font-medium">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {myActiveClaims[0] ? (myActiveClaims[0].custodyLocker || 'Pending Review') : 'No claims under review'}
              </span>
            </div>
          </Link>
        </motion.div>

        {/* KPI 4 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -2, transition: { duration: 0.2 } }}>
          <div className="bg-white dark:bg-[#202321] p-5 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] h-full">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A6AAA6]">Recovered</span>
              <div className="w-8 h-8 rounded-xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">
              <AnimatedCounter value={recoveredClaims.length} /> <span className="text-sm font-sans font-normal text-[#6E6E73] dark:text-[#A6AAA6]">Resolved</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-[#2D5A43] dark:text-[#8BB79A] truncate font-medium">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {recoveredClaims[0] ? recoveredClaims[0].itemTitle : 'No recovered items yet'}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* 3. ACTIONABLE SMART MATCH SPOTLIGHT PREVIEW */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.25 }}
        className="bg-white dark:bg-[#202321] rounded-3xl p-6 sm:p-8 border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-6"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08] gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]"></span>
                {topMatch ? 'Potential Match Identified' : 'Smart Match Engine Active'}
              </span>
              {topMatch && (
                <span className="text-xs font-mono text-[#86868B] dark:text-[#A6AAA6]">Ref: #{topMatch.found.id}</span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mt-1.5">
              {topMatch ? 'High-Confidence Recovery Candidate Ready for Review' : 'Automated Algorithmic Cross-Referencing'}
            </h2>
          </div>

          <Link
            to="/smart-match"
            className="text-xs font-medium text-[#2D5A43] dark:text-[#8BB79A] hover:underline flex items-center gap-1"
          >
            Open Match Center <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {topMatch ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left comparison item */}
            <div className="lg:col-span-5 bg-[#F5F5F7] dark:bg-[#292D2A] p-4 rounded-2xl border border-black/[0.04] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#2D5A43] dark:text-[#8BB79A]">Your Reported Lost Item</span>
                <span className="text-[11px] font-mono text-[#86868B] dark:text-[#A6AAA6]">{topMatch.lost.id}</span>
              </div>
              <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
                {topMatch.lost.title}
              </div>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] line-clamp-2">
                {topMatch.lost.description}
              </p>
              <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 pt-1 font-mono">
                <span>{topMatch.lost.building}</span> · <span>{topMatch.lost.date}</span>
              </div>
            </div>

            {/* Middle Match Score Gauge */}
            <div className="lg:col-span-2 text-center py-2 space-y-1">
              <div className="w-16 h-16 rounded-full border-2 border-[#2D5A43] dark:border-[#8BB79A] bg-white dark:bg-[#202321] mx-auto flex flex-col items-center justify-center shadow-xs">
                <span className="text-xl font-semibold text-[#2D5A43] dark:text-[#8BB79A] leading-none">
                  <AnimatedCounter value={topMatch.score} duration={900} />
                </span>
                <span className="text-[9px] text-[#86868B] dark:text-[#A6AAA6]">/100</span>
              </div>
              <div className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Correlation</div>
              <div className="text-[10px] text-[#2D5A43] dark:text-[#8BB79A] font-medium">
                {topMatch.score >= 80 ? 'High Confidence' : 'Moderate Confidence'}
              </div>
            </div>

            {/* Right found item */}
            <div className="lg:col-span-5 bg-[#F5F5F7] dark:bg-[#292D2A] p-4 rounded-2xl border border-black/[0.04] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#2D5A43] dark:text-[#8BB79A]">Candidate in Custody</span>
                <span className="text-[11px] font-mono text-[#86868B] dark:text-[#A6AAA6]">{topMatch.found.id}</span>
              </div>
              <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{topMatch.found.title}</div>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] line-clamp-2">
                {topMatch.found.description}
              </p>
              <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 pt-1 font-mono">
                <span>{topMatch.found.building}</span> · <span>{topMatch.found.custodyLocker || 'Custody Office'}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
              {myLostItems.length > 0
                ? 'No high-confidence candidate matches detected at this moment. You will receive an in-app notification when a matching item is handed into campus custody.'
                : 'You have not reported any lost belongings yet. When you submit a lost report, candidate matches found across campus will automatically be spotlighted here.'}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
            Correlation factors: category similarity (35 pts), location proximity (25 pts), date window (20 pts), and lexical overlap (20 pts).
          </p>
          <div className="flex items-center gap-2">
            {topMatch ? (
              <button
                onClick={() => setSelectedItemForClaim(topMatch.found)}
                className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-colors cursor-pointer"
              >
                Initiate Claim
              </button>
            ) : (
              <Link
                to="/report?mode=lost"
                className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-colors"
              >
                Report Lost Property
              </Link>
            )}
            <Link
              to="/smart-match"
              className="px-4 py-2 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-colors"
            >
              Inspect Correlation
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 4. ACTIVE REPORTS & CLAIMS OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open Reports */}
        <div className="bg-white dark:bg-[#202321] rounded-3xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <h3 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">My Active Reports</h3>
            <Link to="/my-reports" className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline">
              Manage →
            </Link>
          </div>

          <div className="space-y-3">
            {myLostItems.concat(myFoundItems).length === 0 ? (
              <div className="text-center py-8 text-xs text-[#86868B] dark:text-[#A6AAA6]">
                No active reports. Click "Report Lost Item" above if you've misplaced property.
              </div>
            ) : (
              myLostItems.concat(myFoundItems).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.08] flex items-center justify-between gap-3 hover:border-black/[0.08] dark:hover:border-white/[0.12] transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} size="sm" />
                      <span className="text-[11px] font-mono text-[#86868B] dark:text-[#A6AAA6]">{item.id}</span>
                    </div>
                    <div className="font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F2] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] truncate">
                      {item.building} · {item.date}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedItemForDetails(item)}
                    className="px-3 py-1.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full shrink-0 transition-colors bg-white dark:bg-[#202321] shadow-xs cursor-pointer"
                  >
                    View
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Claims & Handover Status */}
        <div className="bg-white dark:bg-[#202321] rounded-3xl p-6 border border-black/[0.06] dark:border-white/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <h3 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Claims &amp; Verification Tokens</h3>
            <Link to="/claims" className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium hover:underline">
              View All Claims →
            </Link>
          </div>

          <div className="space-y-3">
            {myActiveClaims.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#86868B] dark:text-[#A6AAA6]">
                No active claims under review.
              </div>
            ) : (
              myActiveClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.08] space-y-2 hover:border-black/[0.08] dark:hover:border-white/[0.12] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="text-[11px] font-mono text-[#86868B] dark:text-[#A6AAA6]">{claim.id}</span>
                  </div>

                  <div className="font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F2]">
                    {claim.itemTitle}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                    <span className="text-[#6E6E73] dark:text-[#A6AAA6]">
                      Locker: <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-medium">{claim.custodyLocker || 'Admin Block Rm 104'}</strong>
                    </span>
                    {claim.handoverToken && (
                      <span className="font-mono text-[#2D5A43] dark:text-[#8BB79A] bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 px-2 py-0.5 rounded-full font-medium">
                        Token: {claim.handoverToken}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 5. QR SCANNER SIMULATION MODAL */}
      <AnimatePresence>
        {isQrModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-md"
              onClick={() => setIsQrModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-md w-full p-6 shadow-[0_20px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] space-y-4 text-center"
            >
              <div className="flex justify-between items-center pb-2 border-b border-black/[0.06] dark:border-white/[0.08]">
                <span className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
                  Campus Custody QR Scanner
                </span>
                <button
                  onClick={() => setIsQrModalOpen(false)}
                  className="text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] p-1 rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A]"
                  aria-label="Close dialog"
                >
                  ✕
                </button>
              </div>

              <div className="w-44 h-44 mx-auto rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-dashed border-[#2D5A43] dark:border-[#8BB79A] flex flex-col items-center justify-center p-4">
                <QrCode className="w-14 h-14 text-[#2D5A43] dark:text-[#8BB79A]" />
                <span className="text-xs font-medium text-[#6E6E73] dark:text-[#A6AAA6] mt-2">
                  Locker Plaque Scanner
                </span>
              </div>

              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                Scan the physical identification QR plaque on Admin Block Custody Lockers #01 through #30.
              </p>

              <button
                onClick={() => {
                  setIsQrModalOpen(false);
                  navigate('/smart-match');
                }}
                className="w-full py-2.5 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-colors cursor-pointer"
              >
                Simulate Successful Scan (Locker #14B)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Details & Claim Modals */}
      <ItemDetailModal
        item={selectedItemForDetails}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        onInitiateClaim={(item) => {
          setSelectedItemForDetails(null);
          setSelectedItemForClaim(item);
        }}
      />

      <ClaimModal
        item={selectedItemForClaim}
        isOpen={!!selectedItemForClaim}
        onClose={() => setSelectedItemForClaim(null)}
        onSuccess={() => navigate('/claims')}
      />
    </div>
  );
};
