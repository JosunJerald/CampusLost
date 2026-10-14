import React, { useState } from 'react';
import { Link, useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Clock,
  Sparkles,
  AlertCircle,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Receipt,
  PlusCircle,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { ItemReport, Claim, HandoverReceipt } from '../types';

export const MyReportsPage: React.FC = () => {
  const { currentUser, items, claims, updateItem, deleteItem, receipts, updateClaim } = useApp();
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
          <h1 className="text-2xl font-bold text-on-surface">
            My Campus Reports &amp; Claims
          </h1>
          <p className="text-xs text-on-surface-variant">
            Track, update, and manage your property reports and active ownership claims.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Report Another Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-outline-variant flex gap-4 text-xs font-bold">
        <button
          onClick={() => handleTabChange('reports')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'reports'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Reports ({userItems.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('claims')}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'claims'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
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
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
              <span className="font-bold text-sm text-on-surface">
                Lost Items Reported by Me ({lostReports.length})
              </span>
              <span className="text-[11px] text-outline">
                Automated similarity engine cross-references candidate found items
              </span>
            </div>

            <div className="divide-y divide-outline-variant/60">
              {lostReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-outline">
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
                        <span className="text-xs font-mono font-bold text-primary">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-outline">
                          Lost: {item.date} ({item.timeWindow})
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-on-surface">{item.title}</h2>
                      <div className="text-xs text-on-surface-variant flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-outline shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <p className="text-xs text-outline line-clamp-1">{item.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-outline-variant hover:bg-surface-container text-xs font-semibold rounded-xl"
                      >
                        Details
                      </button>

                      <Link
                        to="/smart-match"
                        className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-primary text-xs font-semibold rounded-xl flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Matches
                      </Link>

                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-outline hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
              <span className="font-bold text-sm text-on-surface">
                Found Items Reported by Me ({foundReports.length})
              </span>
              <span className="text-[11px] text-outline">
                Property awaiting pickup or deposited at Campus Custody
              </span>
            </div>

            <div className="divide-y divide-outline-variant/60">
              {foundReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-outline">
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
                        <span className="text-xs font-mono font-bold text-primary">
                          #{item.id}
                        </span>
                        <span className="text-[11px] text-outline">
                          Found: {item.date}
                        </span>
                      </div>
                      <h2 className="font-bold text-sm text-on-surface">{item.title}</h2>
                      <div className="text-xs text-on-surface-variant flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-outline shrink-0" />
                        <span>
                          {item.building} — {item.specificLocation}
                        </span>
                      </div>
                      <div className="text-[11px] text-secondary font-medium">
                        {item.isHandedToStaff
                          ? `Deposited with Campus Custody (${item.custodyLocker || 'Admin Block Rm 104'})`
                          : 'Currently in reporter possession (Awaiting physical intake)'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3 py-1.5 border border-outline-variant hover:bg-surface-container text-xs font-semibold rounded-xl"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-outline hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{evidenceSuccess}</span>
            </div>
          )}

          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
              <span className="font-bold text-sm text-on-surface">
                Ownership Verification Claims ({userClaims.length})
              </span>
              <span className="text-[11px] text-outline">
                Inspected by Security Custody Desk (Admin Block Rm 104)
              </span>
            </div>

            <div className="divide-y divide-outline-variant/60">
              {userClaims.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShieldCheck className="w-10 h-10 text-outline mx-auto opacity-40" />
                  <p className="text-xs font-bold text-on-surface">No ownership claims submitted</p>
                  <p className="text-xs text-on-surface-variant">
                    When you identify your item in the repository, initiate a claim to begin verification.
                  </p>
                </div>
              ) : (
                userClaims.map((claim) => (
                  <div key={claim.id} className="p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={claim.status} />
                        <span className="text-xs font-mono font-bold text-primary">
                          {claim.id}
                        </span>
                        <span className="text-xs text-outline">
                          Submitted {new Date(claim.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {claim.handoverToken && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-primary/10 border border-primary/20 text-xs font-mono font-bold text-primary">
                          <span>Token:</span>
                          <span className="text-sm">{claim.handoverToken}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-on-surface">{claim.itemTitle}</h2>
                      <div className="text-xs text-on-surface-variant mt-0.5">
                        Category: {claim.itemCategory} • Location: {claim.itemLocation}
                      </div>
                    </div>

                    {/* Timeline stepper */}
                    <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 space-y-2">
                      <div className="text-xs font-bold text-on-surface">Verification Timeline:</div>
                      <div className="space-y-2 text-xs">
                        {claim.timeline.map((event, idx) => (
                          <div key={idx} className="flex items-start gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-on-surface">{event.title}</span>
                                <span className="text-[10px] text-outline">
                                  {new Date(event.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-on-surface-variant text-[11px]">{event.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Additional Evidence requested banner */}
                    {claim.status === 'evidence_requested' && (
                      <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl space-y-2">
                        <div className="text-xs font-bold text-orange-950 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-orange-600" />
                          <span>Staff Requested Additional Identifying Details</span>
                        </div>
                        <p className="text-xs text-orange-900 leading-relaxed">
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
                              className="w-full p-2.5 text-xs bg-white border border-orange-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                            />
                            {evidenceError && (
                              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{evidenceError}</span>
                              </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[10px] text-orange-950/70">
                                Demo submission: updates verification timeline and persists locally in browser storage.
                              </span>
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => handleEvidenceSubmit(claim.id)}
                                  className="px-3 py-1.5 bg-orange-700 hover:bg-orange-800 text-white text-xs font-semibold rounded-lg transition-colors"
                                >
                                  Submit Response
                                </button>
                                <button
                                  onClick={() => {
                                    setEvidenceResponseClaimId(null);
                                    setEvidenceError(null);
                                  }}
                                  className="px-3 py-1.5 border border-orange-300 text-xs rounded-lg hover:bg-orange-100 transition-colors"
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
                            className="px-3 py-1.5 bg-orange-700 text-white text-xs font-semibold rounded-lg hover:bg-orange-800 transition-colors"
                          >
                            Provide Additional Details
                          </button>
                        )}
                      </div>
                    )}

                    {/* Approved pickup instructions */}
                    {claim.status === 'approved' && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                            <span>Claim Verified &amp; Approved for Physical Collection</span>
                          </div>
                          <p className="text-xs text-emerald-900">
                            Present Token <strong className="font-mono">{claim.handoverToken}</strong>{' '}
                            along with your Student ID card at Admin Block Room 104 (
                            {claim.custodyLocker || 'Locker #14B'}).
                          </p>
                        </div>

                        <Link
                          to="/staff"
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shrink-0 transition-colors"
                        >
                          Simulate Staff Return
                        </Link>
                      </div>
                    )}

                    {/* Returned / Voucher */}
                    {claim.status === 'returned' && (
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Item Handover Completed &amp; Reunited
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Physical return verified and logged in campus custody records.
                          </span>
                        </div>

                        {receipts.length > 0 && (
                          <button
                            onClick={() => setSelectedReceipt(receipts[0])}
                            className="px-3 py-1.5 bg-surface-container-lowest border border-outline-variant hover:bg-surface-container text-xs font-semibold rounded-xl flex items-center gap-1 text-primary"
                          >
                            <Receipt className="w-3.5 h-3.5" /> View Receipt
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-on-surface">Cancel this report?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Are you sure you want to remove report #{confirmDeleteId}? This will remove it from search listings and matching algorithms.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 border border-outline-variant rounded-lg text-xs font-semibold"
              >
                Keep Report
              </button>
              <button
                onClick={() => handleDeleteReport(confirmDeleteId)}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold"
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
