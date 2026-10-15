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
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-10 md:p-14 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#8B5CF6]/10 to-[#22D3EE]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-[#22D3EE]" />
            Easwari Engineering College Campus Custody
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F5F7FF] tracking-tight leading-tight">
            Centralized Campus Property &amp; High-Confidence Recovery Network
          </h1>

          <p className="text-sm sm:text-base text-[#A7B2CE] leading-relaxed">
            Eliminating scattered WhatsApp notices and physical paper posters. CampusLost provides structured, anti-fraud item logging across engineering laboratories, lecture halls, and hostels with strict custody verification.
          </p>

          {/* Primary CTA Cluster */}
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/report?mode=lost"
              className="px-6 py-3 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-violet-950/50 hover:shadow-violet-900/60 transition-all active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              Report Lost Item
            </Link>

            <Link
              to="/report?mode=found"
              className="px-6 py-3 bg-[#151D32] hover:bg-[#1B2540] text-[#F5F7FF] border border-[#29324C] text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition-all"
            >
              <Package className="w-4 h-4 text-[#22D3EE]" />
              Report Found Item
            </Link>

            <Link
              to="/search"
              className="px-6 py-3 bg-[#1B2540] text-[#22D3EE] hover:bg-[#222D4D] border border-[#29324C] hover:border-[#22D3EE]/40 text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition-all"
            >
              <Search className="w-4 h-4" />
              Find My Item
            </Link>
          </div>
        </div>

        {/* Demonstration Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-[#29324C] relative z-10">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#8B5CF6]">348</div>
            <div className="text-xs font-medium text-[#A7B2CE]">Demonstration Items Logged</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#34D399]">289</div>
            <div className="text-xs font-medium text-[#A7B2CE]">Simulated Successful Reunions</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#22D3EE]">4 Vectors</div>
            <div className="text-xs font-medium text-[#A7B2CE]">Correlation Matching Engine</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FF]">Room 104</div>
            <div className="text-xs font-medium text-[#A7B2CE]">Central Admin Block Intake</div>
          </div>
        </div>

        <p className="text-[11px] text-[#627299] mt-3 text-right">
          * Metrics displayed represent local demonstration figures for interface testing.
        </p>
      </section>

      {/* 3-STEP RECOVERY PIPELINE */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#C4B5FD] text-xs font-semibold">
            <Layers className="w-3.5 h-3.5 text-[#8B5CF6]" /> How CampusLost Works
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F5F7FF]">
            3-Step Structured Custody Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-[#A7B2CE]">
            Engineered for student privacy, scam prevention, and rapid physical return.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 rounded-2xl p-6 shadow-xl transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#1B2540] border border-[#29324C] text-[#22D3EE] flex items-center justify-center font-bold text-lg group-hover:text-[#8B5CF6] transition-colors">
              1
            </div>
            <h3 className="font-bold text-base text-[#F5F7FF]">
              Instant Report with Secret Proof
            </h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Submit your lost or found report in 60 seconds. Specify confidential markings that remain strictly hidden from public listings to eliminate impostor claims.
            </p>
          </div>

          <div className="bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 rounded-2xl p-6 shadow-xl transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#1B2540] border border-[#29324C] text-[#22D3EE] flex items-center justify-center font-bold text-lg group-hover:text-[#8B5CF6] transition-colors">
              2
            </div>
            <h3 className="font-bold text-base text-[#F5F7FF]">
              Deterministic Match Scoring
            </h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              CampusLost evaluates 4 distinct vectors: category taxonomy, campus facility location, timestamp alignment, and lexical descriptions to highlight high-confidence matches.
            </p>
          </div>

          <div className="bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 rounded-2xl p-6 shadow-xl transition-all duration-200 space-y-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#1B2540] border border-[#29324C] text-[#22D3EE] flex items-center justify-center font-bold text-lg group-hover:text-[#8B5CF6] transition-colors">
              3
            </div>
            <h3 className="font-bold text-base text-[#F5F7FF]">
              Physical Verification &amp; Return
            </h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Upon staff inspection of secret evidence, a digital verification token is issued. Present your college ID card at Admin Block Room 104 to receive your item and recovery receipt.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS BENTO */}
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[#F5F7FF]">
            Designed for Campus Privacy and Accountability
          </h2>
          <p className="text-xs sm:text-sm text-[#A7B2CE] mt-1">
            Balancing transparency with fraud protection for students, faculty, and security personnel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#1B2540] p-5 rounded-2xl border border-[#29324C] space-y-2.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#F5F7FF]">Privacy Guard Protocol</h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Serial numbers, student registration details, and secret marks remain invisible to the public.
            </p>
          </div>

          <div className="bg-[#1B2540] p-5 rounded-2xl border border-[#29324C] space-y-2.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#8B5CF6] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#F5F7FF]">Smart Match Engine</h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Configurable frontend matching cross-references category, building proximity, and dates with clear factor scoring.
            </p>
          </div>

          <div className="bg-[#1B2540] p-5 rounded-2xl border border-[#29324C] space-y-2.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#FBBF24]/15 border border-[#FBBF24]/30 text-[#FBBF24] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#F5F7FF]">Staff Custody Node</h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Staff custody officers can verify items, assign locker references, and inspect secret proofs safely.
            </p>
          </div>

          <div className="bg-[#1B2540] p-5 rounded-2xl border border-[#29324C] space-y-2.5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-[#34D399]/15 border border-[#34D399]/30 text-[#34D399] flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-[#F5F7FF]">Digital Return Vouchers</h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Every successful handover issues a verifiable demonstration receipt with timestamps and officer records.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
