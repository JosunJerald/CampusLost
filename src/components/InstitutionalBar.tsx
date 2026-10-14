import React from 'react';
import { Clock, Phone, AlertCircle, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const InstitutionalBar: React.FC = () => {
  const { bannerNotice, setBannerNotice, resetAllData } = useApp();

  return (
    <div>
      {bannerNotice && (
        <div className="bg-primary text-white text-xs py-1 px-4 flex items-center justify-between transition-all">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{bannerNotice}</span>
          </div>
          <button
            onClick={() => setBannerNotice(null)}
            className="text-white/80 hover:text-white underline text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      <aside
        aria-label="Campus Custody Notice"
        className="bg-surface-container-high border-b border-outline-variant/60 px-4 md:px-8 py-1.5 flex flex-wrap items-center justify-between text-xs text-on-surface-variant"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold text-primary">Easwari Engineering College</span>
            <span className="text-outline">|</span>
            <span className="text-on-surface">Campus Custody Office Active: Admin Block Ground Floor Room 104</span>
          </div>
          <span className="hidden lg:inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded border border-outline-variant/60 text-secondary font-medium">
            <Clock className="w-3 h-3 text-secondary" /> Operating Hours: 08:30 AM – 05:00 PM IST
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            className="hover:text-primary transition-colors flex items-center gap-1 font-medium"
            href="tel:+914443923000"
          >
            <Phone className="w-3 h-3 text-primary" /> Security Desk: Ext 404
          </a>
          <span className="text-outline-variant">|</span>
          <span className="hidden sm:inline text-on-surface-variant font-mono text-[11px]">
            Node: EEC-CHN-CUSTODY-01
          </span>
          <span className="text-outline-variant">|</span>
          <button
            onClick={resetAllData}
            title="Reset demonstration data to default state"
            className="flex items-center gap-1 text-[11px] text-primary hover:text-primary-container font-semibold hover:underline"
          >
            <RefreshCw className="w-3 h-3" /> Reset Demo Data
          </button>
        </div>
      </aside>
    </div>
  );
};
