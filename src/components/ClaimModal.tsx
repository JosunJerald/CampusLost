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
    <div className="fixed inset-0 z-50 bg-[#0B1020]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#151D32] border border-[#29324C] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
          <div className="flex items-center gap-2 text-[#8B5CF6] font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-[#8B5CF6]" />
            <span className="text-[#F5F7FF]">Initiate Ownership Claim</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#A7B2CE] hover:text-[#F5F7FF] rounded-lg hover:bg-[#1B2540] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item context */}
        <div className="bg-[#1B2540] p-3.5 rounded-xl border border-[#29324C]">
          <div className="text-[11px] text-[#22D3EE] font-semibold uppercase tracking-wider">
            Claiming Property Item
          </div>
          <div className="text-sm font-bold text-[#F5F7FF] mt-0.5">
            {item.title} <span className="text-xs text-[#8B5CF6] font-mono">({item.id})</span>
          </div>
          <div className="text-xs text-[#A7B2CE] mt-0.5">
            Reported found at: {item.building} — {item.specificLocation}
          </div>
        </div>

        {/* Anti-fraud guidance */}
        <div className="p-3 bg-[#22D3EE]/10 border border-[#22D3EE]/30 rounded-xl text-xs space-y-1">
          <div className="font-bold text-[#22D3EE] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#22D3EE]" />
            Anti-Fraud Verification Protocol
          </div>
          <p className="text-[#CFFAFE] leading-relaxed text-[11px]">
            To prevent unauthorized claims, describe a unique physical identifier (scratch, engraving, stickers, inside serial digits, or case contents) that was concealed from the public listing.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
              Your Secret Identifying Proof *
            </label>
            <textarea
              required
              rows={3}
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="e.g. Sticker inside the battery lid / Hairline scratch on top-right corner / Specific contents inside..."
              className="w-full px-3.5 py-2.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] placeholder:text-[#627299] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
              Circumstances of Loss (Optional)
            </label>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="e.g. Lost after 10 AM Heat Transfer lecture in Audi 2"
              className="w-full h-10 px-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] placeholder:text-[#627299] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
              Additional Supporting Reference (Optional)
            </label>
            <input
              type="text"
              value={supportingInfo}
              onChange={(e) => setSupportingInfo(e.target.value)}
              placeholder="e.g. College bookstall purchase invoice available / Serial ends in 4028"
              className="w-full h-10 px-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] placeholder:text-[#627299] transition-all"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 border-t border-[#29324C] flex items-center justify-between">
            <span className="text-[10px] text-[#A7B2CE]">
              Demonstration submission: logs locally for staff verification.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-[#29324C] rounded-xl text-xs font-semibold text-[#F5F7FF] hover:bg-[#1B2540] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs rounded-xl shadow-md shadow-violet-950/40 transition-all flex items-center gap-1.5 disabled:opacity-50 active:scale-[0.98]"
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
