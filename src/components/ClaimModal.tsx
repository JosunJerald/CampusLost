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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (!proof.trim()) {
      setError('Please provide secret identifying proof so custody staff can verify ownership.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    setTimeout(() => {
      const claim = addClaim({
        itemId: item.id,
        itemTitle: item.title,
        itemCategory: item.category,
        itemLocation: `${item.building} (${item.specificLocation})`,
        claimantId: currentUser.id,
        claimantName: currentUser.name,
        claimantEmail: currentUser.email,
        claimantRoll: currentUser.rollNumber || '310622104018',
        claimantDept: currentUser.department || 'Easwari Student',
        claimantPhone: currentUser.phone || '+91 98402 12345',
        explanation: explanation.trim() || `I lost this item at or near ${item.building}.`,
        privateEvidence: proof.trim(),
        supportingInfo: supportingInfo.trim(),
        status: 'submitted',
      });

      setIsSubmitting(false);
      setProof('');
      setExplanation('');
      setSupportingInfo('');
      onClose();
      if (onSuccess) onSuccess(claim.id);
    }, 400);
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
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 380 }}
            className="relative z-10 bg-white border border-[#E2E8F0] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-[#2563EB]" />
                <span className="text-[#0F172A]">Initiate Ownership Claim</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Item context */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-[#E2E8F0]">
              <div className="text-[11px] text-[#2563EB] font-semibold uppercase tracking-wider">
                Target Physical Custody Property
              </div>
              <div className="font-bold text-sm text-[#0F172A] mt-0.5">{item.title}</div>
              <div className="text-xs text-[#64748B] mt-0.5">
                Custody Reference: <strong className="font-mono text-[#0F172A]">#{item.id}</strong> • Location: {item.building}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Private Secret Proof Field */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Lock className="w-4 h-4 text-amber-700" />
                  <span>Confidential Distinguishing Proof *</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Describe unique features not displayed in public photos (e.g. sticker under cover, scratch on edge, serial digits, wallpaper).
                </p>
                <textarea
                  required
                  rows={3}
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  placeholder="Describe secret marks known only to the true owner..."
                  className="w-full p-2.5 bg-white border border-amber-300 rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-hidden focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Circumstance of Loss / Explanation (Optional)
                </label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="e.g. Left on desk after Physics practical exam around 11:30 AM"
                  className="w-full h-10 px-3 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-hidden focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Purchase Invoice Ref / Identification Number (Optional)
                </label>
                <input
                  type="text"
                  value={supportingInfo}
                  onChange={(e) => setSupportingInfo(e.target.value)}
                  placeholder="e.g. Serial #849204 or Store Receipt / ID Roll Tag"
                  className="w-full h-10 px-3 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-hidden focus:border-[#2563EB]"
                />
              </div>

              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-[10px] text-[#64748B]">
                  Demonstration submission: logs locally for staff verification.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Claim for Review'}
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
