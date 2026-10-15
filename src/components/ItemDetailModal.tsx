import React from 'react';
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

  // Calculate potential matches if item exists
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
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 380 }}
            className="relative z-10 bg-white border border-[#E2E8F0] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <StatusBadge status={item.status} />
                  <span className="text-xs font-mono font-medium text-[#64748B] bg-slate-100 px-2 py-0.5 rounded border border-[#E2E8F0]">
                    Ref #{item.id}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] font-semibold uppercase">
                    {item.type} Report
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#0F172A]">{item.title}</h2>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className="p-1.5 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Media if available */}
            {item.imageUrl && (
              <div className="w-full h-56 rounded-2xl overflow-hidden bg-slate-100 border border-[#E2E8F0]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Core Spec Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-[#E2E8F0] space-y-1">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1 font-semibold">
                  <Building className="w-3.5 h-3.5 text-[#2563EB]" /> Campus Facility
                </div>
                <div className="font-bold text-sm text-[#0F172A]">{item.building}</div>
                <div className="text-[#64748B] text-[11px]">Specific: {item.specificLocation}</div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-[#E2E8F0] space-y-1">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[#2563EB]" /> Date &amp; Time Window
                </div>
                <div className="font-bold text-sm text-[#0F172A]">{item.date}</div>
                <div className="text-[#64748B] text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {item.timeWindow}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-[#E2E8F0] space-y-1">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1 font-semibold">
                  <Tag className="w-3.5 h-3.5 text-[#2563EB]" /> Category &amp; Taxonomy
                </div>
                <div className="font-bold text-sm text-[#0F172A]">{item.category}</div>
                {item.brand && (
                  <div className="text-[#64748B] text-[11px]">Brand: {item.brand}</div>
                )}
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-[#E2E8F0] space-y-1">
                <div className="text-[11px] text-[#64748B] flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Custody Physical State
                </div>
                <div className="font-bold text-sm text-[#0F172A]">
                  {item.custodyLocker ? item.custodyLocker : item.isHandedToStaff ? 'Admin Block 104' : 'With Reporter'}
                </div>
                <div className="text-emerald-700 text-[11px] font-medium">Chain of custody recorded</div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5 text-xs">
              <h3 className="font-bold text-[#0F172A]">Public Item Description:</h3>
              <p className="p-4 bg-slate-50 rounded-2xl border border-[#E2E8F0] text-[#0F172A] leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Smart Match recommendation teaser */}
            {potentialMatches.length > 0 && (
              <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
                    <Sparkles className="w-4 h-4 text-[#2563EB]" />
                    <span>Algorithmic Correlation ({potentialMatches.length} Candidate Matches)</span>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      navigate('/smart-match');
                    }}
                    className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1"
                  >
                    View in Smart Match Center <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Our correlation engine found high compatibility with existing reports based on category, building, and timestamps.
                </p>
              </div>
            )}

            {/* Reporter info (masked for privacy) */}
            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs text-[#64748B]">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#2563EB]" /> Logged by: {item.reporterName} ({item.reporterRole})
              </span>
              <span className="font-mono text-[11px]">Logged on: {new Date(item.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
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
                  className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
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
                  className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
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
