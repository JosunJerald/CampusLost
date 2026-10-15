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
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition, buttonPressProps } from '../utils/motion';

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
          <h1 className="text-2xl font-bold text-[#0F172A]">
            My Campus Reports &amp; Claims
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Track, update, and manage your property reports and active ownership claims.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs self-start sm:self-auto transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Report Another Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#E2E8F0] flex gap-6 text-xs font-bold relative">
        <button
          onClick={() => handleTabChange('reports')}
          className={`pb-3 relative flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'reports'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Reports ({userItems.length})</span>
          {activeTab === 'reports' && (
            <motion.div
              layoutId="myReportsTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>

        <button
          onClick={() => handleTabChange('claims')}
          className={`pb-3 relative flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'claims'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>My Claims ({userClaims.length})</span>
          {activeTab === 'claims' && (
            <motion.div
              layoutId="myReportsTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>
      </div>

      {/* TAB CONTENT: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Lost Reports Section */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-[#E2E8F0] flex items-center justify-between">
              <span className="font-bold text-sm text-[#0F172A]">
                Lost Items Reported by Me ({lostReports.length})
              </span>
              <span className="text-[11px] text-[#64748B]">
                Automated similarity engine cross-references candidate found items
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {lostReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#64748B]">
                  You have not reported any lost items.
                </div>
              ) : (
                lostReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status} size="sm" />
                        <span className="text-xs font-mono font-bold text-[#2563EB]">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          Lost: {item.date} ({item.timeWindow})
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-[#0F172A]">{item.title}</h2>
                      <div className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] line-clamp-1">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-[#E2E8F0] hover:bg-white text-[#0F172A] text-xs font-semibold rounded-xl transition-colors bg-white shadow-xs"
                      >
                        Details
                      </button>

                      <Link
                        to="/smart-match"
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" /> Matches
                      </Link>

                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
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
          <div className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-[#E2E8F0] flex items-center justify-between">
              <span className="font-bold text-sm text-[#0F172A]">
                Found Items Reported by Me ({foundReports.length})
              </span>
              <span className="text-[11px] text-[#64748B]">
                Property awaiting pickup or deposited at Campus Custody
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {foundReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#64748B]">
                  You have not logged any found items.
                </div>
              ) : (
                foundReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={item.status} size="sm" />
                        <span className="text-xs font-mono font-bold text-[#2563EB]">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          Found: {item.date}
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-[#0F172A]">{item.title}</h2>
                      <div className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#2563EB] font-medium">
                        {item.isHandedToStaff
                          ? `Deposited with Campus Custody (${item.custodyLocker || 'Admin Block Rm 104'})`
                          : 'Currently in reporter possession (Awaiting physical intake)'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-[#E2E8F0] hover:bg-white text-[#0F172A] text-xs font-semibold rounded-xl transition-colors bg-white shadow-xs"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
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
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{evidenceSuccess}</span>
            </div>
          )}

          <div className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs">
            <div className="p-4 bg-slate-50 border-b border-[#E2E8F0] flex items-center justify-between">
              <span className="font-bold text-sm text-[#0F172A]">
                Ownership Verification Claims ({userClaims.length})
              </span>
              <span className="text-[11px] text-[#64748B]">
                Inspected by Security Custody Desk (Admin Block Rm 104)
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {userClaims.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto opacity-50" />
                  <p className="text-xs font-bold text-[#0F172A]">No ownership claims submitted</p>
                  <p className="text-xs text-[#64748B]">
                    When you identify your item in the repository, initiate a claim to begin verification.
                  </p>
                </div>
              ) : (
                userClaims.map((claim) => (
                  <div key={claim.id} className="p-6 space-y-4 hover:bg-slate-50/30 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={claim.status} />
                        <span className="text-xs font-mono font-bold text-[#2563EB]">
                          {claim.id}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          Submitted {new Date(claim.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {claim.handoverToken && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-mono font-bold text-[#2563EB]">
                          <span>Token:</span>
                          <span className="text-sm font-extrabold text-[#2563EB]">{claim.handoverToken}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">{claim.itemTitle}</h2>
                      <div className="text-xs text-[#64748B] mt-0.5">
                        Category: {claim.itemCategory} • Location: {claim.itemLocation}
                      </div>
                    </div>

                    {/* Timeline stepper */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-[#E2E8F0] space-y-2">
                      <div className="text-xs font-bold text-[#0F172A]">Verification Timeline:</div>
                      <div className="space-y-2.5 text-xs">
                        {claim.timeline.map((event, idx) => (
                          <div key={idx} className="flex items-start gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#0F172A]">{event.title}</span>
                                <span className="text-[10px] text-[#64748B] font-mono">
                                  {new Date(event.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-[#64748B] text-[11px]">{event.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Additional Evidence requested banner */}
                    {claim.status === 'evidence_requested' && (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                        <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-700" />
                          <span>Staff Requested Additional Identifying Details</span>
                        </div>
                        <p className="text-xs text-amber-800 leading-relaxed">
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
                              className="w-full p-2.5 text-xs bg-white border border-amber-300 rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                            />
                            {evidenceError && (
                              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{evidenceError}</span>
                              </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[10px] text-[#64748B]">
                                Demo submission: updates verification timeline and persists locally in browser storage.
                              </span>
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => handleEvidenceSubmit(claim.id)}
                                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                                >
                                  Submit Response
                                </button>
                                <button
                                  onClick={() => {
                                    setEvidenceResponseClaimId(null);
                                    setEvidenceError(null);
                                  }}
                                  className="px-3 py-1.5 border border-[#E2E8F0] bg-white text-[#0F172A] text-xs rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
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
                            className="px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded-xl hover:bg-amber-700 transition-colors shadow-xs"
                          >
                            Provide Additional Details
                          </button>
                        )}
                      </div>
                    )}

                    {/* Approved pickup instructions */}
                    {claim.status === 'approved' && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Claim Verified &amp; Approved for Physical Collection</span>
                          </div>
                          <p className="text-xs text-emerald-900">
                            Present Token <strong className="font-mono text-[#2563EB]">{claim.handoverToken}</strong>{' '}
                            along with your Student ID card at Admin Block Room 104 (
                            {claim.custodyLocker || 'Locker #14B'}).
                          </p>
                        </div>

                        <Link
                          to="/staff"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shrink-0 transition-colors shadow-xs"
                        >
                          Simulate Staff Return
                        </Link>
                      </div>
                    )}

                    {/* Returned / Voucher */}
                    {claim.status === 'returned' && (
                      <div className="p-4 bg-slate-50 border border-[#E2E8F0] rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Item Handover Completed &amp; Reunited
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            Physical return verified and logged in campus custody records.
                          </span>
                        </div>

                        {receipts.length > 0 && (
                          <button
                            onClick={() => setSelectedReceipt(receipts[0])}
                            className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 text-[#2563EB] transition-colors shadow-xs"
                          >
                            <Receipt className="w-3.5 h-3.5 text-[#2563EB]" /> View Receipt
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
      <AnimatePresence>
        {confirmDeleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              transition={springTransition}
              className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl max-w-sm w-full p-6 shadow-xl space-y-4"
            >
              <h3 className="font-bold text-base text-[#0F172A]">Cancel this report?</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Are you sure you want to remove report #{confirmDeleteId}? This will remove it from search listings and matching algorithms.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-3.5 py-1.5 border border-[#E2E8F0] text-[#0F172A] bg-white rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
                >
                  Keep Report
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDeleteReport(confirmDeleteId)}
                  className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                >
                  Yes, Cancel Report
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
