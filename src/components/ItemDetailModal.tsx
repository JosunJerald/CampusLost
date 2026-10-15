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
    <div className="fixed inset-0 z-50 bg-[#0B1020]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#151D32] border border-[#29324C] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#29324C]">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <StatusBadge status={item.status} />
              <span className="text-xs font-mono font-medium text-[#A7B2CE] bg-[#1B2540] px-2 py-0.5 rounded border border-[#29324C]">
                Ref #{item.id}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#C4B5FD] font-semibold uppercase">
                {item.type} Report
              </span>
            </div>
            <h2 className="text-xl font-bold text-[#F5F7FF]">{item.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#A7B2CE] hover:text-[#F5F7FF] hover:bg-[#1B2540] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media if available */}
        {item.imageUrl && (
          <div className="w-full h-56 rounded-2xl overflow-hidden bg-[#1B2540] border border-[#29324C]">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Specifications grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
          <div className="bg-[#1B2540] border border-[#29324C] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#22D3EE] font-medium">
              <Tag className="w-3.5 h-3.5" /> Category &amp; Subcategory
            </div>
            <div className="font-semibold text-[#F5F7FF]">{item.category}</div>
            {item.subcategory && (
              <div className="text-[#A7B2CE] text-[11px]">{item.subcategory}</div>
            )}
          </div>

          <div className="bg-[#1B2540] border border-[#29324C] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#22D3EE] font-medium">
              <Building className="w-3.5 h-3.5" /> Campus Facility
            </div>
            <div className="font-semibold text-[#F5F7FF]">{item.building}</div>
            <div className="text-[#A7B2CE] text-[11px] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#22D3EE]" /> {item.specificLocation}
            </div>
          </div>

          <div className="bg-[#1B2540] border border-[#29324C] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#22D3EE] font-medium">
              <Calendar className="w-3.5 h-3.5" /> Date &amp; Time Window
            </div>
            <div className="font-semibold text-[#F5F7FF]">{item.date}</div>
            <div className="text-[#A7B2CE] text-[11px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#22D3EE]" /> {item.timeWindow}
            </div>
          </div>

          <div className="bg-[#1B2540] border border-[#29324C] p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-[#34D399] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Custody Details
            </div>
            <div className="font-semibold text-[#F5F7FF]">
              {item.custodyLocker ? item.custodyLocker : 'Pending Intake'}
            </div>
            <div className="text-[#A7B2CE] text-[11px]">
              {item.isHandedToStaff ? 'Physically received by campus staff' : 'Reported by campus member'}
            </div>
          </div>
        </div>

        {/* Public Description */}
        <div className="space-y-1.5">
          <h3 className="text-xs font-bold text-[#F5F7FF]">Public Description</h3>
          <p className="text-xs text-[#A7B2CE] leading-relaxed p-3.5 bg-[#1B2540] rounded-xl border border-[#29324C]">
            {item.description}
          </p>
        </div>

        {/* Color tags & Brand */}
        {(item.brand || item.colorTags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {item.brand && (
              <span className="px-2.5 py-1 rounded-lg bg-[#1B2540] border border-[#29324C] text-[#F5F7FF] font-medium">
                Brand: <strong className="text-[#22D3EE]">{item.brand}</strong>
              </span>
            )}
            {item.colorTags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-[#1B2540]/60 border border-[#29324C] text-[#A7B2CE] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Privacy Note: Secret evidence is never shown */}
        <div className="p-3.5 bg-[#22D3EE]/10 border border-[#22D3EE]/30 rounded-xl text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-[#22D3EE]">
            <ShieldCheck className="w-4 h-4 text-[#22D3EE]" /> Privacy &amp; Anti-Fraud Protection
          </div>
          <p className="text-[#CFFAFE] text-[11px] leading-relaxed">
            Confidential markings and ownership clues are strictly concealed from public display to prevent fraudulent claims. Legitimate claimants must provide verifying details during the claim review.
          </p>
        </div>

        {/* Potential Matches Preview if any */}
        {potentialMatches.length > 0 && (
          <div className="p-4 bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#C4B5FD] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
                {potentialMatches.length} Algorithmic Potential Match
                {potentialMatches.length > 1 ? 'es' : ''} Identified
              </span>
              <button
                onClick={() => {
                  onClose();
                  navigate('/smart-match');
                }}
                className="text-xs font-bold text-[#22D3EE] hover:underline flex items-center gap-1"
              >
                View in Smart Match Center <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-[#A7B2CE]">
              Our correlation engine found high compatibility with existing reports based on category, building, and timestamps.
            </p>
          </div>
        )}

        {/* Reporter info (masked for privacy) */}
        <div className="flex items-center justify-between pt-2 border-t border-[#29324C] text-xs text-[#A7B2CE]">
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#22D3EE]" /> Logged by: {item.reporterName} ({item.reporterRole})
          </span>
          <span className="font-mono text-[11px]">Logged on: {new Date(item.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Action buttons */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[#29324C] rounded-xl text-xs font-semibold text-[#F5F7FF] hover:bg-[#1B2540] transition-colors"
          >
            Close
          </button>

          {item.type === 'found' && (
            <button
              onClick={() => {
                onClose();
                if (onInitiateClaim) onInitiateClaim(item);
              }}
              className="px-5 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl shadow-md shadow-violet-950/40 transition-all flex items-center gap-1.5"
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
              className="px-5 py-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl shadow-md shadow-violet-950/40 transition-all flex items-center gap-1.5"
            >
              I Found This Item
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
