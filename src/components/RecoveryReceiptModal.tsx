import React from 'react';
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
  if (!isOpen || !receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Actions bar (hidden in print) */}
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60 print:hidden">
          <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span>Campus Property Custody Handover Certificate</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-primary rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" /> Print Receipt
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Certificate Container */}
        <div
          id="printable-receipt"
          className="bg-white p-6 rounded-2xl border-2 border-primary/20 space-y-6 text-on-surface shadow-sm"
        >
          {/* Institutional Header */}
          <div className="text-center pb-4 border-b-2 border-primary/20 space-y-1">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-container text-white mb-2">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-base font-bold text-primary tracking-wide uppercase">
              Easwari Engineering College
            </h1>
            <p className="text-xs font-semibold text-secondary">
              Campus Security &amp; Property Custody Division
            </p>
            <p className="text-[11px] text-outline">
              Admin Block Ground Floor Room 104, Ramapuram Campus, Chennai - 600089
            </p>
            <div className="inline-block mt-2 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              OFFICIAL PROPERTY RETURN VOUCHER
            </div>
          </div>

          {/* Receipt Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 font-medium block">Voucher Reference:</span>
              <span className="font-mono font-bold text-primary text-sm">
                {receipt.receiptNumber}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Handover Token:</span>
              <span className="font-mono font-bold text-slate-800 text-sm">
                {receipt.claimToken}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Issuance Date &amp; Time:</span>
              <span className="font-semibold text-slate-800">
                {new Date(receipt.timestamp).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-slate-500 font-medium block">Custody Facility:</span>
              <span className="font-semibold text-slate-800">{receipt.custodyLocker}</span>
            </div>
          </div>

          {/* Recovered Item & Claimant Details */}
          <div className="space-y-3 text-xs">
            <div className="pb-2 border-b border-slate-200">
              <span className="text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                Reunited Property Specification
              </span>
              <div className="text-sm font-bold text-slate-900 mt-1">
                {receipt.itemTitle}
              </div>
              <div className="text-slate-600 text-[11px]">
                Category: {receipt.itemCategory} • Item ID: {receipt.itemId}
              </div>
            </div>

            <div className="pb-2 border-b border-slate-200">
              <span className="text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                Recipient / Verified Owner
              </span>
              <div className="text-sm font-bold text-slate-900 mt-1">
                {receipt.claimantName}
              </div>
              <div className="text-slate-600 text-[11px]">
                Roll No: <strong className="font-mono">{receipt.claimantRoll}</strong> • Dept: {receipt.claimantDept}
              </div>
            </div>

            <div className="pb-2 border-b border-slate-200">
              <span className="text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                Authorizing Custody Officer
              </span>
              <div className="text-sm font-bold text-slate-900 mt-1">
                {receipt.staffName}
              </div>
              <div className="text-slate-600 text-[11px]">
                Officer ID: {receipt.staffId} • Campus Custody Node 01
              </div>
            </div>
          </div>

          {/* Physical Verification Checklist */}
          <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div className="font-bold text-slate-800">Completed Verification Protocols:</div>
            <ul className="space-y-1.5 text-[11px] text-slate-700">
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

          {/* Non-official Demo disclaimer as required by prompt */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Demonstration Notice:</strong> This digital receipt is generated within the frontend demonstration of CampusLost for Easwari Engineering College. It is not an official institutional legal voucher and does not control automated hardware locks.
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-2 print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold rounded-xl shadow-sm transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
