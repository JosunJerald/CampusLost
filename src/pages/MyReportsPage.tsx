import React, { useState } from 'react';
import { Link, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Trash2,
  CheckCircle2,
  Receipt,
  PlusCircle,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { ItemReport, HandoverReceipt } from '../types';

export const MyReportsPage: React.FC = () => {
  const { currentUser, items, claims, deleteItem, receipts, updateClaim } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Robust route-based tab resolution:
  // Direct access to /claims opens claims directly; /my-reports opens reports (or honors ?tab=claims)
  const isClaimsRoute = location.pathname.startsWith('/claims');
  const activeTab: 'reports' | 'claims' = isClaimsRoute
    ? 'claims'
    : (searchParams.get('tab') === 'claims' ? 'claims' : 'reports');

  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemReport | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<HandoverReceipt | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [evidenceResponseClaimId, setEvidenceResponseClaimId] = useState<string | null>(null);
  const [additionalEvidenceText, setAdditionalEvidenceText] = useState('');
  const [evidenceError, setEvidenceError] = useState<string | null>(null);
  const [evidenceSuccess, setEvidenceSuccess] = useState<string | null>(null);

  if (!currentUser) return null;

  // User items & claims
  const userItems = items.filter((i) => i.reporterId === currentUser.id);
  const userClaims = claims.filter((c) => c.claimantId === currentUser.id);

  const lostReports = userItems.filter((i) => i.type === 'lost');
  const foundReports = userItems.filter((i) => i.type === 'found');

  const handleDeleteReport = (id: string) => {
    deleteItem(id);
    setConfirmDeleteId(null);
  };

  const handleTabChange = (tab: 'reports' | 'claims') => {
    if (tab === 'claims') {
      navigate('/claims');
    } else {
      navigate('/my-reports');
    }
  };

  const handleEvidenceSubmit = (claimId: string) => {
    const trimmed = additionalEvidenceText.trim();
    if (!trimmed) {
      setEvidenceError('Please enter additional identifying details before submitting.');
      return;
    }
    setEvidenceError(null);

    const targetClaim = claims.find((c) => c.id === claimId);
    const updatedPrivateEvidence = targetClaim?.privateEvidence
      ? `${targetClaim.privateEvidence}\n[Additional Evidence]: ${trimmed}`
      : trimmed;

    updateClaim(
      claimId,
      {
        status: 'under_review',
        privateEvidence: updatedPrivateEvidence,
      },
      `Claimant logged additional identifying evidence: "${trimmed}". (Demonstration evidence saved in browser storage)`
    );

    setEvidenceSuccess(
      `Additional verification proof recorded for Claim #${claimId}. Status updated to Under Review (saved in demo storage).`
    );
    setEvidenceResponseClaimId(null);
    setAdditionalEvidenceText('');
    setTimeout(() => setEvidenceSuccess(null), 5000);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F7FF]">
            My Campus Reports &amp; Claims
          </h1>
          <p className="text-xs text-[#A7B2CE]">
            Track, update, and manage your property reports and active ownership claims.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-md shadow-violet-950/40 self-start sm:self-auto transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Report Another Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#29324C] flex gap-4 text-xs font-bold">
        <button
          onClick={() => handleTabChange('reports')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'reports'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Reports ({userItems.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('claims')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'claims'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>My Claims ({userClaims.length})</span>
        </button>
      </div>

      {/* TAB CONTENT: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Lost Reports Section */}
          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#1B2540] border-b border-[#29324C] flex items-center justify-between">
              <span className="font-bold text-sm text-[#F5F7FF]">
                Lost Items Reported by Me ({lostReports.length})
              </span>
              <span className="text-[11px] text-[#A7B2CE]">
                Automated similarity engine cross-references candidate found items
              </span>
            </div>

            <div className="divide-y divide-[#29324C]">
              {lostReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#A7B2CE]">
                  You have not reported any lost items.
                </div>
              ) : (
                lostReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status} size="sm" />
                        <span className="text-xs font-mono font-bold text-[#8B5CF6]">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-[#A7B2CE]">
                          Lost: {item.date} ({item.timeWindow})
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-[#F5F7FF]">{item.title}</h2>
                      <div className="text-xs text-[#A7B2CE] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <p className="text-xs text-[#A7B2CE] line-clamp-1">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-[#29324C] hover:bg-[#1B2540] text-[#F5F7FF] text-xs font-semibold rounded-xl transition-colors"
                      >
                        Details
                      </button>

                      <Link
                        to="/smart-match"
                        className="px-3 py-1.5 bg-[#1B2540] hover:bg-[#222D4D] text-[#22D3EE] border border-[#29324C] text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" /> Matches
                      </Link>

                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-[#627299] hover:text-[#F87171] rounded-lg hover:bg-rose-500/10 transition-colors"
                        title="Cancel Report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Found Reports Section */}
          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#1B2540] border-b border-[#29324C] flex items-center justify-between">
              <span className="font-bold text-sm text-[#F5F7FF]">
                Found Items Reported by Me ({foundReports.length})
              </span>
              <span className="text-[11px] text-[#A7B2CE]">
                Property awaiting pickup or deposited at Campus Custody
              </span>
            </div>

            <div className="divide-y divide-[#29324C]">
              {foundReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#A7B2CE]">
                  You have not logged any found items.
                </div>
              ) : (
                foundReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status} size="sm" />
                        <span className="text-xs font-mono font-bold text-[#8B5CF6]">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-[#A7B2CE]">
                          Found: {item.date}
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-[#F5F7FF]">{item.title}</h2>
                      <div className="text-xs text-[#A7B2CE] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#22D3EE] font-medium">
                        {item.isHandedToStaff
                          ? `Deposited with Campus Custody (${item.custodyLocker || 'Admin Block Rm 104'})`
                          : 'Currently in reporter possession (Awaiting physical intake)'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-[#29324C] hover:bg-[#1B2540] text-[#F5F7FF] text-xs font-semibold rounded-xl transition-colors"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-[#627299] hover:text-[#F87171] rounded-lg hover:bg-rose-500/10 transition-colors"
                        title="Cancel Report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CLAIMS */}
      {activeTab === 'claims' && (
        <div className="space-y-6">
          {evidenceSuccess && (
            <div className="p-3 bg-[#34D399]/15 border border-[#34D399]/30 text-[#6EE7B7] text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              <span>{evidenceSuccess}</span>
            </div>
          )}

          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#1B2540] border-b border-[#29324C] flex items-center justify-between">
              <span className="font-bold text-sm text-[#F5F7FF]">
                Ownership Verification Claims ({userClaims.length})
              </span>
              <span className="text-[11px] text-[#A7B2CE]">
                Inspected by Security Custody Desk (Admin Block Rm 104)
              </span>
            </div>

            <div className="divide-y divide-[#29324C]">
              {userClaims.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShieldCheck className="w-10 h-10 text-[#627299] mx-auto opacity-40" />
                  <p className="text-xs font-bold text-[#F5F7FF]">No ownership claims submitted</p>
                  <p className="text-xs text-[#A7B2CE]">
                    When you identify your item in the repository, initiate a claim to begin verification.
                  </p>
                </div>
              ) : (
                userClaims.map((claim) => (
                  <div key={claim.id} className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={claim.status} />
                        <span className="text-xs font-mono font-bold text-[#8B5CF6]">
                          {claim.id}
                        </span>
                        <span className="text-xs text-[#A7B2CE]">
                          Submitted {new Date(claim.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {claim.handoverToken && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-xs font-mono font-bold text-[#C4B5FD]">
                          <span>Token:</span>
                          <span className="text-sm text-[#22D3EE]">{claim.handoverToken}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-[#F5F7FF]">{claim.itemTitle}</h2>
                      <div className="text-xs text-[#A7B2CE] mt-0.5">
                        Category: {claim.itemCategory} • Location: {claim.itemLocation}
                      </div>
                    </div>

                    {/* Timeline stepper */}
                    <div className="bg-[#1B2540] p-4 rounded-2xl border border-[#29324C] space-y-2">
                      <div className="text-xs font-bold text-[#F5F7FF]">Verification Timeline:</div>
                      <div className="space-y-2.5 text-xs">
                        {claim.timeline.map((event, idx) => (
                          <div key={idx} className="flex items-start gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[#8B5CF6] mt-1.5 shrink-0 shadow-[0_0_6px_rgba(139,92,246,0.8)]" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#F5F7FF]">{event.title}</span>
                                <span className="text-[10px] text-[#A7B2CE] font-mono">
                                  {new Date(event.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-[#A7B2CE] text-[11px]">{event.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Additional Evidence requested banner */}
                    {claim.status === 'evidence_requested' && (
                      <div className="p-4 bg-[#FB923C]/15 border border-[#FB923C]/35 rounded-2xl space-y-2">
                        <div className="text-xs font-bold text-[#FB923C] flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-[#FB923C]" />
                          <span>Staff Requested Additional Identifying Details</span>
                        </div>
                        <p className="text-xs text-[#FDBA74] leading-relaxed">
                          The custody guard requires further proof before approving handover: "
                          {claim.reviewerNotes || 'Please describe any engravings or accessories.'}"
                        </p>
                        {evidenceResponseClaimId === claim.id ? (
                          <div className="space-y-2 pt-2">
                            <textarea
                              rows={2}
                              value={additionalEvidenceText}
                              onChange={(e) => {
                                setAdditionalEvidenceText(e.target.value);
                                if (evidenceError) setEvidenceError(null);
                              }}
                              placeholder="Provide additional identifying information..."
                              className="w-full p-2.5 text-xs bg-[#151D32] border border-[#FB923C]/40 rounded-xl text-[#F5F7FF] placeholder:text-[#627299] focus:outline-none focus:ring-1 focus:ring-[#FB923C]"
                            />
                            {evidenceError && (
                              <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{evidenceError}</span>
                              </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[10px] text-[#A7B2CE]">
                                Demo submission: updates verification timeline and persists locally in browser storage.
                              </span>
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => handleEvidenceSubmit(claim.id)}
                                  className="px-3 py-1.5 bg-[#FB923C] hover:bg-[#F97316] text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
                                >
                                  Submit Response
                                </button>
                                <button
                                  onClick={() => {
                                    setEvidenceResponseClaimId(null);
                                    setEvidenceError(null);
                                  }}
                                  className="px-3 py-1.5 border border-[#29324C] text-[#F5F7FF] text-xs rounded-lg hover:bg-[#1B2540] transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEvidenceResponseClaimId(claim.id);
                              setEvidenceError(null);
                            }}
                            className="px-3 py-1.5 bg-[#FB923C] text-white text-xs font-semibold rounded-xl hover:bg-[#F97316] transition-colors shadow-sm"
                          >
                            Provide Additional Details
                          </button>
                        )}
                      </div>
                    )}

                    {/* Approved pickup instructions */}
                    {claim.status === 'approved' && (
                      <div className="p-4 bg-[#34D399]/15 border border-[#34D399]/35 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-[#34D399] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                            <span>Claim Verified &amp; Approved for Physical Collection</span>
                          </div>
                          <p className="text-xs text-[#A7F3D0]">
                            Present Token <strong className="font-mono text-[#22D3EE]">{claim.handoverToken}</strong>{' '}
                            along with your Student ID card at Admin Block Room 104 (
                            {claim.custodyLocker || 'Locker #14B'}).
                          </p>
                        </div>

                        <Link
                          to="/staff"
                          className="px-4 py-2 bg-[#34D399] hover:bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shrink-0 transition-colors shadow-md"
                        >
                          Simulate Staff Return
                        </Link>
                      </div>
                    )}

                    {/* Returned / Voucher */}
                    {claim.status === 'returned' && (
                      <div className="p-4 bg-[#1B2540] border border-[#29324C] rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-[#F5F7FF] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                            Item Handover Completed &amp; Reunited
                          </span>
                          <span className="text-[11px] text-[#A7B2CE]">
                            Physical return verified and logged in campus custody records.
                          </span>
                        </div>

                        {receipts.length > 0 && (
                          <button
                            onClick={() => setSelectedReceipt(receipts[0])}
                            className="px-3 py-1.5 bg-[#151D32] border border-[#29324C] hover:bg-[#222D4D] text-xs font-semibold rounded-xl flex items-center gap-1.5 text-[#22D3EE] transition-colors"
                          >
                            <Receipt className="w-3.5 h-3.5 text-[#8B5CF6]" /> View Receipt
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Delete/Cancel */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-[#0B1020]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151D32] border border-[#29324C] rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#F5F7FF]">Cancel this report?</h3>
            <p className="text-xs text-[#A7B2CE] leading-relaxed">
              Are you sure you want to remove report #{confirmDeleteId}? This will remove it from search listings and matching algorithms.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 border border-[#29324C] text-[#F5F7FF] rounded-lg text-xs font-semibold hover:bg-[#1B2540] transition-colors"
              >
                Keep Report
              </button>
              <button
                onClick={() => handleDeleteReport(confirmDeleteId)}
                className="px-3 py-1.5 bg-[#F87171] hover:bg-rose-600 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Yes, Cancel Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <ItemDetailModal
        item={selectedItemForDetails}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
      />

      {/* Recovery Receipt Modal */}
      <RecoveryReceiptModal
        receipt={selectedReceipt}
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
};
