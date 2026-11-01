import React from 'react';
import { Link } from 'react-router-dom';
import { motion, Transition } from 'framer-motion';
import {
  Search,
  PlusCircle,
  Package,
  Layers,
  ShieldCheck,
  Lock,
  Sparkles,
  FileCheck2,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { staggerContainer, itemFadeUp } from '../utils/motion';

export const LandingPage: React.FC = () => {
  const { items } = useApp();

  // Real verified live figures from actual state
  const totalItemsCount = items.length;
  const inCustodyCount = items.filter((i) => i.type === 'found').length;
  const returnedCount = items.filter((i) => i.status === 'returned').length;

  const appleSpring: Transition = {
    type: 'spring',
    stiffness: 350,
    damping: 26,
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-16">
      {/* 1. NATURAL EDITORIAL-STYLE HERO */}
      <section className="pt-6 sm:pt-10 pb-4">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-w-3xl space-y-6"
        >
          {/* Institutional Eyebrow */}
          <motion.div
            variants={itemFadeUp}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A]" />
            <span>Easwari Engineering College · Campus Custody &amp; Lost Property</span>
          </motion.div>

          {/* Typographic Headline */}
          <motion.h1
            variants={itemFadeUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight leading-[1.08]"
          >
            Lost something on campus?{' '}
            <span className="text-[#2D5A43] dark:text-[#8BB79A]">Let's bring it back.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            variants={itemFadeUp}
            className="text-base sm:text-lg text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed max-w-2xl font-normal"
          >
            Report missing property, browse verified custody logs, and reconnect with your belongings through a safe, private campus network.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            variants={itemFadeUp}
            className="pt-2 flex flex-wrap items-center gap-3"
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={appleSpring}
            >
              <Link
                to="/report?mode=lost"
                className="px-6 py-3 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-sm font-semibold rounded-full shadow-xs transition-colors flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Report Lost Item</span>
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={appleSpring}
            >
              <Link
                to="/report?mode=found"
                className="px-6 py-3 bg-white dark:bg-[#202321] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] border border-black/[0.1] dark:border-white/[0.08] text-sm font-semibold rounded-full transition-colors shadow-xs flex items-center gap-2"
              >
                <Package className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                <span>Report Found Item</span>
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={appleSpring}
            >
              <Link
                to="/search"
                className="px-5 py-3 text-[#1D1D1F] dark:text-[#F5F5F2] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] text-sm font-medium rounded-full transition-colors flex items-center gap-1.5"
              >
                <Search className="w-4 h-4 text-[#6E6E73] dark:text-[#A6AAA6]" />
                <span>Browse Listings</span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Live Application Metrics */}
          <motion.div
            variants={itemFadeUp}
            className="pt-8 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center gap-8 sm:gap-10 text-xs text-[#86868B] dark:text-[#A6AAA6]"
          >
            <div className="space-y-0.5">
              <div className="text-xl sm:text-2xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">{totalItemsCount}</div>
              <div>Active campus records</div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-black/[0.06] dark:bg-white/[0.08]" />
            <div className="space-y-0.5">
              <div className="text-xl sm:text-2xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] font-mono">{inCustodyCount}</div>
              <div>Items logged in custody</div>
            </div>
            <div className="hidden sm:block w-px h-8 bg-black/[0.06] dark:bg-white/[0.08]" />
            <div className="space-y-0.5">
              <div className="text-xl sm:text-2xl font-bold text-[#2D5A43] dark:text-[#8BB79A] font-mono">{returnedCount}</div>
              <div>Verified campus returns</div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. HOW CAMPUSLOST WORKS */}
      <section className="space-y-10">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] text-[#6E6E73] dark:text-[#A6AAA6] text-xs font-semibold">
            <Layers className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span>Process Overview</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
            A simple way to recover what's yours
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            Engineered for student privacy, fraud prevention, and rapid physical return across Easwari Engineering College.
          </p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Step 1: Report */}
          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -3, transition: appleSpring }}
            className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-4 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center justify-center font-bold text-sm group-hover:bg-[#EAF2ED] dark:group-hover:bg-[#1E3325] group-hover:text-[#2D5A43] dark:group-hover:text-[#8BB79A] transition-colors">
              1
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
                Report Details
              </h3>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                Describe the lost or found property. Specify confidential identifying marks that remain private to prevent false claims.
              </p>
            </div>
          </motion.div>

          {/* Step 2: Match */}
          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -3, transition: appleSpring }}
            className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-4 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center justify-center font-bold text-sm group-hover:bg-[#EAF2ED] dark:group-hover:bg-[#1E3325] group-hover:text-[#2D5A43] dark:group-hover:text-[#8BB79A] transition-colors">
              2
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
                Automated Correlation
              </h3>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                Browse relevant listings and review candidate matches generated via campus taxonomy, building proximity, and timeframe.
              </p>
            </div>
          </motion.div>

          {/* Step 3: Recover */}
          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -3, transition: appleSpring }}
            className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-4 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center justify-center font-bold text-sm group-hover:bg-[#EAF2ED] dark:group-hover:bg-[#1E3325] group-hover:text-[#2D5A43] dark:group-hover:text-[#8BB79A] transition-colors">
              3
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
                Physical Verification
              </h3>
              <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                Reclaim your property at Admin Block Room 104 with your college RFID card and verification code issued upon claim approval.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. FEATURE HIGHLIGHTS */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-7 sm:p-10 space-y-8 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="text-2xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
            Designed for Campus Privacy and Accountability
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6]">
            Balancing transparency with fraud protection for students, faculty, and custody officers.
          </p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -2, transition: appleSpring }}
            className="bg-[#F5F5F7] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center shadow-xs">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Privacy Guard Protocol</h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
              Serial numbers, registration details, and secret proofs remain hidden from public listings.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -2, transition: appleSpring }}
            className="bg-[#F5F5F7] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Smart Match Engine</h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
              Correlations cross-reference category, campus building proximity, and dates with transparent factor scoring.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -2, transition: appleSpring }}
            className="bg-[#F5F5F7] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Custody Lockers</h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
              Campus custody officers verify found items, assign physical locker references, and inspect proofs safely.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{ y: -2, transition: appleSpring }}
            className="bg-[#F5F5F7] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center shadow-xs">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Digital Vouchers</h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
              Every successful handover issues a verifiable token and demonstration receipt with officer records.
            </p>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};
