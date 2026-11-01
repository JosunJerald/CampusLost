import React from 'react';
import { Printer, X, ShieldCheck, CheckCircle2, Award, Calendar, MapPin, Hash } from 'lucide-react';

interface CustodyReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  claim: {
    ticketCode: string;
    itemTitle: string;
    claimantName: string;
    studentId?: string;
    verificationToken: string;
    handoverDate?: string;
    officerName?: string;
    facility?: string;
    locker?: string;
  };
}

export const CustodyReceiptModal: React.FC<CustodyReceiptModalProps> = ({ isOpen, onClose, claim }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  // Construct verification payload embedded in the QR Code
  const qrData = encodeURIComponent(
    `EASWARI ENGINEERING COLLEGE - CUSTODY CLEARANCE\nRef: ${claim.ticketCode}\nToken: ${claim.verificationToken}\nClaimant: ${claim.claimantName}\nStatus: VERIFIED & RETURNED`
  );
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${qrData}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 dark:bg-black/60 backdrop-blur-md">
      {/* Print stylesheet to isolate and format the certificate on physical paper */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-custody-voucher, #printable-custody-voucher * {
            visibility: visible;
          }
          #printable-custody-voucher {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 24px;
            background: white !important;
            box-shadow: none !important;
            border: 1px solid #1D1D1F !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="relative w-full max-w-2xl bg-white dark:bg-[#202321] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.12)] overflow-hidden border border-black/[0.08] dark:border-white/[0.08]">
        {/* Top Control Bar (Hidden during print) */}
        <div className="no-print flex items-center justify-between px-6 py-3.5 bg-[#1D1D1F] dark:bg-[#171918] text-white border-b border-transparent dark:border-white/[0.08]">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Award className="w-4 h-4 text-[#D1E4D8] dark:text-[#8BB79A]" />
            <span>Digital Custody Voucher</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2D5A43] dark:bg-[#8BB79A] hover:bg-[#234634] dark:hover:bg-[#78A487] text-white dark:text-[#171918] text-xs font-semibold rounded-full transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#86868B] dark:text-[#A6AAA6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Body */}
        <div id="printable-custody-voucher" className="p-7 sm:p-8 space-y-6 bg-white dark:bg-[#1A1D1B] text-[#1D1D1F] dark:text-[#F5F5F2]">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-black/[0.08] dark:border-white/[0.08] pb-5">
            <div>
              <div className="text-[10px] font-semibold tracking-widest uppercase text-[#2D5A43] dark:text-[#8BB79A]">
                Easwari Engineering College · Campus Safety Division
              </div>
              <h1 className="text-xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] uppercase tracking-tight mt-0.5">
                Physical Custody Clearance Certificate
              </h1>
              <p className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-mono mt-0.5">
                Chain of Custody Protocol · Ref: {claim.ticketCode}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#1D1D1F] dark:bg-[#292D2A] text-white dark:text-[#8BB79A] border border-transparent dark:border-white/[0.08] flex items-center justify-center font-bold text-sm">
              EEC
            </div>
          </div>

          {/* Certificate Stamp & Status */}
          <div className="p-4 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#2B5238] rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
              <div>
                <div className="text-xs font-semibold uppercase text-[#204633] dark:text-[#8BB79A]">
                  Item Officially Released to Verified Claimant
                </div>
                <div className="text-[11px] text-[#527461] dark:text-[#A8C7B3]">
                  Multi-factor proof validated; locker inventory cleared.
                </div>
              </div>
            </div>
            <span className="px-3 py-1 bg-[#2D5A43] dark:bg-[#8BB79A] text-white dark:text-[#171918] font-mono font-bold text-xs rounded-full">
              STATUS: RETURNED
            </span>
          </div>

          {/* Core Grid: Details + QR Code */}
          <div className="grid grid-cols-3 gap-6 items-center">
            <div className="col-span-2 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl border border-black/[0.04] dark:border-white/[0.06]">
                  <div className="text-[10px] font-semibold text-[#86868B] dark:text-[#A6AAA6] uppercase">Released Property</div>
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm mt-0.5">{claim.itemTitle}</div>
                </div>

                <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl border border-black/[0.04] dark:border-white/[0.06]">
                  <div className="text-[10px] font-semibold text-[#86868B] dark:text-[#A6AAA6] uppercase">Claimant Recipient</div>
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-sm mt-0.5">{claim.claimantName}</div>
                  <div className="text-[11px] font-mono text-[#86868B] dark:text-[#A6AAA6]">{claim.studentId || 'Verified RFID Holder'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl border border-black/[0.04] dark:border-white/[0.06]">
                  <div className="text-[10px] font-semibold text-[#86868B] dark:text-[#A6AAA6] uppercase">Security Token</div>
                  <div className="font-mono font-bold text-[#2D5A43] dark:text-[#8BB79A] text-sm mt-0.5">{claim.verificationToken}</div>
                </div>

                <div className="p-3 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl border border-black/[0.04] dark:border-white/[0.06]">
                  <div className="text-[10px] font-semibold text-[#86868B] dark:text-[#A6AAA6] uppercase">Authorizing Custodian</div>
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] text-xs mt-0.5">{claim.officerName || 'P. Sundaram (EEC-SEC-404)'}</div>
                  <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">Admin Block Room 104</div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-[11px] text-[#86868B] dark:text-[#A6AAA6] pt-1 font-mono">
                <span>Date: {claim.handoverDate || new Date().toLocaleString()}</span>
                <span>•</span>
                <span>Locker: {claim.locker || 'Locker #14B'}</span>
              </div>
            </div>

            {/* QR Code Validation Box */}
            <div className="col-span-1 flex flex-col items-center justify-center p-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] rounded-2xl text-center">
              <img
                src={qrUrl}
                alt="Verification QR Code"
                className="w-24 h-24 object-contain border border-black/[0.06] rounded-lg bg-white p-1"
              />
              <span className="text-[9px] font-mono text-[#86868B] dark:text-[#A6AAA6] uppercase mt-2">
                Scan to Verify Chain of Custody
              </span>
            </div>
          </div>

          {/* Footer Signatures */}
          <div className="pt-6 border-t border-black/[0.08] dark:border-white/[0.08] grid grid-cols-2 gap-8 text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
            <div>
              <div className="h-9 border-b border-dashed border-black/[0.2] dark:border-white/[0.2]"></div>
              <div className="mt-1 font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Claimant Student Signature</div>
            </div>
            <div>
              <div className="h-9 border-b border-dashed border-black/[0.2] dark:border-white/[0.2] flex items-end">
                <span className="font-mono text-[10px] text-[#2D5A43] dark:text-[#8BB79A] font-semibold">DIGITALLY AUTHORIZED BY JAVA CORE</span>
              </div>
              <div className="mt-1 font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Security Custodian Signature / Stamp</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
