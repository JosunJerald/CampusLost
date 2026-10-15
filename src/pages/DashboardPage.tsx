import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    <div className="space-y-8 pb-12">
      {/* 1. WELCOME HEADER BANNER */}
      <section className="bg-[#151D32] rounded-3xl p-6 md:p-8 border border-[#29324C] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Subtle accent glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#8B5CF6]/10 to-[#22D3EE]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B2540] border border-[#29324C] text-[#22D3EE] text-xs font-semibold">
            <span>👋</span>
            <span>
              Academic Semester Odd 2024-25 | Roll: {currentUser.rollNumber || '310622104018'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FF] tracking-tight">
            Good morning, {currentUser.name} — Let's help you recover what matters.
          </h1>

          <p className="text-xs sm:text-sm text-[#A7B2CE] leading-relaxed">
            Your reported Casio calculator has <strong className="text-[#8B5CF6] font-bold">algorithmic potential matches</strong> waiting for your review. Security Custody Locker #14B has verified a matching item in the Admin Block.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap md:flex-col lg:flex-row items-stretch gap-2.5 shrink-0 relative z-10">
          <Link
            to="/report?mode=lost"
            className="px-4 py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-violet-950/40 transition-all active:scale-[0.98]"
          >
            <PlusCircle className="w-4 h-4" />
            Report Lost Item
          </Link>

          <Link
            to="/report?mode=found"
            className="px-4 py-2.5 bg-[#151D32] hover:bg-[#1B2540] text-[#F5F7FF] border border-[#29324C] text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Package className="w-4 h-4 text-[#22D3EE]" />
            Report Found Item
          </Link>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="px-3.5 py-2.5 bg-[#1B2540] text-[#22D3EE] hover:bg-[#222D4D] border border-[#29324C] hover:border-[#22D3EE]/40 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all"
            title="Scan QR Code on Smart Lockers"
          >
            <QrCode className="w-4 h-4" />
            Scan QR Locker
          </button>
        </div>
      </section>

      {/* 2. 4 KEY KPI METRICS CARDS BENTO LAYOUT */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <Link
          to="/my-reports"
          className="bg-[#151D32] p-5 rounded-2xl border border-[#29324C] shadow-xl hover:border-[#8B5CF6]/50 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#A7B2CE]">My Open Reports</span>
            <div className="w-8 h-8 rounded-lg bg-[#1B2540] border border-[#29324C] text-[#22D3EE] flex items-center justify-center group-hover:bg-[#8B5CF6] group-hover:text-white transition-colors">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#F5F7FF]">
            {myLostItems.length + myFoundItems.length} Active
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-[#22D3EE] truncate">
            <span className="w-2 h-2 rounded-full bg-[#22D3EE] shrink-0"></span>
            <span className="truncate">
              {myLostItems[0]?.title || 'No active loss report'}
            </span>
          </div>
        </Link>

        {/* KPI 2 */}
        <Link
          to="/smart-match"
          className="bg-gradient-to-br from-[#151D32] to-[#1B2540] p-5 rounded-2xl border-2 border-[#8B5CF6]/40 shadow-xl hover:border-[#8B5CF6] transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#8B5CF6]">High-Confidence Matches</span>
            <div className="w-8 h-8 rounded-lg bg-[#8B5CF6] text-white flex items-center justify-center shadow-md shadow-violet-950/40">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#C4B5FD]">2 Candidates</div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] font-bold border border-[#8B5CF6]/30 text-[11px]">
              94% Match
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] font-bold border border-[#8B5CF6]/30 text-[11px]">
              72% Match
            </span>
          </div>
        </Link>

        {/* KPI 3 */}
        <Link
          to="/claims"
          className="bg-[#151D32] p-5 rounded-2xl border border-[#29324C] shadow-xl hover:border-[#8B5CF6]/50 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#A7B2CE]">Pending Claims</span>
            <div className="w-8 h-8 rounded-lg bg-[#1B2540] border border-[#29324C] text-[#FBBF24] flex items-center justify-center group-hover:bg-[#FBBF24]/20 transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#F5F7FF]">
            {myActiveClaims.length} Under Review
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-[#FBBF24] truncate">
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Officer Review (Locker #14B)</span>
          </div>
        </Link>

        {/* KPI 4 */}
        <div className="bg-[#151D32] p-5 rounded-2xl border border-[#29324C] shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#A7B2CE]">Safely Recovered</span>
            <div className="w-8 h-8 rounded-lg bg-[#1B2540] border border-[#29324C] text-[#34D399] flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-[#F5F7FF]">
            {recoveredClaims.length + 2} Items
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-[#34D399] truncate">
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">EEC ID Lanyard &amp; USB Drive</span>
          </div>
        </div>
      </section>

      {/* 3. ACTIONABLE SMART MATCH SPOTLIGHT PREVIEW */}
      <section className="bg-[#151D32] rounded-3xl p-6 sm:p-8 border border-[#29324C] shadow-2xl space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-4 border-b border-[#29324C] gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/35 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-ping"></span>
                Potential Match Identified
              </span>
              <span className="text-xs font-mono text-[#A7B2CE]">Ref: #ML-8841</span>
            </div>
            <h2 className="text-lg font-bold text-[#F5F7FF] mt-1">
              High-Confidence Recovery Candidate Ready for Review
            </h2>
          </div>

          <Link
            to="/smart-match"
            className="text-xs font-bold text-[#8B5CF6] hover:text-[#A78BFA] hover:underline flex items-center gap-1"
          >
            Open Smart Match Center <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {candidateMatch && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left comparison item */}
            <div className="lg:col-span-5 bg-[#1B2540] p-4 rounded-xl border border-[#29324C] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8B5CF6]">Your Reported Lost Item</span>
                <span className="text-[11px] font-mono text-[#A7B2CE]">LST-4412</span>
              </div>
              <div className="font-bold text-sm text-[#F5F7FF]">
                {myLostCasio?.title || 'Casio fx-991CW Scientific Calculator'}
              </div>
              <p className="text-xs text-[#A7B2CE] line-clamp-2">
                {myLostCasio?.description}
              </p>
              <div className="text-[11px] text-[#627299] flex items-center gap-1 pt-1 font-mono">
                <span>Mechanical Block — Audi 2</span> • <span>Sep 28, 2024</span>
              </div>
            </div>

            {/* Middle Match Score Gauge */}
            <div className="lg:col-span-2 text-center py-2 space-y-1">
              <div className="w-16 h-16 rounded-full border-4 border-[#8B5CF6] bg-[#151D32] mx-auto flex flex-col items-center justify-center shadow-lg shadow-violet-950/40">
                <span className="text-xl font-extrabold text-[#8B5CF6] leading-none">94</span>
                <span className="text-[9px] font-bold text-[#A7B2CE]">/100</span>
              </div>
              <div className="text-xs font-bold text-[#F5F7FF]">Match Score</div>
              <div className="text-[10px] text-[#34D399] font-semibold">High Confidence</div>
            </div>

            {/* Right found item */}
            <div className="lg:col-span-5 bg-[#1B2540] p-4 rounded-xl border border-[#29324C] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#34D399]">Found Candidate in Custody</span>
                <span className="text-[11px] font-mono text-[#A7B2CE]">FND-8841</span>
              </div>
              <div className="font-bold text-sm text-[#F5F7FF]">{candidateMatch.title}</div>
              <p className="text-xs text-[#A7B2CE] line-clamp-2">
                {candidateMatch.description}
              </p>
              <div className="text-[11px] text-[#627299] flex items-center gap-1 pt-1 font-mono">
                <span>{candidateMatch.building}</span> • <span>Locker #14B</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-[#A7B2CE]">
            Algorithmic match evaluated category alignment (35 pts), location proximity (25 pts), date (20 pts), and vocabulary overlap (14 pts).
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedItemForClaim(candidateMatch || null)}
              className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl shadow-md shadow-violet-950/40 transition-all active:scale-[0.98]"
            >
              Initiate Claim for this Item
            </button>
            <Link
              to="/smart-match"
              className="px-4 py-2 border border-[#29324C] hover:bg-[#1B2540] text-[#F5F7FF] text-xs font-semibold rounded-xl transition-all"
            >
              Inspect Side-by-Side
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ACTIVE REPORTS & CLAIMS OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Open Reports */}
        <div className="bg-[#151D32] rounded-3xl p-6 border border-[#29324C] shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
            <h3 className="font-bold text-sm text-[#F5F7FF]">My Active Campus Reports</h3>
            <Link to="/my-reports" className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] font-semibold hover:underline">
              Manage &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {myLostItems.concat(myFoundItems).length === 0 ? (
              <div className="text-center py-8 text-xs text-[#A7B2CE]">
                No active reports. Click "Report Lost Item" above if you've misplaced property.
              </div>
            ) : (
              myLostItems.concat(myFoundItems).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-[#1B2540] rounded-xl border border-[#29324C] flex items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} size="sm" />
                      <span className="text-[11px] font-mono text-[#A7B2CE]">{item.id}</span>
                    </div>
                    <div className="font-semibold text-xs text-[#F5F7FF] truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#A7B2CE] truncate">
                      {item.building} • {item.date}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedItemForDetails(item)}
                    className="px-3 py-1.5 border border-[#29324C] hover:bg-[#151D32] text-[#F5F7FF] text-xs font-semibold rounded-lg shrink-0 transition-colors"
                  >
                    View
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Claims & Handover Status */}
        <div className="bg-[#151D32] rounded-3xl p-6 border border-[#29324C] shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
            <h3 className="font-bold text-sm text-[#F5F7FF]">Claim Status &amp; Tokens</h3>
            <Link to="/claims" className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] font-semibold hover:underline">
              View All Claims &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {myActiveClaims.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#A7B2CE]">
                No active claims under investigation.
              </div>
            ) : (
              myActiveClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-3.5 bg-[#1B2540] rounded-xl border border-[#29324C] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="text-[11px] font-mono text-[#A7B2CE]">{claim.id}</span>
                  </div>

                  <div className="font-semibold text-xs text-[#F5F7FF]">
                    {claim.itemTitle}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1.5 border-t border-[#29324C]">
                    <span className="text-[#A7B2CE]">
                      Locker: <strong className="text-[#F5F7FF]">{claim.custodyLocker || 'Admin Block Rm 104'}</strong>
                    </span>
                    {claim.handoverToken && (
                      <span className="font-mono font-bold text-[#22D3EE] bg-[#22D3EE]/15 border border-[#22D3EE]/30 px-2 py-0.5 rounded">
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
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B1020]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="flex justify-between items-center pb-2 border-b border-[#29324C]">
              <span className="font-bold text-sm text-[#F5F7FF]">
                Campus Custody QR Scanner
              </span>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="text-[#A7B2CE] hover:text-[#F5F7FF] p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="w-48 h-48 mx-auto rounded-2xl bg-[#1B2540] border-2 border-dashed border-[#8B5CF6] flex flex-col items-center justify-center p-4">
              <QrCode className="w-16 h-16 text-[#8B5CF6] animate-pulse" />
              <span className="text-xs font-semibold text-[#A7B2CE] mt-2">
                Simulated Scanner
              </span>
            </div>

            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Scan the physical identification QR plaque attached to Admin Block Custody Lockers #01 through #30.
            </p>

            <button
              onClick={() => {
                setIsQrModalOpen(false);
                navigate('/smart-match');
              }}
              className="w-full py-2.5 bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl hover:bg-[#7C3AED] transition-colors shadow-md shadow-violet-950/40"
            >
              Simulate Successful Scan (Locker #14B Detected)
            </button>
          </div>
        </div>
      )}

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
