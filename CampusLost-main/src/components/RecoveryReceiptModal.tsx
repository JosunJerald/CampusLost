import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, CheckCircle, Shield, AlertTriangle, QrCode } from 'lucide-react';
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

  // Generate dynamic QR Code verifying this clearance voucher
  const qrData = receipt
    ? encodeURIComponent(
        `EASWARI ENGINEERING COLLEGE - CUSTODY CLEARANCE\nRef: ${receipt.receiptNumber}\nToken: ${receipt.claimToken}\nClaimant: ${receipt.claimantName} (${receipt.claimantRoll})\nItem: ${receipt.itemTitle}\nStatus: VERIFIED & RETURNED`
      )
    : '';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${qrData}`;

  return (
    <AnimatePresence>
      {isOpen && receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Print Isolation Styles */}
          <style>{`
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-receipt, #printable-receipt * {
                visibility: visible !important;
              }
              #printable-receipt {
                position: fixed !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 24px !important;
                box-shadow: none !important;
                border: 1px solid #1D1D1F !important;
                background: white !important;
              }
              .print-hide {
                display: none !important;
              }
            }
          `}</style>

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-md print-hide"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.12)] space-y-6 my-8 max-h-[90vh] overflow-y-auto text-[#1D1D1F] dark:text-[#F5F5F2]"
          >
            {/* Actions bar (hidden in print) */}
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08] print-hide">
              <div className="flex items-center gap-2 text-[#2D5A43] dark:text-[#8BB79A] font-semibold text-sm">
                <CheckCircle className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                <span className="text-[#1D1D1F] dark:text-[#F5F5F2]">Property Custody Handover Certificate</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] border border-black/[0.06] dark:border-white/[0.08] rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={onClose}
                  className="p-1.5 rounded-full text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Printable Receipt Certificate Container */}
            <div
              id="printable-receipt"
              className="bg-white dark:bg-[#1A1D1B] p-6 sm:p-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] space-y-5 text-[#1D1D1F] dark:text-[#F5F5F2]"
            >
              {/* Institutional Header */}
              <div className="text-center pb-4 border-b border-black/[0.06] dark:border-white/[0.08] space-y-1">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1D1D1F] dark:bg-[#202321] text-white border border-transparent dark:border-white/[0.08] mb-2 shadow-xs">
                  <Shield className="w-5 h-5 text-[#8BB79A]" />
                </div>
                <h1 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-wide uppercase">
                  Easwari Engineering College
                </h1>
                <p className="text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
                  Campus Safety &amp; Property Custody Division
                </p>
                <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-mono mt-1">
                  Official Handover Certificate · VOUCHER REF: {receipt.receiptNumber}
                </div>
              </div>

              {/* Status and timestamp row */}
              <div className="flex items-center justify-between text-xs bg-[#F5F5F7] dark:bg-[#292D2A] p-3 rounded-xl border border-black/[0.04] dark:border-white/[0.06]">
                <div className="flex items-center gap-1.5 text-[#204834] dark:text-[#8BB79A] font-semibold">
                  <CheckCircle className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                  <span>PROPERTY RECOVERY VERIFIED</span>
                </div>
                <div className="text-[#86868B] dark:text-[#A6AAA6] font-mono text-[11px]">
                  {new Date(receipt.timestamp).toLocaleString()}
                </div>
              </div>

              {/* Spec columns + QR Verification */}
              <div className="grid grid-cols-3 gap-4 text-xs items-center">
                <div className="col-span-2 space-y-3">
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] uppercase tracking-wider font-semibold">
                      Claimant Profile
                    </div>
                    <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{receipt.claimantName}</div>
                    <div className="text-[#6E6E73] dark:text-[#A6AAA6]">Roll: {receipt.claimantRoll}</div>
                    <div className="text-[#6E6E73] dark:text-[#A6AAA6]">{receipt.claimantDept}</div>
                  </div>

                  <div className="space-y-0.5 pt-1">
                    <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] uppercase tracking-wider font-semibold">
                      Custody &amp; Handover
                    </div>
                    <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{receipt.custodyLocker}</div>
                    <div className="text-[#2D5A43] dark:text-[#8BB79A] font-mono font-semibold">Token: {receipt.claimToken}</div>
                    <div className="text-[#6E6E73] dark:text-[#A6AAA6]">Officer: {receipt.staffName}</div>
                  </div>
                </div>

                {/* Verification QR Box */}
                <div className="col-span-1 flex flex-col items-center justify-center p-2.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] rounded-2xl text-center">
                  <img
                    src={qrUrl}
                    alt="Custody Verification QR Code"
                    className="w-22 h-22 object-contain border border-black/[0.06] rounded-lg bg-white p-1"
                  />
                  <div className="flex items-center gap-1 text-[9px] font-mono text-[#86868B] dark:text-[#A6AAA6] uppercase mt-1.5">
                    <QrCode className="w-3 h-3 text-[#2D5A43] dark:text-[#8BB79A]" />
                    <span>Scan to Verify</span>
                  </div>
                </div>
              </div>

              {/* Item Details */}
              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl border border-black/[0.04] dark:border-white/[0.06] space-y-1 text-xs">
                <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6] uppercase tracking-wider font-semibold">
                  Property Description
                </div>
                <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm">{receipt.itemTitle}</div>
                <div className="text-[#6E6E73] dark:text-[#A6AAA6]">
                  Ref #{receipt.itemId} · Category: {receipt.itemCategory}
                </div>
              </div>

              {/* Verified Checks Completed */}
              <div className="space-y-1.5 text-xs">
                <div className="text-[11px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">
                  Physical Verification Protocol Completed:
                </div>
                <ul className="space-y-1 text-[#6E6E73] dark:text-[#A6AAA6] text-[11px]">
                  {receipt.physicalChecksCompleted.map((check, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-bold">✓</span>
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Official Signatures Row */}
              <div className="pt-4 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="border-t border-black/[0.12] dark:border-white/[0.12] pt-2">
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{receipt.claimantName}</div>
                  <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">Claimant Signature</div>
                </div>
                <div className="border-t border-black/[0.12] dark:border-white/[0.12] pt-2">
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{receipt.staffName}</div>
                  <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">Campus Custody Signature</div>
                </div>
              </div>

              {/* Demo disclaimer */}
              <div className="p-3 bg-[#FAF4E8] dark:bg-[#2A2316] border border-[#EFE1C4] dark:border-[#524124] rounded-xl text-[11px] text-[#7D5414] dark:text-[#E8BD68] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#B07B28] dark:text-[#E8BD68] shrink-0 mt-0.5" />
                <div>
                  <strong>Demonstration Notice:</strong> Generated within the CampusLost demonstration instance for Easwari Engineering College.
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] print-hide">
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-semibold rounded-full flex items-center gap-2 border border-black/[0.06] dark:border-white/[0.08] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                Print / Save PDF
              </button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="px-5 py-2 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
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
