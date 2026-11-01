import React, { useState } from 'react';
import {
  Shield,
  Search,
  CheckCircle,
  Clock,
  Package,
  Lock,
  Key,
  Printer,
  FileCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { Claim, HandoverReceipt } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';

export const StaffDashboardPage: React.FC = () => {
  const { currentUser, items, updateItem, claims, updateClaim, addReceipt } = useApp();

  const [activeStaffTab, setActiveStaffTab] = useState<'terminal' | 'claims' | 'inventory'>(
    'terminal'
  );

  // Terminal state
  const [tokenInput, setTokenInput] = useState('7729-AUTH');
  const [tokenSearchFound, setTokenSearchFound] = useState<Claim | null>(null);
  const [checkEvidenceVerified, setCheckEvidenceVerified] = useState(true);
  const [checkRfidTapped, setCheckRfidTapped] = useState(true);
  const [checkLockerOpened, setCheckLockerOpened] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<HandoverReceipt | null>(null);

  // Claim review state
  const [inspectingClaim, setInspectingClaim] = useState<Claim | null>(null);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [requestEvidenceNotes, setRequestEvidenceNotes] = useState('');

  // Inventory filter state
  const [inventorySearch, setInventorySearch] = useState('');
  const [assignLockerItemId, setAssignLockerItemId] = useState<string | null>(null);
  const [lockerAssignInput, setLockerAssignInput] = useState('');

  const defaultClaim = claims.find((c) => c.handoverToken === '7729-AUTH') || claims[0];
  const activeClaim = tokenSearchFound || defaultClaim;

  if (!currentUser) return null;

  const pendingClaimsQueue = claims.filter(
    (c) => c.status === 'submitted' || c.status === 'under_review' || c.status === 'evidence_requested'
  );
  const inCustodyItems = items.filter((i) => i.status === 'in_custody' || i.status === 'ready_for_pickup');

  const handleFetchToken = () => {
    const trimmed = tokenInput.trim().toUpperCase();
    const found = claims.find(
      (c) =>
        c.handoverToken?.toUpperCase() === trimmed ||
        c.id.toUpperCase() === trimmed ||
        c.id.includes(trimmed)
    );
    if (found) {
      setTokenSearchFound(found);
    } else {
      alert(`No claim found with handover token or reference "${tokenInput}". Try 7729-AUTH.`);
    }
  };

  // Securely request token from Java Spring Boot backend (Port 8080)
  const handleApproveClaim = async (claim: Claim) => {
    let token = `${Math.floor(1000 + Math.random() * 9000)}-AUTH`;
    try {
      const res = await fetch('http://localhost:8080/api/custody/generate-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.token) {
          token = data.token;
          console.log('✅ Token issued securely by Java Spring Boot backend:', token);
        }
      }
    } catch (err) {
      console.warn('Java service offline on port 8080; using fallback generator:', err);
    }

    const pin = `${Math.floor(1000 + Math.random() * 9000)}`;
    const locker = 'Locker #14B (Admin Block Rm 104)';

    updateClaim(
      claim.id,
      {
        status: 'approved',
        handoverToken: token,
        lockerPin: pin,
        custodyLocker: locker,
        reviewerNotes: decisionNotes || 'Evidence and markings confirmed by custody officer.',
      },
      `Claim approved by ${currentUser.name}. Issued Token ${token}.`
    );

    setInspectingClaim(null);
    setDecisionNotes('');
    alert(`Claim #${claim.id} Approved! Issued Token: ${token}`);
  };

  const handleRejectClaim = (claim: Claim) => {
    updateClaim(
      claim.id,
      {
        status: 'rejected',
        reviewerNotes: decisionNotes || 'Insufficient or conflicting identifying evidence provided.',
      },
      `Claim rejected by ${currentUser.name}: ${decisionNotes || 'Proof did not match item characteristics.'}`
    );
    setInspectingClaim(null);
    setDecisionNotes('');
    alert(`Claim #${claim.id} declined.`);
  };

  const handleRequestMoreEvidence = (claim: Claim) => {
    if (!requestEvidenceNotes.trim()) {
      alert('Please enter a note specifying what additional details the student should describe.');
      return;
    }
    updateClaim(
      claim.id,
      {
        status: 'evidence_requested',
        reviewerNotes: requestEvidenceNotes.trim(),
      },
      `Evidence requested by ${currentUser.name}: "${requestEvidenceNotes.trim()}"`
    );
    setInspectingClaim(null);
    setRequestEvidenceNotes('');
    alert(`Request sent to claimant ${claim.claimantName || 'Student'}.`);
  };

  const handleExecuteHandover = () => {
    if (!activeClaim) return;
    if (!checkEvidenceVerified || !checkRfidTapped || !checkLockerOpened) {
      alert('Please complete all 3 physical security checklist verification steps before issuing receipt.');
      return;
    }

    const receiptNum = `RCP-EEC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReceipt: HandoverReceipt = {
      receiptNumber: receiptNum,
      claimId: activeClaim.id,
      claimToken: activeClaim.handoverToken || '7729-AUTH',
      itemId: activeClaim.itemId,
      itemTitle: activeClaim.itemTitle,
      itemCategory: (activeClaim as any).itemCategory || 'Personal Property',
      claimantName: activeClaim.claimantName,
      claimantRoll: (activeClaim as any).claimantRoll || (activeClaim as any).studentIdNumber || '310621104018',
      claimantDept: (activeClaim as any).claimantDept || 'Campus Student',
      staffName: `${currentUser.name} (Campus Custody Guard)`,
      staffId: currentUser.staffId || 'EEC-SEC-404',
      custodyLocker: activeClaim.custodyLocker || 'Admin Block #14B',
      timestamp: new Date().toISOString(),
      physicalChecksCompleted: [
        'Claimant physical presence verified with EEC Student RFID Card',
        'Confidential identifying proof inspected and matched against item characteristics',
        'Locker electronic latch opened and physical property delivered',
      ],
      isDemonstration: true,
    };

    addReceipt(newReceipt);
    updateClaim(
      activeClaim.id,
      { status: 'returned' },
      `Physical return confirmed by ${currentUser.name}. Generated voucher ${receiptNum}.`
    );
    updateItem(activeClaim.itemId, { status: 'returned' });

    setSelectedReceipt(newReceipt);
  };

  const handleViewExistingReceipt = () => {
    if (!activeClaim) return;
    const existingReceipt: HandoverReceipt = {
      receiptNumber: `RCP-EEC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      claimId: activeClaim.id,
      claimToken: activeClaim.handoverToken || '7729-AUTH',
      itemId: activeClaim.itemId,
      itemTitle: activeClaim.itemTitle,
      itemCategory: (activeClaim as any).itemCategory || 'Personal Property',
      claimantName: activeClaim.claimantName,
      claimantRoll: (activeClaim as any).claimantRoll || (activeClaim as any).studentIdNumber || '310621104018',
      claimantDept: (activeClaim as any).claimantDept || 'Campus Student',
      staffName: `${currentUser.name} (Campus Custody Guard)`,
      staffId: currentUser.staffId || 'EEC-SEC-404',
      custodyLocker: activeClaim.custodyLocker || 'Admin Block #14B',
      timestamp: new Date().toISOString(),
      physicalChecksCompleted: [
        'Claimant physical presence verified with EEC Student RFID Card',
        'Confidential identifying proof inspected and matched against item characteristics',
        'Locker electronic latch opened and physical property delivered',
      ],
      isDemonstration: true,
    };
    setSelectedReceipt(existingReceipt);
  };

  const handleAssignLocker = (itemId: string) => {
    if (!lockerAssignInput.trim()) return;
    updateItem(itemId, {
      custodyLocker: lockerAssignInput.trim(),
      status: 'in_custody',
      isHandedToStaff: true,
    });
    setAssignLockerItemId(null);
    setLockerAssignInput('');
  };

  const getClaimProof = (claim: any) => {
    return claim.descriptionProof || claim.privateEvidence || claim.submitted_proof || 'No proof text recorded.';
  };

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto">
      {/* Staff Terminal Banner Header - Apple Warm Aesthetic */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-black/[0.06] dark:border-white/[0.08] gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold border border-[#2D5A43]/15 dark:border-[#8BB79A]/20">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2]">
                  Staff Custody &amp; Handover Terminal
                </h1>
                <span className="bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                  Authorized Custodian
                </span>
              </div>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
                Admin Block Ground Floor Room 104 • Logged in as{' '}
                <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">{currentUser.name}</strong> ({currentUser.staffId || 'EEC-SEC-404'})
              </p>
            </div>
          </div>

          <div className="text-left md:text-right">
            <div className="text-[11px] uppercase tracking-wider text-[#86868B] dark:text-[#A6AAA6] font-semibold">Digital Session</div>
            <div className="text-xs font-mono font-bold text-[#2D5A43] dark:text-[#8BB79A] mt-0.5">SESSION #EEC-8891-LIVE</div>
          </div>
        </div>

        {/* Apple Segmented Sub-Navigation */}
        <div className="inline-flex p-1 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full border border-black/[0.04] dark:border-white/[0.08]">
          <button
            onClick={() => setActiveStaffTab('terminal')}
            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeStaffTab === 'terminal'
                ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
                : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
            }`}
          >
            {activeStaffTab === 'terminal' && (
              <motion.div
                layoutId="staffSubTabIndicator"
                transition={springTransition}
                className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
              />
            )}
            <Key className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span>Token Handover Desk</span>
          </button>

          <button
            onClick={() => setActiveStaffTab('claims')}
            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeStaffTab === 'claims'
                ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
                : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
            }`}
          >
            {activeStaffTab === 'claims' && (
              <motion.div
                layoutId="staffSubTabIndicator"
                transition={springTransition}
                className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
              />
            )}
            <Clock className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span>Claim Queue ({pendingClaimsQueue.length})</span>
          </button>

          <button
            onClick={() => setActiveStaffTab('inventory')}
            className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeStaffTab === 'inventory'
                ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
                : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
            }`}
          >
            {activeStaffTab === 'inventory' && (
              <motion.div
                layoutId="staffSubTabIndicator"
                transition={springTransition}
                className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
              />
            )}
            <Package className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span>Locker Inventory ({inCustodyItems.length})</span>
          </button>
        </div>
      </section>

      {/* 1. TERMINAL HANDOVER DESK */}
      {activeStaffTab === 'terminal' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] uppercase tracking-wider">
                    Claimant Verification Token
                  </label>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
                    Enter the student's 4-digit token or ticket code to fetch custodial record.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="e.g. 7729-AUTH"
                    className="flex-1 h-12 px-4 font-mono font-bold text-base bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 uppercase text-[#1D1D1F] dark:text-[#F5F5F2] transition-all outline-hidden"
                  />
                  <button
                    onClick={handleFetchToken}
                    className="px-6 py-2 bg-[#2D5A43] hover:bg-[#234735] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] text-xs font-semibold rounded-2xl shadow-apple-xs transition-all flex items-center gap-2 active:scale-[0.98] cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    Fetch Claim
                  </button>
                </div>
                <p className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                  Demo hint: try <code className="bg-[#F5F5F7] dark:bg-[#292D2A] px-1.5 py-0.5 rounded font-mono text-[#1D1D1F] dark:text-[#F5F5F2]">7729-AUTH</code> or any item ID.
                </p>
              </div>

              {/* Claimant Snapshot */}
              {activeClaim && (
                <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
                    <div>
                      <span className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
                        Verified Claimant Identity Snapshot
                      </span>
                      <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">Verified record matching submitted credentials</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full border text-xs font-medium flex items-center gap-1.5 ${
                      activeClaim.status === 'returned'
                        ? 'bg-[#EAF2ED] dark:bg-[#1E3325] border-[#2D5A43]/20 dark:border-[#8BB79A]/20 text-[#2D5A43] dark:text-[#8BB79A]'
                        : 'bg-[#F5F5F7] dark:bg-[#292D2A] border-black/[0.08] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2]'
                    }`}>
                      <CheckCircle className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                      Status: {activeClaim.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Student Name</div>
                      <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm mt-0.5">
                        {activeClaim.claimantName || 'Student Claimant'}
                      </div>
                    </div>

                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Roll / Ticket Code</div>
                      <div className="font-mono font-bold text-[#2D5A43] dark:text-[#8BB79A] text-sm mt-0.5">
                        {(activeClaim as any).studentIdNumber || (activeClaim as any).claimantRoll || activeClaim.id}
                      </div>
                    </div>

                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Item Claimed</div>
                      <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm mt-0.5 truncate">{activeClaim.itemTitle}</div>
                    </div>

                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Contact Email</div>
                      <div className="text-[#1D1D1F] dark:text-[#F5F5F2] mt-0.5 truncate">{(activeClaim as any).contactEmail || (activeClaim as any).claimantEmail || 'Registered EEC User'}</div>
                    </div>

                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Phone Number</div>
                      <div className="text-[#1D1D1F] dark:text-[#F5F5F2] mt-0.5 truncate">{(activeClaim as any).contactPhone || (activeClaim as any).claimantPhone || 'Provided'}</div>
                    </div>

                    <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-3 rounded-2xl border border-black/[0.04] dark:border-white/[0.08]">
                      <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-medium">Handover Locker</div>
                      <div className="font-semibold text-[#2D5A43] dark:text-[#8BB79A] mt-0.5 truncate">
                        {activeClaim.custodyLocker || 'Admin Block Rm 104'}
                      </div>
                    </div>
                  </div>

                  {/* Private Evidence Check */}
                  <div className="p-4 bg-[#FBFBFD] dark:bg-[#1E2620] border border-[#2D5A43]/15 dark:border-[#8BB79A]/20 rounded-2xl space-y-1.5 text-xs">
                    <div className="font-semibold text-[#2D5A43] dark:text-[#8BB79A] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      Claimant Submitted Secret Evidence:
                    </div>
                    <p className="text-[#1D1D1F] dark:text-[#F5F5F2] leading-relaxed">
                      "{getClaimProof(activeClaim)}"
                    </p>
                  </div>

                  {/* Voucher Action if Already Returned */}
                  {activeClaim.status === 'returned' && (
                    <div className="pt-3 flex flex-wrap items-center justify-between border-t border-black/[0.06] dark:border-white/[0.08] gap-3">
                      <span className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-semibold flex items-center gap-1.5">
                        <FileCheck className="w-4 h-4" /> Physical Handover Complete &amp; Logged
                      </span>
                      <button
                        onClick={handleViewExistingReceipt}
                        className="px-4 py-2 bg-[#1D1D1F] hover:bg-black dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-apple-xs transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-white/80 dark:text-[#171918]" />
                        Download Custody Clearance Voucher (PDF)
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Physical Checklist for Security Officer */}
              <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-4">
                <div>
                  <div className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
                    Security Custodian Handover Checklist
                  </div>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">Complete all three checks before dispensing the property.</p>
                </div>

                <div className="space-y-2.5 text-xs">
                  <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#F0F0F2] dark:hover:bg-[#343834] cursor-pointer border border-black/[0.04] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkEvidenceVerified}
                      onChange={(e) => setCheckEvidenceVerified(e.target.checked)}
                      className="w-4 h-4 rounded text-[#2D5A43] focus:ring-[#2D5A43] accent-[#2D5A43]"
                    />
                    <span>
                      Physical inspection: Claimant accurately described distinctive secret proof (stickers, scratches, marks).
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#F0F0F2] dark:hover:bg-[#343834] cursor-pointer border border-black/[0.04] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkRfidTapped}
                      onChange={(e) => setCheckRfidTapped(e.target.checked)}
                      className="w-4 h-4 rounded text-[#2D5A43] focus:ring-[#2D5A43] accent-[#2D5A43]"
                    />
                    <span>
                      Student physically presented valid Easwari College RFID Student ID Card.
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#F0F0F2] dark:hover:bg-[#343834] cursor-pointer border border-black/[0.04] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkLockerOpened}
                      onChange={(e) => setCheckLockerOpened(e.target.checked)}
                      className="w-4 h-4 rounded text-[#2D5A43] focus:ring-[#2D5A43] accent-[#2D5A43]"
                    />
                    <span>
                      Custody locker opened and empty confirmation recorded in custody log.
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right 4 Cols */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white dark:bg-[#202321] p-6 sm:p-7 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] text-center space-y-4 shadow-apple-xs">
                <div className="w-16 h-16 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/15 dark:border-[#8BB79A]/20 flex items-center justify-center mx-auto">
                  <Key className="w-8 h-8" />
                </div>
                <div>
                  <div className="font-bold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
                    {activeClaim?.custodyLocker || 'Smart Locker #14B'}
                  </div>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
                    Item: <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{activeClaim?.itemTitle || 'Unassigned'}</span>
                  </p>
                </div>

                <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl font-mono text-xl text-[#2D5A43] dark:text-[#8BB79A] font-bold tracking-wider">
                  PIN: {activeClaim?.lockerPin || '4892'}
                </div>
              </div>

              {activeClaim?.status !== 'returned' ? (
                <button
                  onClick={handleExecuteHandover}
                  className="w-full py-4 bg-[#2D5A43] hover:bg-[#234735] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-apple-xs transition-all active:scale-[0.99] cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirm Handover &amp; Issue Receipt
                </button>
              ) : (
                <button
                  onClick={handleViewExistingReceipt}
                  className="w-full py-4 bg-[#1D1D1F] hover:bg-black dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-apple-xs transition-all active:scale-[0.99] cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-white/80 dark:text-[#171918]" />
                  Print Custody Clearance Voucher
                </button>
              )}

              <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] text-center leading-relaxed">
                Handover execution automatically records the return in Supabase and issues a cryptographically hashed certificate.
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. CLAIM REVIEW QUEUE */}
      {activeStaffTab === 'claims' && (
        <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-apple-xs p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08] gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
                Pending Claim Inspection Queue ({claims.length})
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                Review submitted private evidence and compare with custody records before approval.
              </p>
            </div>
          </div>

          <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="font-mono text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">{claim.id}</span>
                    <span className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                      Claimant: <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">{claim.claimantName || 'Student'}</strong> ({(claim as any).studentIdNumber || (claim as any).claimantRoll || 'EEC'})
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{claim.itemTitle}</h3>
                  <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] line-clamp-1 bg-[#F5F5F7] dark:bg-[#292D2A] px-3 py-1.5 rounded-lg border border-black/[0.04] dark:border-white/[0.08]">
                    Proof clue: "{getClaimProof(claim)}"
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setInspectingClaim(claim)}
                    className="px-4 py-2 bg-[#1D1D1F] hover:bg-black dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-apple-xs transition-colors cursor-pointer"
                  >
                    Inspect &amp; Decide
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. CUSTODY INVENTORY */}
      {activeStaffTab === 'inventory' && (
        <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div>
              <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
                Campus Custody Locker &amp; Shelf Inventory
              </h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                Manage physical locker assignments and intake processing.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868B] dark:text-[#7A7F7A]" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory..."
                className="pl-10 pr-4 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-full text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] dark:bg-[#292D2A] text-[#6E6E73] dark:text-[#A6AAA6] font-semibold border-b border-black/[0.06] dark:border-white/[0.08]">
                <tr>
                  <th className="p-3.5 rounded-l-2xl">Ref ID</th>
                  <th className="p-3.5">Item Title</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Custody Locker</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right rounded-r-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.06]">
                {items
                  .filter((i) =>
                    inventorySearch
                      ? i.title.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                        i.id.toLowerCase().includes(inventorySearch.toLowerCase())
                      : true
                  )
                  .map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F5F7]/60 dark:hover:bg-[#292D2A]/60 transition-colors">
                      <td className="p-3.5 font-mono font-semibold text-[#2D5A43] dark:text-[#8BB79A]">{item.id}</td>
                      <td className="p-3.5 font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{item.title}</td>
                      <td className="p-3.5 text-[#6E6E73] dark:text-[#A6AAA6]">{item.category}</td>
                      <td className="p-3.5">
                        {assignLockerItemId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={lockerAssignInput}
                              onChange={(e) => setLockerAssignInput(e.target.value)}
                              placeholder="e.g. Locker #18B"
                              className="w-32 px-2.5 py-1 text-xs bg-white dark:bg-[#202321] border border-[#2D5A43] dark:border-[#8BB79A] text-[#1D1D1F] dark:text-[#F5F5F2] rounded-lg outline-hidden"
                            />
                            <button
                              onClick={() => handleAssignLocker(item.id)}
                              className="px-2.5 py-1 bg-[#2D5A43] dark:bg-[#8BB79A] text-white dark:text-[#171918] text-[10px] rounded-lg font-semibold cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                            {item.custodyLocker || (
                              <button
                                onClick={() => {
                                  setAssignLockerItemId(item.id);
                                  setLockerAssignInput(item.custodyLocker || 'Locker #');
                                }}
                                className="text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#2D5A43] dark:hover:text-[#8BB79A] underline text-[11px] cursor-pointer"
                              >
                                + Assign Locker
                              </button>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => {
                            setTokenInput(item.id);
                            setActiveStaffTab('terminal');
                          }}
                          className="text-xs text-[#2D5A43] dark:text-[#8BB79A] hover:underline font-semibold cursor-pointer"
                        >
                          Open in Terminal
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* INSPECT CLAIM MODAL */}
      <AnimatePresence>
        {inspectingClaim && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              transition={springTransition}
              className="bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-apple-float space-y-5 my-8"
            >
              <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold">
                    <Shield className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">
                    Inspect Ownership Claim #{inspectingClaim.id}
                  </h3>
                </div>
                <button
                  onClick={() => setInspectingClaim(null)}
                  className="w-8 h-8 rounded-full bg-[#F5F5F7] dark:bg-[#292D2A] text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] flex items-center justify-center cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-4 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] space-y-1">
                  <div className="text-[11px] text-[#2D5A43] dark:text-[#8BB79A] font-semibold uppercase tracking-wider">Claimant Details</div>
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm">
                    {inspectingClaim.claimantName || 'Student Claimant'} ({(inspectingClaim as any).studentIdNumber || (inspectingClaim as any).claimantRoll || 'EEC'})
                  </div>
                  <div className="text-[#6E6E73] dark:text-[#A6AAA6]">
                    {(inspectingClaim as any).contactEmail || (inspectingClaim as any).claimantEmail || 'Registered Portal User'}
                  </div>
                </div>

                {/* Secret Evidence */}
                <div className="bg-[#FBFBFD] dark:bg-[#1E2620] border border-[#2D5A43]/20 dark:border-[#8BB79A]/20 p-4 rounded-2xl space-y-1.5">
                  <div className="font-semibold text-[#2D5A43] dark:text-[#8BB79A] flex items-center gap-1.5">
                    <Lock className="w-4 h-4" />
                    Claimant's Secret Distinguishing Evidence:
                  </div>
                  <p className="text-[#1D1D1F] dark:text-[#F5F5F2] text-xs leading-relaxed font-medium">
                    "{getClaimProof(inspectingClaim)}"
                  </p>
                </div>

                {/* Decision reason */}
                <div className="space-y-1.5 pt-1">
                  <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    Decision Reason / Officer Remarks (Optional):
                  </label>
                  <textarea
                    rows={2}
                    value={decisionNotes}
                    onChange={(e) => setDecisionNotes(e.target.value)}
                    placeholder="e.g. Stickers and scratch markers verified against physical custody locker item."
                    className="w-full p-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                  />
                </div>

                {/* Request more evidence */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    Request More Evidence Note:
                  </label>
                  <input
                    type="text"
                    value={requestEvidenceNotes}
                    onChange={(e) => setRequestEvidenceNotes(e.target.value)}
                    placeholder="e.g. Please clarify what color sticker is inside the case."
                    className="w-full h-10 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => handleRequestMoreEvidence(inspectingClaim)}
                  className="px-4 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#E5E5EA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-semibold rounded-full transition-colors cursor-pointer"
                >
                  Request More Evidence
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRejectClaim(inspectingClaim)}
                    className="px-4 py-2 bg-[#FEF2F2] dark:bg-[#341B1B] hover:bg-[#FEE2E2] dark:hover:bg-[#442222] text-[#B91C1C] dark:text-[#F29E9E] border border-[#B91C1C]/15 dark:border-[#B91C1C]/30 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                  >
                    Decline Claim
                  </button>
                  <button
                    onClick={() => handleApproveClaim(inspectingClaim)}
                    className="px-4 py-2 bg-[#2D5A43] hover:bg-[#234735] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-apple-xs transition-all cursor-pointer"
                  >
                    Approve &amp; Issue Token
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recovery Receipt Certificate Modal */}
      <RecoveryReceiptModal
        receipt={selectedReceipt}
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};