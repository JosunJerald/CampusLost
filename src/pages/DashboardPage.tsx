import React, { useState } from 'react';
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

  // Spotlight high-confidence match candidate
  const candidateMatch = items.find((i) => i.id === 'FND-8841');
  const myLostCasio = items.find((i) => i.id === 'LST-4412');

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. WELCOME HEADER BANNER WITH AMBIENT LIGHT */}
      <section className="bg-[#101F3C] rounded-2xl sm:rounded-3xl p-6 md:p-8 border border-[#1E3663] shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white">
        {/* Subtle luminous background */}
        <MotionBackground variant="compact" />

        <div className="space-y-2.5 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A2E56]/90 border border-[#2B467D] text-[#93C5FD] text-xs font-semibold backdrop-blur-xs">
            <span>👋</span>
            <span>
              Academic Semester Odd 2024-25 | Roll: {currentUser.rollNumber || '310622104018'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Good morning, {currentUser.name} — Let's help you recover what matters.
          </h1>

          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            Your reported Casio calculator has <strong className="text-white font-bold">algorithmic potential matches</strong> waiting for your review. Security Custody Locker #14B has verified a matching item in the Admin Block.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap md:flex-col lg:flex-row items-stretch gap-2.5 shrink-0 relative z-10">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/report?mode=lost"
              className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Report Lost Item
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              to="/report?mode=found"
              className="px-4 py-2.5 bg-[#1A2E56]/90 hover:bg-[#233B6E] text-white border border-[#2B467D] text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors backdrop-blur-xs"
            >
              <Package className="w-4 h-4 text-[#93C5FD]" />
              Report Found Item
            </Link>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setIsQrModalOpen(true)}
            className="px-3.5 py-2.5 bg-[#1A2E56]/90 text-[#93C5FD] hover:bg-[#233B6E] hover:text-white border border-[#2B467D] text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors backdrop-blur-xs"
            title="Scan QR Code on Smart Lockers"
          >
            <QrCode className="w-4 h-4" />
            Scan QR Locker
          </motion.button>
        </div>
      </section>

      {/* 2. 4 KEY KPI METRICS CARDS BENTO LAYOUT WITH STAGGER & ANIMATED COUNTERS */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* KPI 1 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Link
            to="/my-reports"
            className="block bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-[#2563EB]/40 transition-shadow hover:shadow-md group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#64748B]">My Open Reports</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A]">
              <AnimatedCounter value={myLostItems.length + myFoundItems.length} /> Active
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-[#2563EB] truncate">
              <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0"></span>
              <span className="truncate font-medium">
                {myLostItems[0]?.title || 'No active loss report'}
              </span>
            </div>
          </Link>
        </motion.div>

        {/* KPI 2 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Link
            to="/smart-match"
            className="block bg-blue-50/40 p-5 rounded-2xl border-2 border-[#2563EB]/30 shadow-xs hover:border-[#2563EB] transition-all hover:shadow-md group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#2563EB]">High-Confidence Matches</span>
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A]">
              <AnimatedCounter value={2} /> Candidates
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#2563EB] font-bold border border-blue-200 text-[11px]">
                94% Match
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#2563EB] font-bold border border-blue-200 text-[11px]">
                72% Match
              </span>
            </div>
          </Link>
        </motion.div>

        {/* KPI 3 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <Link
            to="/claims"
            className="block bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-[#2563EB]/40 transition-shadow hover:shadow-md group h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#64748B]">Pending Claims</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A]">
              <AnimatedCounter value={myActiveClaims.length} /> Under Review
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-amber-700 truncate font-medium">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Officer Review (Locker #14B)</span>
            </div>
          </Link>
        </motion.div>

        {/* KPI 4 */}
        <motion.div variants={itemFadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs hover:border-[#2563EB]/30 transition-shadow hover:shadow-md h-full">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#64748B]">Safely Recovered</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A]">
              <AnimatedCounter value={recoveredClaims.length + 2} /> Items
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-700 truncate font-medium">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">EEC ID Lanyard &amp; USB Drive</span>
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* 3. ACTIONABLE SMART MATCH SPOTLIGHT PREVIEW */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35 }}
        className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-xs space-y-6"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-ping"></span>
                Potential Match Identified
              </span>
              <span className="text-xs font-mono text-[#64748B]">Ref: #ML-8841</span>
            </div>
            <h2 className="text-lg font-bold text-[#0F172A] mt-1.5">
              High-Confidence Recovery Candidate Ready for Review
            </h2>
          </div>

          <Link
            to="/smart-match"
            className="text-xs font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline flex items-center gap-1"
          >
            Open Smart Match Center <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {candidateMatch && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left comparison item */}
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2563EB]">Your Reported Lost Item</span>
                <span className="text-[11px] font-mono text-[#64748B]">LST-4412</span>
              </div>
              <div className="font-bold text-sm text-[#0F172A]">
                {myLostCasio?.title || 'Casio fx-991CW Scientific Calculator'}
              </div>
              <p className="text-xs text-[#64748B] line-clamp-2">
                {myLostCasio?.description}
              </p>
              <div className="text-[11px] text-[#64748B] flex items-center gap-1 pt-1 font-mono">
                <span>Mechanical Block — Audi 2</span> • <span>Sep 28, 2024</span>
              </div>
            </div>

            {/* Middle Match Score Gauge */}
            <div className="lg:col-span-2 text-center py-2 space-y-1">
              <motion.div
                whileHover={{ scale: 1.08 }}
                className="w-16 h-16 rounded-full border-4 border-[#2563EB] bg-white mx-auto flex flex-col items-center justify-center shadow-xs cursor-default"
              >
                <span className="text-xl font-extrabold text-[#2563EB] leading-none">
                  <AnimatedCounter value={94} duration={900} />
                </span>
                <span className="text-[9px] font-bold text-[#64748B]">/100</span>
              </motion.div>
              <div className="text-xs font-bold text-[#0F172A]">Match Score</div>
              <div className="text-[10px] text-emerald-700 font-semibold">High Confidence</div>
            </div>

            {/* Right found item */}
            <div className="lg:col-span-5 bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700">Found Candidate in Custody</span>
                <span className="text-[11px] font-mono text-[#64748B]">FND-8841</span>
              </div>
              <div className="font-bold text-sm text-[#0F172A]">{candidateMatch.title}</div>
              <p className="text-xs text-[#64748B] line-clamp-2">
                {candidateMatch.description}
              </p>
              <div className="text-[11px] text-[#64748B] flex items-center gap-1 pt-1 font-mono">
                <span>{candidateMatch.building}</span> • <span>Locker #14B</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-[#64748B]">
            Algorithmic match evaluated category alignment (35 pts), location proximity (25 pts), date (20 pts), and vocabulary overlap (14 pts).
          </p>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedItemForClaim(candidateMatch || null)}
              className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Initiate Claim for this Item
            </motion.button>
            <Link
              to="/smart-match"
              className="px-4 py-2 border border-[#E2E8F0] hover:bg-slate-50 text-[#0F172A] text-xs font-semibold rounded-xl transition-colors shadow-xs"
            >
              Inspect Side-by-Side
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 4. ACTIVE REPORTS & CLAIMS OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open Reports */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h3 className="font-bold text-sm text-[#0F172A]">My Active Campus Reports</h3>
            <Link to="/my-reports" className="text-xs text-[#2563EB] hover:text-[#1D4ED8] font-semibold hover:underline">
              Manage &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {myLostItems.concat(myFoundItems).length === 0 ? (
              <div className="text-center py-8 text-xs text-[#64748B]">
                No active reports. Click "Report Lost Item" above if you've misplaced property.
              </div>
            ) : (
              myLostItems.concat(myFoundItems).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-slate-50 rounded-xl border border-[#E2E8F0] flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} size="sm" />
                      <span className="text-[11px] font-mono text-[#64748B]">{item.id}</span>
                    </div>
                    <div className="font-semibold text-xs text-[#0F172A] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {item.building} • {item.date}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedItemForDetails(item)}
                    className="px-3 py-1.5 border border-[#E2E8F0] hover:bg-white text-[#0F172A] text-xs font-semibold rounded-lg shrink-0 transition-colors bg-white shadow-xs"
                  >
                    View
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Claims & Handover Status */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-6 border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h3 className="font-bold text-sm text-[#0F172A]">Claim Status &amp; Tokens</h3>
            <Link to="/claims" className="text-xs text-[#2563EB] hover:text-[#1D4ED8] font-semibold hover:underline">
              View All Claims &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {myActiveClaims.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#64748B]">
                No active claims under investigation.
              </div>
            ) : (
              myActiveClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3.5 bg-slate-50 rounded-xl border border-[#E2E8F0] space-y-2 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="text-[11px] font-mono text-[#64748B]">{claim.id}</span>
                  </div>

                  <div className="font-semibold text-xs text-[#0F172A]">
                    {claim.itemTitle}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1.5 border-t border-[#E2E8F0]">
                    <span className="text-[#64748B]">
                      Locker: <strong className="text-[#0F172A]">{claim.custodyLocker || 'Admin Block Rm 104'}</strong>
                    </span>
                    {claim.handoverToken && (
                      <span className="font-mono font-bold text-[#2563EB] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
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

      {/* 5. QR SCANNER SIMULATION MODAL WITH FRAMER MOTION */}
      <AnimatePresence>
        {isQrModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-xs"
              onClick={() => setIsQrModalOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: 'spring', damping: 28, stiffness: 380 }}
              className="relative z-10 bg-white border border-[#E2E8F0] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-center"
            >
              <div className="flex justify-between items-center pb-2 border-b border-[#E2E8F0]">
                <span className="font-bold text-sm text-[#0F172A]">
                  Campus Custody QR Scanner
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsQrModalOpen(false)}
                  className="text-[#64748B] hover:text-[#0F172A] p-1 rounded-lg"
                >
                  ✕
                </motion.button>
              </div>

              <div className="w-48 h-48 mx-auto rounded-2xl bg-slate-50 border-2 border-dashed border-[#2563EB] flex flex-col items-center justify-center p-4">
                <QrCode className="w-16 h-16 text-[#2563EB] animate-pulse" />
                <span className="text-xs font-semibold text-[#64748B] mt-2">
                  Simulated Scanner
                </span>
              </div>

              <p className="text-xs text-[#64748B] leading-relaxed">
                Scan the physical identification QR plaque attached to Admin Block Custody Lockers #01 through #30.
              </p>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setIsQrModalOpen(false);
                  navigate('/smart-match');
                }}
                className="w-full py-2.5 bg-[#2563EB] text-white text-xs font-semibold rounded-xl hover:bg-[#1D4ED8] transition-colors shadow-xs"
              >
                Simulate Successful Scan (Locker #14B Detected)
              </motion.button>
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
