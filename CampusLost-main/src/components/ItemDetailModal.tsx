import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  ShieldCheck,
  Tag,
  Building,
  Sparkles,
  ArrowRight,
  User,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { ItemReport } from '../types';
import { StatusBadge } from './StatusBadge';
import { useApp } from '../context/AppContext';
import { findMatchesForItem } from '../utils/matchingAlgorithm';
import { useNavigate } from 'react-router-dom';

interface ItemDetailModalProps {
  item: ItemReport | null;
  isOpen: boolean;
  onClose: () => void;
  onInitiateClaim?: (item: ItemReport) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onInitiateClaim,
}) => {
  const { items } = useApp();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  // Reset image error state whenever item changes
  React.useEffect(() => {
    setImageError(false);
  }, [item?.id]);

  const potentialMatches = item ? findMatchesForItem(item, items, 55) : [];

  return (
    <AnimatePresence>
      {isOpen && item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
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
            className="relative z-10 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.12)] space-y-6 my-8 max-h-[90vh] overflow-y-auto text-[#1D1D1F] dark:text-[#F5F5F2]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <StatusBadge status={item.status} />
                  <span className="text-xs font-mono text-[#6E6E73] dark:text-[#A6AAA6] bg-[#F5F5F7] dark:bg-[#292D2A] px-2 py-0.5 rounded-md border border-black/[0.04] dark:border-white/[0.06]">
                    Ref #{item.id}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] font-semibold border border-[#D1E2D7] dark:border-[#8BB79A]/20 uppercase tracking-wide">
                    {item.type} Report
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">{item.title}</h2>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className="p-1.5 rounded-full text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* High-Resolution Media Section */}
            {item.imageUrl && (
              <div className="space-y-2">
                <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] group">
                  {!imageError ? (
                    <>
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onError={() => setImageError(true)}
                        className="w-full h-full object-contain"
                      />
                      <a
                        href={item.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute bottom-3 right-3 px-3 py-1.5 bg-white/90 dark:bg-[#202321]/90 hover:bg-white dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full shadow-xs border border-black/[0.08] dark:border-white/[0.08] flex items-center gap-1.5 backdrop-blur-md transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                        <span>View Original</span>
                      </a>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center text-[#86868B] dark:text-[#A6AAA6]">
                      <ImageIcon className="w-10 h-10 text-[#86868B] dark:text-[#A6AAA6]" />
                      <p className="text-xs">
                        This image preview cannot be displayed directly.
                      </p>
                      <a
                        href={item.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A] hover:underline flex items-center gap-1"
                      >
                        Download / View File <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Core Spec Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1">
                <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 font-medium">
                  <Building className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Campus Facility
                </div>
                <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{item.building}</div>
                <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px]">Specific: {item.specificLocation}</div>
              </div>

              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1">
                <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Date &amp; Time Window
                </div>
                <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{item.date}</div>
                <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {item.timeWindow}
                </div>
              </div>

              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1">
                <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 font-medium">
                  <Tag className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Category
                </div>
                <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">{item.category}</div>
                {item.brand && (
                  <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px]">Brand: {item.brand}</div>
                )}
              </div>

              <div className="p-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1">
                <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Custody Physical State
                </div>
                <div className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
                  {item.custodyLocker ? item.custodyLocker : item.isHandedToStaff ? 'Admin Block 104' : 'With Reporter'}
                </div>
                <div className="text-[#2D5A43] dark:text-[#8BB79A] text-[11px] font-medium">Chain of custody recorded</div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5 text-xs">
              <h3 className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Public Item Description</h3>
              <p className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.06] text-[#1D1D1F] dark:text-[#F5F5F2] leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Smart Match recommendation teaser */}
            {potentialMatches.length > 0 && (
              <div className="p-4 bg-[#EAF2ED]/70 dark:bg-[#1E3325]/70 border border-[#D1E2D7] dark:border-[#8BB79A]/20 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
                    <Sparkles className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
                    <span>Algorithmic Correlation ({potentialMatches.length} Candidate Matches)</span>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      navigate('/smart-match');
                    }}
                    className="text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    View in Match Center <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
                  Compatibility computed across category taxonomy, campus building proximity, and timeframe.
                </p>
              </div>
            )}

            {/* Reporter info */}
            <div className="flex items-center justify-between pt-2 border-t border-black/[0.06] dark:border-white/[0.08] text-xs text-[#86868B] dark:text-[#A6AAA6]">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A6AAA6]" /> Logged by: {item.reporterName} ({item.reporterRole})
              </span>
              <span className="font-mono text-[11px]">Logged on: {new Date(item.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-black/[0.08] dark:border-white/[0.08] rounded-full text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
              >
                Close
              </button>

              {item.type === 'found' && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onClose();
                    if (onInitiateClaim) onInitiateClaim(item);
                  }}
                  className="px-5 py-2 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  Initiate Ownership Claim
                </motion.button>
              )}

              {item.type === 'lost' && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onClose();
                    navigate(`/report?mode=found&prefill=${encodeURIComponent(item.title)}`);
                  }}
                  className="px-5 py-2 bg-[#2D5A43] dark:bg-[#8BB79A] hover:bg-[#234634] dark:hover:bg-[#78A487] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  I Found This Item
                </motion.button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
