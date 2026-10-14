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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
          <div className="flex items-center gap-2 text-primary font-bold text-base">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            <span>Initiate Ownership Claim</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-outline hover:text-on-surface rounded-lg hover:bg-surface-container transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item context */}
        <div className="bg-surface-container-low p-3.5 rounded-xl border border-outline-variant/80">
          <div className="text-[11px] text-outline font-semibold uppercase tracking-wider">
            Claiming Property Item
          </div>
          <div className="text-sm font-bold text-on-surface mt-0.5">
            {item.title} <span className="text-xs text-primary font-mono">({item.id})</span>
          </div>
          <div className="text-xs text-on-surface-variant mt-0.5">
            Reported found at: {item.building} — {item.specificLocation}
          </div>
        </div>

        {/* Anti-fraud guidance */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
          <div className="font-bold text-blue-900 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-700" />
            Anti-Fraud Verification Protocol
          </div>
          <p className="text-blue-950 leading-relaxed text-[11px]">
            To prevent unauthorized claims, describe a unique physical identifier (scratch, engraving, stickers, inside serial digits, or case contents) that was concealed from the public listing.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Your Secret Identifying Proof *
            </label>
            <textarea
              required
              rows={3}
              value={proof}
              onChange={(e) => setProof(e.target.value)}
              placeholder="e.g. Sticker inside the battery lid / Hairline scratch on top-right corner / Specific contents inside..."
              className="w-full px-3.5 py-2.5 bg-surface-container-lowest border border-outline-variant rounded-xl text-xs text-on-surface focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-outline"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Circumstances of Loss (Optional)
            </label>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="e.g. Lost after 10 AM Heat Transfer lecture in Audi 2"
              className="w-full h-10 px-3.5 bg-surface-container-lowest border border-outline-variant rounded-xl text-xs text-on-surface focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-outline"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Additional Supporting Reference (Optional)
            </label>
            <input
              type="text"
              value={supportingInfo}
              onChange={(e) => setSupportingInfo(e.target.value)}
              placeholder="e.g. College bookstall purchase invoice available / Serial ends in 4028"
              className="w-full h-10 px-3.5 bg-surface-container-lowest border border-outline-variant rounded-xl text-xs text-on-surface focus:border-primary focus:ring-1 focus:ring-primary placeholder:text-outline"
            />
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-between">
            <span className="text-[10px] text-outline">
              Demonstration submission: logs locally for staff verification.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-outline-variant rounded-xl text-xs font-semibold hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-primary-container hover:bg-primary text-on-primary font-semibold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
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
