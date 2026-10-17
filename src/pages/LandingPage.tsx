import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import {
  Search,
  PlusCircle,
  Package,
  Layers,
  ShieldCheck,
  Lock,
  Sparkles,
  FileCheck2,
  MapPin,
  Clock,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { staggerContainer, itemFadeUp, gentleSpring } from '../utils/motion';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { ItemReport } from '../types';

export const LandingPage: React.FC = () => {
  const { items, currentUser } = useApp();
  const navigate = useNavigate();
  const [selectedItemForModal, setSelectedItemForModal] = useState<ItemReport | null>(null);

  // Real verified live figures from actual state
  const totalItemsCount = items.length;
  const inCustodyCount = items.filter((i) => i.type === 'found').length;
  const returnedCount = items.filter((i) => i.status === 'returned').length;

  // Selected sample items for interactive custody preview pop-up
  const calcItem = items.find((i) => i.id === 'FND-8841') || items.find((i) => i.type === 'found') || items[0];
  const idItem = items.find((i) => i.id === 'LST-4412') || items[1] || items[0];

  const popSpring: Transition = {
    type: 'spring',
    stiffness: 400,
    damping: 24,
  };

  return (
    <div className="space-y-14 sm:space-y-16 pb-16">
      {/* 1. NATURAL EDITORIAL-STYLE HERO */}
      <section className="pt-2 sm:pt-6 pb-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column — Editorial Content */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-6"
          >
            {/* Small Institutional Eyebrow */}
            <motion.div
              variants={itemFadeUp}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              Easwari Engineering College · Campus Lost &amp; Found
            </motion.div>

            {/* Natural Typographic Headline */}
            <motion.h1
              variants={itemFadeUp}
              className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#0F172A] tracking-tight leading-[1.18]"
            >
              Lost something on campus?{' '}
              <span className="text-[#2563EB]">Let's bring it back.</span>
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={itemFadeUp}
              className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl"
            >
              Report missing belongings, discover found items, and reconnect with your belongings through one trusted campus platform.
            </motion.p>

            {/* Three Differentiated Action Buttons with Spring Pop-ups */}
            <motion.div
              variants={itemFadeUp}
              className="pt-1 flex flex-wrap items-center gap-3"
            >
              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={popSpring}
              >
                <Link
                  to="/report?mode=lost"
                  className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl shadow-xs hover:shadow-md transition-colors flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Report Lost Item</span>
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={popSpring}
              >
                <Link
                  to="/report?mode=found"
                  className="px-5 py-2.5 bg-white hover:bg-slate-50 text-[#0F172A] border border-[#CBD5E1] hover:border-slate-400 text-sm font-semibold rounded-xl transition-colors shadow-xs flex items-center gap-2"
                >
                  <Package className="w-4 h-4 text-[#2563EB]" />
                  <span>Report Found Item</span>
                </Link>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={popSpring}
              >
                <Link
                  to="/search"
                  className="px-4 py-2.5 text-[#2563EB] hover:text-[#1D4ED8] hover:bg-blue-50/70 text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>Find My Item</span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Compact Real Application Metrics */}
            <motion.div
              variants={itemFadeUp}
              className="pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center gap-6 sm:gap-8 text-xs text-[#64748B]"
            >
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold text-[#0F172A]">{totalItemsCount}</span>
                <span>Active campus records</span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-[#E2E8F0]" />
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold text-[#0F172A]">{inCustodyCount}</span>
                <span>Items in custody</span>
              </div>
              <div className="hidden sm:block w-px h-4 bg-[#E2E8F0]" />
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-bold text-[#15803D]">{returnedCount}</span>
                <span>Verified returns</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column — Supporting Believable Visual Composition with Interactive Pop-ups */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="relative p-5 sm:p-6 bg-slate-200/50 border border-[#E2E8F0] rounded-3xl space-y-3.5 shadow-xs">
              {/* Live Activity Pop-up Pill */}
              <motion.button
                type="button"
                onClick={() => setSelectedItemForModal(calcItem)}
                initial={{ opacity: 0, scale: 0.88, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20, delay: 0.25 }}
                className="w-full text-left flex items-center justify-between px-3.5 py-2 rounded-2xl bg-white border border-blue-200/90 shadow-xs hover:border-[#2563EB] hover:shadow-sm transition-all cursor-pointer group"
                title="Click to view live custody record"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
                  </span>
                  <span className="text-xs font-semibold text-[#0F172A]">Live Campus Custody Feed</span>
                </div>
                <span className="text-[11px] font-bold text-[#2563EB] group-hover:underline flex items-center gap-0.5">
                  Inspect Record <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </motion.button>

              {/* Supporting Item Card 1: Calculator in Safe Custody (Interactive Spring Pop-up) */}
              <motion.div
                whileHover={{ scale: 1.025, y: -4, boxShadow: '0 10px 24px -4px rgba(15, 23, 42, 0.08)' }}
                whileTap={{ scale: 0.98 }}
                transition={popSpring}
                onClick={() => setSelectedItemForModal(calcItem)}
                className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-4 sm:p-4.5 shadow-xs transition-all cursor-pointer group"
                title="Click to view item details and custody proof"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0 font-bold text-xs group-hover:bg-[#2563EB] group-hover:text-white transition-colors"
                    >
                      CASIO
                    </motion.div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          In Safe Custody
                        </span>
                        <span className="text-[11px] text-[#64748B]">Mech Block</span>
                      </div>
                      <h4 className="text-sm font-bold text-[#0F172A] mt-0.5 group-hover:text-[#2563EB] transition-colors flex items-center gap-1.5">
                        Casio fx-991CW Scientific Calculator
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 text-[#2563EB] transition-opacity" />
                      </h4>
                    </div>
                  </div>
                  <span className="text-[10px] text-[#64748B] font-mono px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 shrink-0">
                    Room 104
                  </span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB]" /> Audi 2 Lecture Hall
                  </span>
                  <span className="text-[#2563EB] font-medium text-[11px] flex items-center gap-1">
                    Locker #14B · Click to preview
                  </span>
                </div>
              </motion.div>

              {/* Supporting Item Card 2: Student ID Card Match (Interactive Spring Pop-up) */}
              <motion.div
                whileHover={{ scale: 1.025, y: -4, boxShadow: '0 10px 24px -4px rgba(15, 23, 42, 0.08)' }}
                whileTap={{ scale: 0.98 }}
                transition={popSpring}
                onClick={() => setSelectedItemForModal(idItem)}
                className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-4 sm:p-4.5 shadow-xs transition-all ml-0 sm:ml-5 cursor-pointer group"
                title="Click to view match correlation details"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <motion.div
                      whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4338CA] shrink-0 font-bold text-xs group-hover:bg-[#4338CA] group-hover:text-white transition-colors"
                    >
                      RFID
                    </motion.div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                          Match Suggested
                        </span>
                        <span className="text-[11px] text-[#64748B]">Central Library</span>
                      </div>
                      <h4 className="text-sm font-bold text-[#0F172A] mt-0.5 group-hover:text-[#2563EB] transition-colors flex items-center gap-1.5">
                        Student ID Card &amp; Blue Lanyard
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 text-[#2563EB] transition-opacity" />
                      </h4>
                    </div>
                  </div>
                  {/* Elastic Pop-in Badge */}
                  <motion.span
                    initial={{ scale: 0.8 }}
                    animate={{ scale: [0.9, 1.12, 1] }}
                    transition={{ type: 'spring', stiffness: 450, damping: 16, delay: 0.4 }}
                    className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0"
                  >
                    96% match
                  </motion.span>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#64748B]" /> Verified by Staff
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    Proof Protected · Click to preview
                  </span>
                </div>
              </motion.div>

              {/* Protocol Callout */}
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#475569] shadow-xs">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  Items verified and held at <strong>Admin Block Room 104</strong> with ID authentication.
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. HOW CAMPUSLOST WORKS (SPRING POP-UP STEPS) */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={popSpring}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold shadow-xs"
          >
            <Layers className="w-3.5 h-3.5 text-[#2563EB]" /> How CampusLost Works
          </motion.div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            A simple way to recover what's yours
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Engineered for student privacy, scam prevention, and rapid physical return across Easwari Engineering College.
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
            whileHover={{
              scale: 1.025,
              y: -5,
              boxShadow: '0 12px 28px -6px rgba(37, 99, 235, 0.12)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-6 shadow-xs transition-all space-y-3 group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.25, rotate: [0, -8, 8, 0] }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-sm group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200 shadow-xs"
            >
              1
            </motion.div>
            <h3 className="font-bold text-base text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
              Report
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Describe the lost or found item and where it was last seen. Specify confidential identifying marks that remain private to prevent fraud.
            </p>
          </motion.div>

          {/* Step 2: Match */}
          <motion.div
            variants={itemFadeUp}
            whileHover={{
              scale: 1.025,
              y: -5,
              boxShadow: '0 12px 28px -6px rgba(37, 99, 235, 0.12)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-6 shadow-xs transition-all space-y-3 group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.25, rotate: [0, -8, 8, 0] }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-sm group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200 shadow-xs"
            >
              2
            </motion.div>
            <h3 className="font-bold text-base text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
              Match
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Browse relevant reports and review potential matches identified through campus category taxonomy, facility proximity, and timestamps.
            </p>
          </motion.div>

          {/* Step 3: Recover */}
          <motion.div
            variants={itemFadeUp}
            whileHover={{
              scale: 1.025,
              y: -5,
              boxShadow: '0 12px 28px -6px rgba(37, 99, 235, 0.12)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-6 shadow-xs transition-all space-y-3 group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.25, rotate: [0, -8, 8, 0] }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-sm group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200 shadow-xs"
            >
              3
            </motion.div>
            <h3 className="font-bold text-base text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
              Recover
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Submit an ownership claim and follow the verification process at Admin Block Room 104 with your college ID card to reclaim your property.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. FEATURE HIGHLIGHTS (SPRING POP-UP CARDS) */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 sm:p-10 space-y-8 shadow-xs">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Designed for Campus Privacy and Accountability
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Balancing transparency with fraud protection for students, faculty, and security personnel.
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
            whileHover={{
              scale: 1.025,
              y: -4,
              borderColor: 'rgba(37, 99, 235, 0.35)',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-slate-50 hover:bg-slate-100/70 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5 transition-colors group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.15, rotate: [0, -6, 6, 0] }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-blue-100/80 text-[#2563EB] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition-colors"
            >
              <Lock className="w-4 h-4" />
            </motion.div>
            <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#2563EB] transition-colors">Privacy Guard Protocol</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Serial numbers, registration details, and secret proofs remain strictly hidden from public listings.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{
              scale: 1.025,
              y: -4,
              borderColor: 'rgba(67, 56, 202, 0.35)',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-slate-50 hover:bg-slate-100/70 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5 transition-colors group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.15, rotate: [0, -6, 6, 0] }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-indigo-100/80 text-[#4338CA] flex items-center justify-center group-hover:bg-[#4338CA] group-hover:text-white transition-colors"
            >
              <Sparkles className="w-4 h-4" />
            </motion.div>
            <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#4338CA] transition-colors">Smart Match Engine</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Automated correlations cross-reference category, campus building proximity, and dates with clear factor scoring.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{
              scale: 1.025,
              y: -4,
              borderColor: 'rgba(180, 83, 9, 0.35)',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-slate-50 hover:bg-slate-100/70 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5 transition-colors group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.15, rotate: [0, -6, 6, 0] }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-amber-100/80 text-[#B45309] flex items-center justify-center group-hover:bg-[#B45309] group-hover:text-white transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </motion.div>
            <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#B45309] transition-colors">Staff Custody Node</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Campus custody officers verify found items, assign physical locker references, and inspect proofs safely.
            </p>
          </motion.div>

          <motion.div
            variants={itemFadeUp}
            whileHover={{
              scale: 1.025,
              y: -4,
              borderColor: 'rgba(21, 128, 61, 0.35)',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
              transition: popSpring,
            }}
            whileTap={{ scale: 0.99 }}
            className="bg-slate-50 hover:bg-slate-100/70 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5 transition-colors group cursor-default"
          >
            <motion.div
              whileHover={{ scale: 1.15, rotate: [0, -6, 6, 0] }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="w-9 h-9 rounded-xl bg-emerald-100/80 text-[#15803D] flex items-center justify-center group-hover:bg-[#15803D] group-hover:text-white transition-colors"
            >
              <FileCheck2 className="w-4 h-4" />
            </motion.div>
            <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#15803D] transition-colors">Digital Return Vouchers</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Every successful handover issues a verifiable token and demonstration receipt with officer records.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Interactive Custody Preview Pop-up Modal */}
      <ItemDetailModal
        item={selectedItemForModal}
        isOpen={!!selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
        onInitiateClaim={(item) => {
          setSelectedItemForModal(null);
          if (!currentUser) {
            navigate(`/login?redirect=${encodeURIComponent('/search')}`);
          } else {
            navigate('/search');
          }
        }}
      />
    </div>
  );
};
