import React from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  Lock,
  Package,
  Layers,
  FileCheck2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION */}
      <section className="bg-[#101F3C] border border-[#1E3663] rounded-3xl p-6 sm:p-10 md:p-14 shadow-xl relative overflow-hidden text-white">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#2563EB]/20 to-[#38BDF8]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A2F57] border border-[#233F73] text-[#93C5FD] text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
            Easwari Engineering College Campus Custody
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Centralized Campus Property &amp; High-Confidence Recovery Network
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Eliminating scattered WhatsApp notices and physical paper posters. CampusLost provides structured, anti-fraud item logging across engineering laboratories, lecture halls, and hostels with strict custody verification.
          </p>

          {/* Primary CTA Cluster */}
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/report?mode=lost"
              className="px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              Report Lost Item
            </Link>

            <Link
              to="/report?mode=found"
              className="px-6 py-3 bg-[#142546] hover:bg-[#1A2F57] text-white border border-[#233F73] text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition-all"
            >
              <Package className="w-4 h-4 text-[#60A5FA]" />
              Report Found Item
            </Link>

            <Link
              to="/search"
              className="px-6 py-3 bg-white hover:bg-slate-100 text-[#101F3C] font-semibold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition-all shadow-xs"
            >
              <Search className="w-4 h-4 text-[#2563EB]" />
              Find My Item
            </Link>
          </div>
        </div>

        {/* Demonstration Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-[#1E3663] relative z-10">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#60A5FA]">348</div>
            <div className="text-xs font-medium text-slate-300">Demonstration Items Logged</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#34D399]">289</div>
            <div className="text-xs font-medium text-slate-300">Simulated Successful Reunions</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#38BDF8]">4 Vectors</div>
            <div className="text-xs font-medium text-slate-300">Correlation Matching Engine</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-white">Room 104</div>
            <div className="text-xs font-medium text-slate-300">Central Admin Block Intake</div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 mt-3 text-right">
          * Metrics displayed represent local demonstration figures for interface testing.
        </p>
      </section>

      {/* 3-STEP RECOVERY PIPELINE */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold">
            <Layers className="w-3.5 h-3.5 text-[#2563EB]" /> How CampusLost Works
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            3-Step Structured Custody Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Engineered for student privacy, scam prevention, and rapid physical return.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/50 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-lg group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
              1
            </div>
            <h3 className="font-bold text-base text-[#0F172A]">
              Instant Report with Secret Proof
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Submit your lost or found report in 60 seconds. Specify confidential markings that remain strictly hidden from public listings to eliminate impostor claims.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/50 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-lg group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
              2
            </div>
            <h3 className="font-bold text-base text-[#0F172A]">
              Deterministic Match Scoring
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              CampusLost evaluates 4 distinct vectors: category taxonomy, campus facility location, timestamp alignment, and lexical descriptions to highlight high-confidence matches.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/50 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-lg group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
              3
            </div>
            <h3 className="font-bold text-base text-[#0F172A]">
              Physical Verification &amp; Return
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Upon staff inspection of secret evidence, a digital verification token is issued. Present your college ID card at Admin Block Room 104 to receive your item and recovery receipt.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS BENTO */}
      <section className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-10 space-y-8 shadow-xs">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Designed for Campus Privacy and Accountability
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Balancing transparency with fraud protection for students, faculty, and security personnel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-[#2563EB] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#0F172A]">Privacy Guard Protocol</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Serial numbers, student registration details, and secret marks remain invisible to the public.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-100/70 text-[#4338CA] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#0F172A]">Smart Match Engine</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Configurable frontend matching cross-references category, building proximity, and dates with clear factor scoring.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100/70 text-[#B45309] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#0F172A]">Staff Custody Node</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Staff custody officers can verify items, assign locker references, and inspect secret proofs safely.
            </p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-[#E2E8F0] space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-[#15803D] flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#0F172A]">Digital Return Vouchers</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Every successful handover issues a verifiable demonstration receipt with timestamps and officer records.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
