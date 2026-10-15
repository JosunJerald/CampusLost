import React from 'react';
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

  if (!isOpen || !item) return null;

  // Calculate potential matches
  const potentialMatches = findMatchesForItem(item, items, 55);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#E2E8F0] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-150">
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
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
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

        {/* Specifications grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="bg-slate-50 border border-[#E2E8F0] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#2563EB] font-medium">
              <Tag className="w-3.5 h-3.5" /> Category &amp; Subcategory
            </div>
            <div className="font-semibold text-[#0F172A]">{item.category}</div>
            {item.subcategory && (
              <div className="text-[#64748B] text-[11px]">{item.subcategory}</div>
            )}
          </div>

          <div className="bg-slate-50 border border-[#E2E8F0] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#2563EB] font-medium">
              <Building className="w-3.5 h-3.5" /> Campus Facility
            </div>
            <div className="font-semibold text-[#0F172A]">{item.building}</div>
            <div className="text-[#64748B] text-[11px] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#2563EB]" /> {item.specificLocation}
            </div>
          </div>

          <div className="bg-slate-50 border border-[#E2E8F0] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#2563EB] font-medium">
              <Calendar className="w-3.5 h-3.5" /> Date &amp; Time Window
            </div>
            <div className="font-semibold text-[#0F172A]">{item.date}</div>
            <div className="text-[#64748B] text-[11px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#2563EB]" /> {item.timeWindow}
            </div>
          </div>

          <div className="bg-slate-50 border border-[#E2E8F0] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#15803D] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Custody Details
            </div>
            <div className="font-semibold text-[#0F172A]">
              {item.custodyLocker ? item.custodyLocker : 'Pending Intake'}
            </div>
            <div className="text-[#64748B] text-[11px]">
              {item.isHandedToStaff ? 'Physically received by campus staff' : 'Reported by campus member'}
            </div>
          </div>
        </div>

        {/* Public Description */}
        <div className="space-y-1.5">
          <h3 className="text-xs font-bold text-[#0F172A]">Public Description</h3>
          <p className="text-xs text-[#0F172A] leading-relaxed p-3.5 bg-slate-50 rounded-xl border border-[#E2E8F0]">
            {item.description}
          </p>
        </div>

        {/* Color tags & Brand */}
        {(item.brand || item.colorTags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {item.brand && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-[#E2E8F0] text-[#0F172A] font-medium">
                Brand: <strong className="text-[#2563EB]">{item.brand}</strong>
              </span>
            )}
            {item.colorTags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-slate-100 border border-[#E2E8F0] text-[#64748B] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Privacy Note: Secret evidence is never shown */}
        <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#1E40AF]">
            <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> Privacy &amp; Anti-Fraud Protection
          </div>
          <p className="text-[#1E40AF]/90 text-[11px] leading-relaxed">
            Confidential markings and ownership clues are strictly concealed from public display to prevent fraudulent claims. Legitimate claimants must provide verifying details during the claim review.
          </p>
        </div>

        {/* Potential Matches Preview if any */}
        {potentialMatches.length > 0 && (
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#4338CA] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#4338CA]" />
                {potentialMatches.length} Algorithmic Potential Match
                {potentialMatches.length > 1 ? 'es' : ''} Identified
              </span>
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
            <button
              onClick={() => {
                onClose();
                if (onInitiateClaim) onInitiateClaim(item);
              }}
              className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              Initiate Ownership Claim
            </button>
          )}

          {item.type === 'lost' && (
            <button
              onClick={() => {
                onClose();
                navigate(`/report?mode=found&prefill=${encodeURIComponent(item.title)}`);
              }}
              className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              I Found This Item
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
