import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Sparkles,
  ShieldCheck,
  Lock,
  ArrowRight,
  Package,
  Layers,
  MapPin,
  Clock,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCard } from '../components/ItemCard';
import { ClaimModal } from '../components/ClaimModal';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { ItemReport } from '../types';

export const LandingPage: React.FC = () => {
  const { items, currentUser } = useApp();
  const navigate = useNavigate();
  const [selectedItemForClaim, setSelectedItemForClaim] = useState<ItemReport | null>(null);
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemReport | null>(null);
  const [activeChip, setActiveChip] = useState<string>('All');

  const handleInitiateClaim = (item: ItemReport) => {
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent('/')}`);
      return;
    }
    setSelectedItemForClaim(item);
  };

  // Filter items for preview section
  const filteredItems = items
    .filter((item) => {
      if (activeChip === 'All') return true;
      if (activeChip === 'Electronics')
        return item.category.includes('Electronics') || item.category.includes('Calculators');
      if (activeChip === 'ID Cards') return item.category.includes('ID Cards');
      if (activeChip === 'Books & Notes') return item.category.includes('Textbooks');
      if (activeChip === 'Bags & Bottles') return item.category.includes('Bags');
      return true;
    })
    .slice(0, 6);

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-6 sm:p-10 md:p-14 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-fixed text-primary text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Easwari Engineering College Campus Custody
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-on-surface tracking-tight leading-tight">
            Centralized Campus Property &amp; High-Confidence Recovery Network
          </h1>

          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            Eliminating scattered WhatsApp notices and physical paper posters. CampusLost provides structured, anti-fraud item logging across engineering laboratories, lecture halls, and hostels with strict custody verification.
          </p>

          {/* Primary CTA Cluster */}
          <div className="pt-4 flex flex-wrap gap-3">
            <Link
              to="/report?mode=lost"
              className="px-6 py-3 bg-primary-container hover:bg-primary text-on-primary text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
            >
              <PlusCircle className="w-4 h-4" />
              Report Lost Item
            </Link>

            <Link
              to="/report?mode=found"
              className="px-6 py-3 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition-all"
            >
              <Package className="w-4 h-4 text-primary" />
              Report Found Item
            </Link>

            <Link
              to="/search"
              className="px-6 py-3 bg-surface-container text-primary hover:bg-surface-container-high text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition-all"
            >
              <Search className="w-4 h-4" />
              Find My Item
            </Link>
          </div>
        </div>

        {/* Demonstration Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-outline-variant/60 relative z-10">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-primary">348</div>
            <div className="text-xs font-medium text-on-surface-variant">Demonstration Items Logged</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700">289</div>
            <div className="text-xs font-medium text-on-surface-variant">Simulated Successful Reunions</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-primary-container">4 Vectors</div>
            <div className="text-xs font-medium text-on-surface-variant">Correlation Matching Engine</div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-on-surface">Room 104</div>
            <div className="text-xs font-medium text-on-surface-variant">Central Admin Block Intake</div>
          </div>
        </div>

        <p className="text-[11px] text-outline mt-3 text-right">
          * Metrics displayed represent local demonstration figures for interface testing.
        </p>
      </section>

      {/* 3-STEP RECOVERY PIPELINE */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Layers className="w-3.5 h-3.5" /> How CampusLost Works
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-on-surface">
            3-Step Structured Custody Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Engineered for student privacy, scam prevention, and rapid physical return.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center font-bold text-lg">
              1
            </div>
            <h3 className="font-bold text-base text-on-surface">
              Instant Report with Secret Proof
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Submit your lost or found report in 60 seconds. Specify confidential markings that remain strictly hidden from public listings to eliminate impostor claims.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center font-bold text-lg">
              2
            </div>
            <h3 className="font-bold text-base text-on-surface">
              Deterministic Match Scoring
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              CampusLost evaluates 4 distinct vectors: category taxonomy, campus facility location, timestamp alignment, and lexical descriptions to highlight high-confidence matches.
            </p>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm hover:border-primary transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center font-bold text-lg">
              3
            </div>
            <h3 className="font-bold text-base text-on-surface">
              Physical Verification &amp; Return
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Upon staff inspection of secret evidence, a digital verification token is issued. Present your college ID card at Admin Block Room 104 to receive your item and recovery receipt.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS BENTO */}
      <section className="bg-surface-container-low border border-outline-variant rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-on-surface">
            Designed for Campus Privacy and Accountability
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Balancing transparency with fraud protection for students, faculty, and security personnel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-on-surface">Privacy Guard Protocol</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Serial numbers, student registration details, and secret marks remain invisible to the public.
            </p>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-on-surface">Smart Match Engine</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Configurable frontend matching cross-references category, building proximity, and dates with clear factor scoring.
            </p>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-on-surface">Staff Custody Node</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Staff custody officers can verify items, assign locker references, and inspect secret proofs safely.
            </p>
          </div>

          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant space-y-2 shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-on-surface">Digital Return Vouchers</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Every successful handover issues a verifiable demonstration receipt with timestamps and officer records.
            </p>
          </div>
        </div>
      </section>

      {/* LIVE CAMPUS REPOSITORY PREVIEW */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-on-surface">
              Recently Reported Campus Items
            </h2>
            <p className="text-xs text-on-surface-variant">
              Browse active items in custody or reported lost across Easwari Engineering College.
            </p>
          </div>

          <Link
            to="/search"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            View all {items.length} items <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {['All', 'Electronics', 'ID Cards', 'Books & Notes', 'Bags & Bottles'].map((chip) => (
            <button
              key={chip}
              onClick={() => setActiveChip(chip)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeChip === chip
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant border border-outline-variant'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onClaim={(item) => handleInitiateClaim(item)}
              onViewDetails={(item) => setSelectedItemForDetails(item)}
              onFoundAction={(item) =>
                navigate(`/report?mode=found&prefill=${encodeURIComponent(item.title)}`)
              }
            />
          ))}
        </div>
      </section>

      {/* TRUST AND SAFETY NOTICE */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-primary font-bold text-base">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span>Trust &amp; Safety Protocol for Students</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-on-surface-variant leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-semibold text-on-surface">Never Meet Unaccompanied in Isolated Areas</h3>
            <p>
              Always conduct property handovers in public, well-lit spaces—preferably directly inside the Campus Custody Office at Admin Block Room 104 or at the Department Reception.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-on-surface">Strict Disciplinary Action for False Claims</h3>
            <p>
              Attempting to claim property that does not belong to you is monitored and subject to immediate review under Section 14 of the College Disciplinary Regulations.
            </p>
          </div>
        </div>
      </section>

      {/* MODALS */}
      <ClaimModal
        item={selectedItemForClaim}
        isOpen={!!selectedItemForClaim}
        onClose={() => setSelectedItemForClaim(null)}
        onSuccess={(claimId) => {
          navigate('/claims');
        }}
      />

      <ItemDetailModal
        item={selectedItemForDetails}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        onInitiateClaim={(item) => {
          setSelectedItemForDetails(null);
          handleInitiateClaim(item);
        }}
      />
    </div>
  );
};
