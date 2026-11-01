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
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { RecoveryReceiptModal } from '../components/RecoveryReceiptModal';
import { ItemReport, HandoverReceipt } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

export const MyReportsPage: React.FC = () => {
  const { currentUser, items, claims, deleteItem, receipts, updateClaim } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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
      `Claimant logged additional identifying evidence: "${trimmed}".`
    );

    setEvidenceSuccess(
      `Additional verification proof recorded for Claim #${claimId}. Status updated to Under Review.`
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
          <h1 className="text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
            My Campus Reports &amp; Claims
          </h1>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
            Track, update, and manage your property reports and active ownership claims.
          </p>
        </div>

        <Link
          to="/report"
          className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full flex items-center gap-1.5 shadow-xs self-start sm:self-auto transition-all"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Report Another Item
        </Link>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full text-xs font-medium border border-black/[0.04] dark:border-white/[0.08]">
        <button
          onClick={() => handleTabChange('reports')}
          className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'reports'
              ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>My Reports ({userItems.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('claims')}
          className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'claims'
              ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>My Claims ({userClaims.length})</span>
        </button>
      </div>

      {/* TAB CONTENT: REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Lost Reports Section */}
          <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <span className="font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F2]">
                Lost Items Reported by Me ({lostReports.length})
              </span>
              <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                Cross-referenced with found repository
              </span>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {lostReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#86868B] dark:text-[#A6AAA6]">
                  You have not reported any lost items.
                </div>
              ) : (
                lostReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FBFBFD] dark:hover:bg-[#252825] transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      {/* Photo Thumbnail */}
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-black/[0.06] dark:border-white/[0.08] shrink-0 bg-[#F5F5F7] dark:bg-[#292D2A]"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] flex items-center justify-center shrink-0 text-[#86868B] dark:text-[#A6AAA6]">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <StatusBadge status={item.status} size="sm" />
                          <span className="text-xs font-mono font-medium text-[#2D5A43] dark:text-[#8BB79A]">
                            #{item.id}
                          </span>
                          <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                            Lost: {item.date} ({item.timeWindow})
                          </span>
                        </div>
                        <h2 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{item.title}</h2>
                        <div className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
                          <span>
                            {item.building} — {item.specificLocation}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] line-clamp-1">{item.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3.5 py-1.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-colors bg-white dark:bg-[#202321] shadow-xs cursor-pointer"
                      >
                        Details
                      </button>

                      <Link
                        to="/smart-match"
                        className="px-3.5 py-1.5 bg-[#EAF2ED] dark:bg-[#1E3325] hover:bg-[#DCECE1] dark:hover:bg-[#294231] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-xs font-medium rounded-full flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Matches
                      </Link>

                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#8A2626] dark:hover:text-[#F29E9E] rounded-full hover:bg-[#FDF0F0] dark:hover:bg-[#341B1B] transition-colors cursor-pointer"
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
          <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <span className="font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F2]">
                Found Items Reported by Me ({foundReports.length})
              </span>
              <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                Property awaiting pickup or in campus custody
              </span>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {foundReports.length === 0 ? (
                <div className="text-center py-8 text-xs text-[#86868B] dark:text-[#A6AAA6]">
                  You have not logged any found items.
                </div>
              ) : (
                foundReports.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FBFBFD] dark:hover:bg-[#252825] transition-colors"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-black/[0.06] dark:border-white/[0.08] shrink-0 bg-[#F5F5F7] dark:bg-[#292D2A]"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] flex items-center justify-center shrink-0 text-[#86868B] dark:text-[#A6AAA6]">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <StatusBadge status={item.status} size="sm" />
                          <span className="text-xs font-mono font-medium text-[#2D5A43] dark:text-[#8BB79A]">
                            #{item.id}
                          </span>
                          <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                            Found: {item.date}
                          </span>
                        </div>
                        <h2 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{item.title}</h2>
                        <div className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
                          <span>
                            {item.building} — {item.specificLocation}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#2D5A43] dark:text-[#8BB79A] font-medium">
                          {item.isHandedToStaff
                            ? `Deposited at Campus Custody (${item.custodyLocker || 'Admin Block Rm 104'})`
                            : 'Currently in reporter possession (Awaiting custody intake)'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        onClick={() => setSelectedItemForDetails(item)}
                        className="px-3.5 py-1.5 border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-colors bg-white dark:bg-[#202321] shadow-xs cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-1.5 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#8A2626] dark:hover:text-[#F29E9E] rounded-full hover:bg-[#FDF0F0] dark:hover:bg-[#341B1B] transition-colors cursor-pointer"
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
            <div className="p-3.5 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-[#204633] dark:text-[#8BB79A] text-xs rounded-2xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
              <span>{evidenceSuccess}</span>
            </div>
          )}

          <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <span className="font-semibold text-xs text-[#1D1D1F] dark:text-[#F5F5F2]">
                Ownership Claims ({userClaims.length})
              </span>
              <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                Inspected by Security Custody Desk (Admin Block Rm 104)
              </span>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {userClaims.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <ShieldCheck className="w-10 h-10 text-[#86868B] dark:text-[#A6AAA6] mx-auto opacity-40" />
                  <p className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">No ownership claims submitted</p>
                  <p className="text-xs text-[#86868B] dark:text-[#A6AAA6]">
                    When you locate your item in the repository, initiate a claim to begin verification.
                  </p>
                </div>
              ) : (
                userClaims.map((claim) => (
                  <div key={claim.id} className="p-6 space-y-4 hover:bg-[#FBFBFD] dark:hover:bg-[#252825] transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={claim.status} />
                        <span className="text-xs font-mono font-medium text-[#2D5A43] dark:text-[#8BB79A]">
                          {claim.id}
                        </span>
                        <span className="text-xs text-[#86868B] dark:text-[#A6AAA6]">
                          Submitted {new Date(claim.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {claim.handoverToken && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-xs font-mono text-[#2D5A43] dark:text-[#8BB79A]">
                          <span>Token:</span>
                          <span className="font-semibold text-[#2D5A43] dark:text-[#8BB79A]">{claim.handoverToken}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <h2 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{claim.itemTitle}</h2>
                      <div className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
                        Category: {claim.itemCategory} · Location: {claim.itemLocation}
                      </div>
                    </div>

                    {/* Timeline stepper */}
                    <div className="bg-[#F5F5F7] dark:bg-[#292D2A] p-4 rounded-2xl border border-black/[0.04] dark:border-white/[0.08] space-y-2">
                      <div className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Verification Timeline</div>
                      <div className="space-y-2.5 text-xs">
                        {claim.timeline.map((event, idx) => (
                          <div key={idx} className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A] mt-1.5 shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">{event.title}</span>
                                <span className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] font-mono">
                                  {new Date(event.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px]">{event.note}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Additional Evidence requested banner */}
                    {claim.status === 'evidence_requested' && (
                      <div className="p-4 bg-[#FAF4E8] dark:bg-[#2C2619] border border-[#EFE1C4] dark:border-[#524424] rounded-2xl space-y-2">
                        <div className="text-xs font-semibold text-[#7D5414] dark:text-[#E2C37E] flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-[#B07B28] dark:text-[#E2C37E]" />
                          <span>Staff Requested Additional Identifying Details</span>
                        </div>
                        <p className="text-xs text-[#A6782B] dark:text-[#D1A95B] leading-relaxed">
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
                              className="w-full p-2.5 text-xs bg-white dark:bg-[#202321] border border-[#EFE1C4] dark:border-[#524424] rounded-xl text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:outline-hidden focus:ring-2 focus:ring-[#2D5A43]/15 focus:border-[#2D5A43] dark:focus:border-[#8BB79A]"
                            />
                            {evidenceError && (
                              <div className="p-2 rounded-xl bg-[#FDF0F0] dark:bg-[#341B1B] border border-[#F8D4D4] dark:border-[#6B2828] text-[#8A2626] dark:text-[#F29E9E] text-xs flex items-center gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>{evidenceError}</span>
                              </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <span className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">
                                Updates verification timeline and records with custody officers.
                              </span>
                              <div className="flex gap-2 shrink-0">
                                <button
                                  onClick={() => handleEvidenceSubmit(claim.id)}
                                  className="px-3.5 py-1.5 bg-[#2D5A43] hover:bg-[#234634] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] text-xs font-medium rounded-full transition-colors cursor-pointer"
                                >
                                  Submit Response
                                </button>
                                <button
                                  onClick={() => {
                                    setEvidenceResponseClaimId(null);
                                    setEvidenceError(null);
                                  }}
                                  className="px-3.5 py-1.5 border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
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
                            className="px-3.5 py-1.5 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full transition-colors cursor-pointer"
                          >
                            Provide Additional Details
                          </button>
                        )}
                      </div>
                    )}

                    {/* Approved pickup instructions */}
                    {claim.status === 'approved' && (
                      <div className="p-4 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#204633] dark:text-[#8BB79A] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                            <span>Claim Verified &amp; Approved for Physical Collection</span>
                          </div>
                          <p className="text-xs text-[#527461] dark:text-[#A6AAA6]">
                            Present Token <strong className="font-mono text-[#1D1D1F] dark:text-[#F5F5F2]">{claim.handoverToken}</strong>{' '}
                            along with your Student ID card at Admin Block Room 104 (
                            {claim.custodyLocker || 'Locker #14B'}).
                          </p>
                        </div>

                        <Link
                          to="/staff"
                          className="px-4 py-2 bg-[#2D5A43] hover:bg-[#234634] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] font-medium text-xs rounded-full shrink-0 transition-colors cursor-pointer"
                        >
                          Simulate Staff Return
                        </Link>
                      </div>
                    )}

                    {/* Returned / Voucher */}
                    {claim.status === 'returned' && (
                      <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                            Item Handover Completed
                          </span>
                          <span className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
                            Physical return verified and logged in campus custody records.
                          </span>
                        </div>

                        {(() => {
                          const matchingReceipt = receipts.find(
                            (r) =>
                              r.claimId === claim.id ||
                              (r.claimantRoll === currentUser.rollNumber && r.claimantRoll !== '')
                          );
                          if (!matchingReceipt) return null;
                          return (
                            <button
                              onClick={() => setSelectedReceipt(matchingReceipt)}
                              className="px-3.5 py-1.5 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-xs font-medium rounded-full flex items-center gap-1.5 text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors shadow-xs cursor-pointer"
                            >
                              <Receipt className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> View Receipt
                            </button>
                          );
                        })()}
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
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-sm w-full p-6 shadow-[0_20px_60px_rgba(0,0,0,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] space-y-4"
            >
              <h3 className="font-semibold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">Cancel this report?</h3>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                Are you sure you want to remove report #{confirmDeleteId}? This will remove it from search listings and matching algorithms.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-4 py-2 border border-black/[0.08] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] bg-white dark:bg-[#202321] rounded-full text-xs font-medium hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                >
                  Keep Report
                </button>
                <button
                  onClick={() => handleDeleteReport(confirmDeleteId)}
                  className="px-4 py-2 bg-[#8A2626] hover:bg-[#722020] text-white rounded-full text-xs font-medium transition-colors cursor-pointer"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </div>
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
