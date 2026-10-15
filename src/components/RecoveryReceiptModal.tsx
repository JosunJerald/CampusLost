import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, CheckCircle, Shield, AlertTriangle } from 'lucide-react';
import { HandoverReceipt } from '../types';

interface RecoveryReceiptModalProps {
  receipt: HandoverReceipt | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecoveryReceiptModal: React.FC<RecoveryReceiptModalProps> = ({
  receipt,
  isOpen,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs print:hidden"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 380 }}
            className="relative z-10 bg-white border border-[#E2E8F0] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8"
          >
            {/* Actions bar (hidden in print) */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] print:hidden">
              <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-[#15803D]" />
                <span className="text-[#0F172A]">Campus Property Custody Handover Certificate</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1E40AF] border border-blue-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Printer className="w-4 h-4" /> Print Receipt
                </button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Printable Receipt Certificate Container */}
            <div
              id="printable-receipt"
              className="bg-white p-6 sm:p-8 rounded-2xl border-2 border-blue-200 space-y-6 text-slate-900 shadow-xs"
            >
              {/* Institutional Header */}
              <div className="text-center pb-4 border-b-2 border-slate-100 space-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#101F3C] text-white mb-2 shadow-xs">
                  <Shield className="w-7 h-7" />
                </div>
                <h1 className="text-base font-bold text-[#101F3C] tracking-wide uppercase">
                  Easwari Engineering College
                </h1>
                <p className="text-xs font-semibold text-[#2563EB]">
                  Campus Safety &amp; Property Custody Division
                </p>
                <div className="text-[11px] text-slate-500 font-mono mt-1">
                  Official Handover Certificate • VOUCHER REF: {receipt.receiptNumber}
                </div>
              </div>

              {/* Status and timestamp row */}
              <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>PROPERTY RECOVERY VERIFIED</span>
                </div>
                <div className="text-slate-600 font-mono text-[11px]">
                  {new Date(receipt.timestamp).toLocaleString()}
                </div>
              </div>

              {/* Spec columns */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                    Claimant Profile
                  </div>
                  <div className="font-bold text-slate-900">{receipt.claimantName}</div>
                  <div className="text-slate-600">Roll: {receipt.claimantRoll}</div>
                  <div className="text-slate-600">{receipt.claimantDept}</div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                    Custody &amp; Handover
                  </div>
                  <div className="font-bold text-slate-900">{receipt.custodyLocker}</div>
                  <div className="text-slate-600 font-mono">Token: {receipt.claimToken}</div>
                  <div className="text-slate-600">Officer: {receipt.staffName}</div>
                </div>
              </div>

              {/* Item Details */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
                <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                  Property Description
                </div>
                <div className="font-bold text-slate-900 text-sm">{receipt.itemTitle}</div>
                <div className="text-slate-600">
                  Ref #{receipt.itemId} • Category: {receipt.itemCategory}
                </div>
              </div>

              {/* Verified Checks Completed */}
              <div className="space-y-1.5 text-xs">
                <div className="text-[11px] font-bold text-slate-700 uppercase">
                  Physical Verification Protocol Completed:
                </div>
                <ul className="space-y-1 text-slate-600 text-[11px]">
                  {receipt.physicalChecksCompleted.map((check, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Official Signatures Row */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="border-t border-slate-400 pt-2">
                  <div className="font-semibold text-slate-800">{receipt.claimantName}</div>
                  <div className="text-[10px] text-slate-500">Claimant Signature</div>
                </div>
                <div className="border-t border-slate-400 pt-2">
                  <div className="font-semibold text-slate-800">{receipt.staffName}</div>
                  <div className="text-[10px] text-slate-500">Campus Custody Signature</div>
                </div>
              </div>

              {/* Non-official Demo disclaimer */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Demonstration Notice:</strong> This digital receipt is generated within the frontend demonstration of CampusLost for Easwari Engineering College. It is not an official institutional legal voucher and does not control automated hardware locks.
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-3 pt-2 print:hidden">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
              >
                Done
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
