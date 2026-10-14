import React, { useState } from 'react';
import {
  Shield,
  Search,
  CheckCircle,
  Clock,
  Package,
  Layers,
  Lock,
  FileCheck,
  AlertCircle,
  Key,
  Printer,
  ChevronRight,
  Filter,
  CheckSquare,
  Square,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { Claim, ItemReport, HandoverReceipt } from '../types';

export const StaffDashboardPage: React.FC = () => {
  const { currentUser, items, updateItem, claims, updateClaim, receipts, addReceipt } = useApp();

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

  // Find claim by default
  const defaultClaim = claims.find((c) => c.handoverToken === '7729-AUTH') || claims[0];
  const activeClaim = tokenSearchFound || defaultClaim;

  if (!currentUser) return null;

  const pendingClaimsQueue = claims.filter(
    (c) => c.status === 'submitted' || c.status === 'under_review' || c.status === 'evidence_requested'
  );
  const approvedClaimsQueue = claims.filter((c) => c.status === 'approved');
  const inCustodyItems = items.filter((i) => i.status === 'in_custody' || i.status === 'ready_for_pickup');
  const awaitingIntakeItems = items.filter((i) => i.status === 'awaiting_intake' && i.type === 'found');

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

  const handleApproveClaim = (claim: Claim) => {
    const token = `${Math.floor(1000 + Math.random() * 9000)}-AUTH`;
    const pin = `${Math.floor(1000 + Math.random() * 9000)}`;
    const locker = 'Locker #14B (Admin Block Rm 104)';

    updateClaim(
      claim.id,
      {
        status: 'approved',
        handoverToken: token,
        lockerPin: pin,
        custodyLocker: locker,
        decisionReason: decisionNotes || 'Evidence and markings confirmed by custody officer.',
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
        decisionReason: decisionNotes || 'Insufficient or conflicting identifying evidence provided.',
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
    alert(`Request sent to claimant ${claim.claimantName}.`);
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
      itemCategory: activeClaim.itemCategory,
      claimantName: activeClaim.claimantName,
      claimantRoll: activeClaim.claimantRoll,
      claimantDept: activeClaim.claimantDept,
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

  return (
    <div className="space-y-6 pb-16">
      {/* Staff Terminal Banner Header */}
      <section className="bg-surface-container-lowest border-2 border-primary-container/30 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-outline-variant gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary flex items-center justify-center font-bold shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-on-surface">
                  Staff Custody &amp; Handover Terminal
                </h1>
                <span className="bg-secondary-fixed text-primary px-2 py-0.5 rounded text-[11px] font-bold">
                  Officer Node
                </span>
              </div>
              <p className="text-xs text-on-surface-variant">
                Admin Block Ground Floor Room 104 • Terminal Authorized:{' '}
                <strong>{currentUser.name}</strong> ({currentUser.staffId || 'EEC-SEC-404'})
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-outline font-medium">Digital Handover Session</div>
            <div className="text-xs font-mono font-bold text-primary">SESSION #EEC-8891-LIVE</div>
          </div>
        </div>

        {/* Quick Staff Sub-Navigation */}
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs font-bold">
          <button
            onClick={() => setActiveStaffTab('terminal')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'terminal'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <Key className="w-4 h-4" />
            Token Handover Desk
          </button>

          <button
            onClick={() => setActiveStaffTab('claims')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'claims'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <Clock className="w-4 h-4" />
            Claim Review Queue ({pendingClaimsQueue.length})
          </button>

          <button
            onClick={() => setActiveStaffTab('inventory')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'inventory'
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
            }`}
          >
            <Package className="w-4 h-4" />
            Custody Locker Inventory ({inCustodyItems.length})
          </button>
        </div>
      </section>

      {/* 1. TERMINAL HANDOVER DESK */}
      {activeStaffTab === 'terminal' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Token & Claimant Verification */}
            <div className="lg:col-span-8 space-y-6">
              {/* Token Input */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-3">
                <label className="block text-xs font-bold text-on-surface">
                  Enter Student Claimant Verification Token
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="e.g. 7729-AUTH"
                    className="flex-1 h-12 px-4 font-mono font-bold text-base bg-surface-container-low border border-primary-container/50 rounded-xl focus:ring-2 focus:ring-primary uppercase text-primary"
                  />
                  <button
                    onClick={handleFetchToken}
                    className="px-6 py-2 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    Fetch Claim Record
                  </button>
                </div>
                <p className="text-[11px] text-outline">
                  Demonstration tokens: <strong>7729-AUTH</strong> (Aditya R. / Casio fx-991CW)
                </p>
              </div>

              {/* Claimant Snapshot */}
              {activeClaim && (
                <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
                    <span className="font-bold text-sm text-on-surface">
                      Verified Claimant Identity Snapshot
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Biometric Campus ID Confirmed
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-[11px] text-outline font-medium">Student Name:</div>
                      <div className="font-bold text-on-surface text-sm">
                        {activeClaim.claimantName}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-outline font-medium">Roll / Reg Number:</div>
                      <div className="font-mono font-bold text-on-surface">
                        {activeClaim.claimantRoll}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-outline font-medium">Department &amp; Year:</div>
                      <div className="font-bold text-on-surface">{activeClaim.claimantDept}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-outline font-medium">College Email:</div>
                      <div className="text-on-surface">{activeClaim.claimantEmail}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-outline font-medium">Phone Number:</div>
                      <div className="text-on-surface">{activeClaim.claimantPhone}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-outline font-medium">Handover Locker:</div>
                      <div className="font-bold text-primary">
                        {activeClaim.custodyLocker || 'Locker #14B'}
                      </div>
                    </div>
                  </div>

                  {/* Private Evidence Check */}
                  <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-1 text-xs">
                    <div className="font-bold text-blue-900 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-blue-700" />
                      Claimant Submitted Secret Evidence:
                    </div>
                    <p className="text-blue-950 font-medium">
                      "{activeClaim.privateEvidence}"
                    </p>
                  </div>
                </div>
              )}

              {/* Physical Checklist for Security Officer */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-3">
                <div className="font-bold text-sm text-on-surface">
                  Security Custodian Handover Checklist
                </div>

                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low cursor-pointer border border-outline-variant/40">
                    <input
                      type="checkbox"
                      checked={checkEvidenceVerified}
                      onChange={(e) => setCheckEvidenceVerified(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                    <span>
                      Physical inspection: Claimant accurately described distinctive secret proof (stickers, scratches, marks).
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low cursor-pointer border border-outline-variant/40">
                    <input
                      type="checkbox"
                      checked={checkRfidTapped}
                      onChange={(e) => setCheckRfidTapped(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                    <span>
                      Student physically presented valid Easwari College RFID Student ID Card.
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-container-low cursor-pointer border border-outline-variant/40">
                    <input
                      type="checkbox"
                      checked={checkLockerOpened}
                      onChange={(e) => setCheckLockerOpened(e.target.checked)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary"
                    />
                    <span>
                      Custody locker opened and empty confirmation recorded in custody log.
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Locker Status & Confirm Action */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center mx-auto shadow-sm">
                  <Key className="w-8 h-8" />
                </div>
                <div className="font-bold text-base text-on-surface">
                  {activeClaim?.custodyLocker || 'Smart Locker #14B'}
                </div>
                <p className="text-xs text-on-surface-variant">
                  Item Ready: {activeClaim?.itemTitle || 'Casio Calculator'}
                </p>

                <div className="p-3 bg-surface-container-lowest rounded-xl font-mono text-xl text-primary font-bold">
                  UNLOCK PIN: {activeClaim?.lockerPin || '4892'}
                </div>
              </div>

              <button
                onClick={handleExecuteHandover}
                className="w-full py-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-2xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
              >
                <CheckCircle className="w-5 h-5" />
                Confirm Physical Return &amp; Issue Receipt
              </button>

              <div className="p-3 bg-surface-container-low rounded-xl text-[11px] text-outline text-center">
                Simulated Handover: updates local demonstration status to RETURNED and issues an official-looking printable receipt.
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. CLAIM REVIEW QUEUE */}
      {activeStaffTab === 'claims' && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-sm space-y-4 p-6">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
            <div>
              <h2 className="text-base font-bold text-on-surface">
                Pending Claim Inspection Queue ({claims.length})
              </h2>
              <p className="text-xs text-on-surface-variant">
                Review submitted private evidence and compare with custody records before approval.
              </p>
            </div>
          </div>

          <div className="divide-y divide-outline-variant/60">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="font-mono text-xs font-bold text-primary">{claim.id}</span>
                    <span className="text-xs text-outline">
                      Claimant: {claim.claimantName} ({claim.claimantRoll})
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-on-surface">{claim.itemTitle}</h3>
                  <p className="text-xs text-on-surface-variant line-clamp-1">
                    Proof clue: "{claim.privateEvidence}"
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setInspectingClaim(claim)}
                    className="px-4 py-2 bg-primary-container text-on-primary text-xs font-semibold rounded-xl hover:bg-primary transition-colors"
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
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-outline-variant/60">
            <div>
              <h2 className="text-base font-bold text-on-surface">
                Campus Custody Locker &amp; Shelf Inventory
              </h2>
              <p className="text-xs text-on-surface-variant">
                Manage physical locker assignments and intake processing.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory..."
                className="pl-9 pr-3 py-1.5 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant font-bold border-b border-outline-variant">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Item Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Custody Locker</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {items
                  .filter((i) =>
                    inventorySearch
                      ? i.title.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                        i.id.toLowerCase().includes(inventorySearch.toLowerCase())
                      : true
                  )
                  .map((item) => (
                    <tr key={item.id} className="hover:bg-surface-container-low/50">
                      <td className="p-3 font-mono font-bold text-primary">{item.id}</td>
                      <td className="p-3 font-semibold text-on-surface">{item.title}</td>
                      <td className="p-3 text-on-surface-variant">{item.category}</td>
                      <td className="p-3">
                        {assignLockerItemId === item.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={lockerAssignInput}
                              onChange={(e) => setLockerAssignInput(e.target.value)}
                              placeholder="e.g. Locker #18B"
                              className="w-28 px-2 py-1 text-xs border border-primary rounded"
                            />
                            <button
                              onClick={() => handleAssignLocker(item.id)}
                              className="px-2 py-1 bg-primary text-white text-[10px] rounded"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <span className="font-semibold text-primary">
                            {item.custodyLocker || (
                              <button
                                onClick={() => {
                                  setAssignLockerItemId(item.id);
                                  setLockerAssignInput(item.custodyLocker || 'Locker #');
                                }}
                                className="text-outline hover:text-primary underline text-[11px]"
                              >
                                + Assign Locker
                              </button>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setTokenInput(item.id);
                            setActiveStaffTab('terminal');
                          }}
                          className="text-xs text-primary font-semibold hover:underline"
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
      {inspectingClaim && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-base text-on-surface">
                  Inspect Ownership Claim #{inspectingClaim.id}
                </h3>
              </div>
              <button
                onClick={() => setInspectingClaim(null)}
                className="p-1 text-outline hover:text-on-surface rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-surface-container-low p-3.5 rounded-xl space-y-1">
                <div className="text-[11px] text-outline font-semibold">Claimant Details:</div>
                <div className="font-bold text-on-surface text-sm">
                  {inspectingClaim.claimantName} ({inspectingClaim.claimantRoll})
                </div>
                <div className="text-on-surface-variant">
                  {inspectingClaim.claimantDept} • {inspectingClaim.claimantEmail}
                </div>
              </div>

              {/* Secret Evidence submitted by claimant */}
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl space-y-1">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-blue-700" />
                  Claimant's Secret Distinguishing Evidence:
                </div>
                <p className="text-blue-950 text-xs leading-relaxed font-medium">
                  "{inspectingClaim.privateEvidence}"
                </p>
                {inspectingClaim.supportingInfo && (
                  <p className="text-blue-900 text-[11px] pt-1">
                    Supporting Reference: {inspectingClaim.supportingInfo}
                  </p>
                )}
              </div>

              {/* Decision reason input */}
              <div className="space-y-1 pt-2">
                <label className="block font-semibold text-on-surface">
                  Decision Reason / Officer Remarks (Optional):
                </label>
                <textarea
                  rows={2}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Stickers and scratch markers verified against physical custody locker item."
                  className="w-full p-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
                />
              </div>

              {/* Request more evidence field */}
              <div className="space-y-1 pt-1">
                <label className="block font-semibold text-on-surface">
                  Request More Evidence Note:
                </label>
                <input
                  type="text"
                  value={requestEvidenceNotes}
                  onChange={(e) => setRequestEvidenceNotes(e.target.value)}
                  placeholder="e.g. Please clarify what color sticker is inside the case."
                  className="w-full h-9 px-3 bg-surface-container-low border border-outline-variant rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => handleRequestMoreEvidence(inspectingClaim)}
                className="px-3.5 py-2 bg-orange-100 hover:bg-orange-200 text-orange-900 text-xs font-bold rounded-xl transition-colors"
              >
                Request More Evidence
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRejectClaim(inspectingClaim)}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold rounded-xl transition-colors"
                >
                  Decline Claim
                </button>
                <button
                  onClick={() => handleApproveClaim(inspectingClaim)}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  Approve Claim &amp; Issue Token
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recovery Receipt Certificate Modal */}
      <RecoveryReceiptModal
        receipt={selectedReceipt}
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
