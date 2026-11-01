import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldAlert, CheckCircle2, Lock } from 'lucide-react';
import { ItemReport } from '../types';
import { useApp } from '../context/AppContext';

interface ClaimModalProps {
  item: ItemReport | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (claimId: string) => void;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({ item, isOpen, onClose, onSuccess }) => {
  const { currentUser, addClaim } = useApp();
  const [proof, setProof] = useState('');
  const [explanation, setExplanation] = useState('');
  const [supportingInfo, setSupportingInfo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (!proof.trim()) {
      setError('Please provide confidential identifying proof so custody staff can verify ownership.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const claim = await addClaim({
        itemId: item.id,
        itemTitle: item.title,
        itemCategory: item.category,
        itemLocation: `${item.building} (${item.specificLocation})`,
        claimantId: currentUser.id,
        claimantName: currentUser.name,
        claimantEmail: currentUser.email,
        claimantRoll: currentUser.rollNumber || '',
        claimantDept: currentUser.department || 'Easwari Student',
        claimantPhone: currentUser.phone || '',
        explanation: explanation.trim() || `I lost this item at or near ${item.building}.`,
        privateEvidence: proof.trim(),
        supportingInfo: supportingInfo.trim(),
        status: 'submitted',
      });

      setProof('');
      setExplanation('');
      setSupportingInfo('');
      onClose();
      if (onSuccess) onSuccess(claim.id);
    } catch (err: any) {
      setError(err.message || 'Failed to submit ownership claim. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.12)] space-y-5 text-[#1D1D1F] dark:text-[#F5F5F2]"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Initiate Ownership Claim</h3>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-1.5 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Item context */}
            <div className="bg-[#F5F5F7] dark:bg-[#292D2A] p-3.5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06]">
              <div className="text-[11px] text-[#2D5A43] dark:text-[#8BB79A] font-semibold uppercase tracking-wider">
                Custody Item Context
              </div>
              <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2] mt-0.5">{item.title}</div>
              <div className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
                Custody Reference: <span className="font-mono text-[#1D1D1F] dark:text-[#F5F5F2]">#{item.id}</span> · Location: {item.building}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Private Secret Proof Field */}
              <div className="p-4 rounded-2xl bg-[#F9FBF9] dark:bg-[#1B281F] border border-[#D2E4D8] dark:border-[#2D4534] space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
                  <Lock className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                  <span>Confidential Identifying Proof *</span>
                </div>
                <p className="text-[11px] text-[#557563] dark:text-[#A8C7B3] leading-relaxed">
                  Describe unique features not displayed in public photos (e.g. sticker under cover, scratch on edge, serial digits, wallpaper).
                </p>
                <textarea
                  required
                  rows={3}
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  placeholder="Describe secret marks known only to the true owner..."
                  className="w-full p-3 bg-white dark:bg-[#202321] border border-[#C5DACD] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:outline-hidden focus:ring-2 focus:ring-[#2D5A43]/20 dark:focus:ring-[#8BB79A]/25 focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                  Circumstance of Loss / Explanation (Optional)
                </label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="e.g. Left on desk after Physics practical exam around 11:30 AM"
                  className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:outline-hidden focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                  Purchase Invoice / Serial Number (Optional)
                </label>
                <input
                  type="text"
                  value={supportingInfo}
                  onChange={(e) => setSupportingInfo(e.target.value)}
                  placeholder="e.g. Serial #849204 or Store Receipt / ID Roll Tag"
                  className="w-full h-10 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:outline-hidden focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 transition-all"
                />
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-[#FDF0F0] dark:bg-[#2E1818] border border-[#F8D4D4] dark:border-[#572727] text-[#8A2626] dark:text-[#F87171] text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-[#8A2626] dark:text-[#F87171]" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">
                  Logged for staff verification at Admin Block Rm 104.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-black/[0.08] dark:border-white/[0.08] rounded-full text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] font-semibold text-xs rounded-full shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Claim'}
                  </motion.button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
