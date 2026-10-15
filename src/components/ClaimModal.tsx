import React, { useState } from 'react';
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

  if (!isOpen || !item || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-[#2563EB]" />
            <span className="text-[#0F172A]">Initiate Ownership Claim</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item context */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-[#E2E8F0]">
          <div className="text-[11px] text-[#2563EB] font-semibold uppercase tracking-wider">
            Claiming Property Item
          </div>
          <div className="text-sm font-bold text-[#0F172A] mt-0.5">
            {item.title} <span className="text-xs text-[#2563EB] font-mono">({item.id})</span>
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">
            Reported found at: {item.building} — {item.specificLocation}
          </div>
        </div>

        {/* Anti-fraud guidance */}
        <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl text-xs space-y-1">
          <div className="font-bold text-[#1E40AF] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
            Anti-Fraud Verification Protocol
          </div>
          <p className="text-[#1E40AF]/90 leading-relaxed text-[11px]">
            To prevent unauthorized claims, describe a unique physical identifier (scratch, engraving, stickers, inside serial digits, or case contents) that was concealed from the public listing.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Your Secret Identifying Proof *
            </label>
            <textarea
              required
              rows={3}
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="e.g. Sticker inside the battery lid / Hairline scratch on top-right corner / Specific contents inside..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] placeholder:text-[#94A3B8] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Circumstances of Loss (Optional)
            </label>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="e.g. Lost after 10 AM Heat Transfer lecture in Audi 2"
              className="w-full h-10 px-3.5 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] placeholder:text-[#94A3B8] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Additional Supporting Reference (Optional)
            </label>
            <input
              type="text"
              value={supportingInfo}
              onChange={(e) => setSupportingInfo(e.target.value)}
              placeholder="e.g. College bookstall purchase invoice available / Serial ends in 4028"
              className="w-full h-10 px-3.5 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] placeholder:text-[#94A3B8] transition-all"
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
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50 active:scale-[0.98]"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Claim for Review'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
