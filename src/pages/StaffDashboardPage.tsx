import React, { useState } from 'react';
import {
  Shield,
  Search,
  CheckCircle,
  Clock,
  Package,
  Lock,
  Key,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { Claim, HandoverReceipt } from '../types';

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

  // Find claim by default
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
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#29324C] gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6] text-white flex items-center justify-center font-bold shadow-lg shadow-violet-950/50">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[#F5F7FF]">
                  Staff Custody &amp; Handover Terminal
                </h1>
                <span className="bg-[#22D3EE]/15 border border-[#22D3EE]/30 text-[#22D3EE] px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                  Officer Node
                </span>
              </div>
              <p className="text-xs text-[#A7B2CE] mt-0.5">
                Admin Block Ground Floor Room 104 • Terminal Authorized:{' '}
                <strong className="text-[#F5F7FF]">{currentUser.name}</strong> ({currentUser.staffId || 'EEC-SEC-404'})
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-[#A7B2CE] font-medium">Digital Handover Session</div>
            <div className="text-xs font-mono font-bold text-[#22D3EE]">SESSION #EEC-8891-LIVE</div>
          </div>
        </div>

        {/* Quick Staff Sub-Navigation */}
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs font-bold">
          <button
            onClick={() => setActiveStaffTab('terminal')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'terminal'
                ? 'bg-[#8B5CF6] text-white shadow-md shadow-violet-950/40'
                : 'bg-[#1B2540] hover:bg-[#222D4D] text-[#A7B2CE] hover:text-[#F5F7FF] border border-[#29324C]'
            }`}
          >
            <Key className="w-4 h-4" />
            Token Handover Desk
          </button>

          <button
            onClick={() => setActiveStaffTab('claims')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'claims'
                ? 'bg-[#8B5CF6] text-white shadow-md shadow-violet-950/40'
                : 'bg-[#1B2540] hover:bg-[#222D4D] text-[#A7B2CE] hover:text-[#F5F7FF] border border-[#29324C]'
            }`}
          >
            <Clock className="w-4 h-4" />
            Claim Review Queue ({pendingClaimsQueue.length})
          </button>

          <button
            onClick={() => setActiveStaffTab('inventory')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeStaffTab === 'inventory'
                ? 'bg-[#8B5CF6] text-white shadow-md shadow-violet-950/40'
                : 'bg-[#1B2540] hover:bg-[#222D4D] text-[#A7B2CE] hover:text-[#F5F7FF] border border-[#29324C]'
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
              <div className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-3">
                <label className="block text-xs font-bold text-[#F5F7FF]">
                  Enter Student Claimant Verification Token
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                    placeholder="e.g. 7729-AUTH"
                    className="flex-1 h-12 px-4 font-mono font-bold text-base bg-[#1B2540] border border-[#29324C] rounded-xl focus:ring-2 focus:ring-[#8B5CF6] uppercase text-[#22D3EE] transition-all"
                  />
                  <button
                    onClick={handleFetchToken}
                    className="px-6 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold rounded-xl shadow-md shadow-violet-950/40 transition-all flex items-center gap-2 active:scale-[0.98]"
                  >
                    <Search className="w-4 h-4" />
                    Fetch Claim Record
                  </button>
                </div>
                <p className="text-[11px] text-[#A7B2CE]">
                  Demonstration tokens: <strong className="text-[#22D3EE]">7729-AUTH</strong> (Aditya R. / Casio fx-991CW)
                </p>
              </div>

              {/* Claimant Snapshot */}
              {activeClaim && (
                <div className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
                    <span className="font-bold text-sm text-[#F5F7FF]">
                      Verified Claimant Identity Snapshot
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/30 text-[#6EE7B7] text-xs font-bold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-[#34D399]" />
                      Biometric Campus ID Confirmed
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">Student Name:</div>
                      <div className="font-bold text-[#F5F7FF] text-sm">
                        {activeClaim.claimantName}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">Roll / Reg Number:</div>
                      <div className="font-mono font-bold text-[#22D3EE]">
                        {activeClaim.claimantRoll}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">Department &amp; Year:</div>
                      <div className="font-bold text-[#F5F7FF]">{activeClaim.claimantDept}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">College Email:</div>
                      <div className="text-[#A7B2CE]">{activeClaim.claimantEmail}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">Phone Number:</div>
                      <div className="text-[#A7B2CE]">{activeClaim.claimantPhone}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-[#A7B2CE] font-medium">Handover Locker:</div>
                      <div className="font-bold text-[#8B5CF6]">
                        {activeClaim.custodyLocker || 'Locker #14B'}
                      </div>
                    </div>
                  </div>

                  {/* Private Evidence Check */}
                  <div className="p-3.5 bg-[#22D3EE]/10 border border-[#22D3EE]/30 rounded-xl space-y-1 text-xs">
                    <div className="font-bold text-[#22D3EE] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#22D3EE]" />
                      Claimant Submitted Secret Evidence:
                    </div>
                    <p className="text-[#CFFAFE] font-medium">
                      "{activeClaim.privateEvidence}"
                    </p>
                  </div>
                </div>
              )}

              {/* Physical Checklist for Security Officer */}
              <div className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-3">
                <div className="font-bold text-sm text-[#F5F7FF]">
                  Security Custodian Handover Checklist
                </div>

                <div className="space-y-2 text-xs">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-[#1B2540] hover:bg-[#222D4D] cursor-pointer border border-[#29324C] text-[#A7B2CE] hover:text-[#F5F7FF] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkEvidenceVerified}
                      onChange={(e) => setCheckEvidenceVerified(e.target.checked)}
                      className="w-4 h-4 rounded text-[#8B5CF6] focus:ring-[#8B5CF6] bg-[#0B1020] border-[#29324C]"
                    />
                    <span>
                      Physical inspection: Claimant accurately described distinctive secret proof (stickers, scratches, marks).
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-[#1B2540] hover:bg-[#222D4D] cursor-pointer border border-[#29324C] text-[#A7B2CE] hover:text-[#F5F7FF] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkRfidTapped}
                      onChange={(e) => setCheckRfidTapped(e.target.checked)}
                      className="w-4 h-4 rounded text-[#8B5CF6] focus:ring-[#8B5CF6] bg-[#0B1020] border-[#29324C]"
                    />
                    <span>
                      Student physically presented valid Easwari College RFID Student ID Card.
                    </span>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-[#1B2540] hover:bg-[#222D4D] cursor-pointer border border-[#29324C] text-[#A7B2CE] hover:text-[#F5F7FF] transition-colors">
                    <input
                      type="checkbox"
                      checked={checkLockerOpened}
                      onChange={(e) => setCheckLockerOpened(e.target.checked)}
                      className="w-4 h-4 rounded text-[#8B5CF6] focus:ring-[#8B5CF6] bg-[#0B1020] border-[#29324C]"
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
              <div className="bg-[#151D32] p-6 rounded-3xl border border-[#29324C] text-center space-y-3 shadow-2xl">
                <div className="w-16 h-16 rounded-2xl bg-[#8B5CF6] text-white flex items-center justify-center mx-auto shadow-lg shadow-violet-950/40">
                  <Key className="w-8 h-8" />
                </div>
                <div className="font-bold text-base text-[#F5F7FF]">
                  {activeClaim?.custodyLocker || 'Smart Locker #14B'}
                </div>
                <p className="text-xs text-[#A7B2CE]">
                  Item Ready: {activeClaim?.itemTitle || 'Casio Calculator'}
                </p>

                <div className="p-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl font-mono text-xl text-[#22D3EE] font-bold">
                  UNLOCK PIN: {activeClaim?.lockerPin || '4892'}
                </div>
              </div>

              <button
                onClick={handleExecuteHandover}
                className="w-full py-4 bg-[#34D399] hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all active:scale-[0.99]"
              >
                <CheckCircle className="w-5 h-5" />
                Confirm Physical Return &amp; Issue Receipt
              </button>

              <div className="p-3.5 bg-[#151D32] border border-[#29324C] rounded-2xl text-[11px] text-[#A7B2CE] text-center">
                Simulated Handover: updates local demonstration status to RETURNED and issues an official-looking printable receipt.
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. CLAIM REVIEW QUEUE */}
      {activeStaffTab === 'claims' && (
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl overflow-hidden shadow-2xl space-y-4 p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
            <div>
              <h2 className="text-base font-bold text-[#F5F7FF]">
                Pending Claim Inspection Queue ({claims.length})
              </h2>
              <p className="text-xs text-[#A7B2CE]">
                Review submitted private evidence and compare with custody records before approval.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#29324C]">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={claim.status} size="sm" />
                    <span className="font-mono text-xs font-bold text-[#8B5CF6]">{claim.id}</span>
                    <span className="text-xs text-[#A7B2CE]">
                      Claimant: {claim.claimantName} ({claim.claimantRoll})
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#F5F7FF]">{claim.itemTitle}</h3>
                  <p className="text-xs text-[#A7B2CE] line-clamp-1">
                    Proof clue: "{claim.privateEvidence}"
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setInspectingClaim(claim)}
                    className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl shadow-md shadow-violet-950/40 transition-colors"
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
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#29324C]">
            <div>
              <h2 className="text-base font-bold text-[#F5F7FF]">
                Campus Custody Locker &amp; Shelf Inventory
              </h2>
              <p className="text-xs text-[#A7B2CE]">
                Manage physical locker assignments and intake processing.
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#627299]" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory..."
                className="pl-9 pr-3 py-1.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1B2540] text-[#A7B2CE] font-bold border-b border-[#29324C]">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Item Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Custody Locker</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#29324C]">
                {items
                  .filter((i) =>
                    inventorySearch
                      ? i.title.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                        i.id.toLowerCase().includes(inventorySearch.toLowerCase())
                      : true
                  )
                  .map((item) => (
                    <tr key={item.id} className="hover:bg-[#1B2540]/60 transition-colors">
                      <td className="p-3 font-mono font-bold text-[#8B5CF6]">{item.id}</td>
                      <td className="p-3 font-semibold text-[#F5F7FF]">{item.title}</td>
                      <td className="p-3 text-[#A7B2CE]">{item.category}</td>
                      <td className="p-3">
                        {assignLockerItemId === item.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={lockerAssignInput}
                              onChange={(e) => setLockerAssignInput(e.target.value)}
                              placeholder="e.g. Locker #18B"
                              className="w-28 px-2 py-1 text-xs bg-[#0B1020] border border-[#8B5CF6] text-[#F5F7FF] rounded"
                            />
                            <button
                              onClick={() => handleAssignLocker(item.id)}
                              className="px-2 py-1 bg-[#8B5CF6] text-white text-[10px] rounded"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <span className="font-semibold text-[#22D3EE]">
                            {item.custodyLocker || (
                              <button
                                onClick={() => {
                                  setAssignLockerItemId(item.id);
                                  setLockerAssignInput(item.custodyLocker || 'Locker #');
                                }}
                                className="text-[#A7B2CE] hover:text-[#22D3EE] underline text-[11px]"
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
                          className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] font-semibold hover:underline"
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
        <div className="fixed inset-0 z-50 bg-[#0B1020]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#8B5CF6]" />
                <h3 className="font-bold text-base text-[#F5F7FF]">
                  Inspect Ownership Claim #{inspectingClaim.id}
                </h3>
              </div>
              <button
                onClick={() => setInspectingClaim(null)}
                className="p-1 text-[#A7B2CE] hover:text-[#F5F7FF] rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-[#1B2540] p-3.5 rounded-xl border border-[#29324C] space-y-1">
                <div className="text-[11px] text-[#22D3EE] font-semibold">Claimant Details:</div>
                <div className="font-bold text-[#F5F7FF] text-sm">
                  {inspectingClaim.claimantName} ({inspectingClaim.claimantRoll})
                </div>
                <div className="text-[#A7B2CE]">
                  {inspectingClaim.claimantDept} • {inspectingClaim.claimantEmail}
                </div>
              </div>

              {/* Secret Evidence submitted by claimant */}
              <div className="bg-[#22D3EE]/10 border border-[#22D3EE]/30 p-4 rounded-xl space-y-1">
                <div className="font-bold text-[#22D3EE] flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#22D3EE]" />
                  Claimant's Secret Distinguishing Evidence:
                </div>
                <p className="text-[#CFFAFE] text-xs leading-relaxed font-medium">
                  "{inspectingClaim.privateEvidence}"
                </p>
                {inspectingClaim.supportingInfo && (
                  <p className="text-[#A5F3FC] text-[11px] pt-1">
                    Supporting Reference: {inspectingClaim.supportingInfo}
                  </p>
                )}
              </div>

              {/* Decision reason input */}
              <div className="space-y-1 pt-2">
                <label className="block font-semibold text-[#F5F7FF]">
                  Decision Reason / Officer Remarks (Optional):
                </label>
                <textarea
                  rows={2}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Stickers and scratch markers verified against physical custody locker item."
                  className="w-full p-2.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6]"
                />
              </div>

              {/* Request more evidence field */}
              <div className="space-y-1 pt-1">
                <label className="block font-semibold text-[#F5F7FF]">
                  Request More Evidence Note:
                </label>
                <input
                  type="text"
                  value={requestEvidenceNotes}
                  onChange={(e) => setRequestEvidenceNotes(e.target.value)}
                  placeholder="e.g. Please clarify what color sticker is inside the case."
                  className="w-full h-9 px-3 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6]"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-[#29324C] flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={() => handleRequestMoreEvidence(inspectingClaim)}
                className="px-3.5 py-2 bg-[#FB923C]/15 hover:bg-[#FB923C]/25 text-[#FDBA74] border border-[#FB923C]/30 text-xs font-bold rounded-xl transition-colors"
              >
                Request More Evidence
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRejectClaim(inspectingClaim)}
                  className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold rounded-xl transition-colors"
                >
                  Decline Claim
                </button>
                <button
                  onClick={() => handleApproveClaim(inspectingClaim)}
                  className="px-4 py-2 bg-[#34D399] hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl shadow-md transition-all"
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
