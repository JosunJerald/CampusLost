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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge status={item.status} />
              <span className="text-xs font-mono font-medium text-outline">
                Ref #{item.id}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-surface-container text-primary font-semibold uppercase">
                {item.type} Report
              </span>
            </div>
            <h2 className="text-lg font-bold text-on-surface">{item.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media if available */}
        {item.imageUrl && (
          <div className="w-full h-56 rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Specifications grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-surface-container-low p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-outline font-medium">
              <Tag className="w-3.5 h-3.5" /> Category &amp; Subcategory
            </div>
            <div className="font-semibold text-on-surface">{item.category}</div>
            {item.subcategory && (
              <div className="text-on-surface-variant text-[11px]">{item.subcategory}</div>
            )}
          </div>

          <div className="bg-surface-container-low p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-outline font-medium">
              <Building className="w-3.5 h-3.5" /> Campus Facility
            </div>
            <div className="font-semibold text-on-surface">{item.building}</div>
            <div className="text-on-surface-variant text-[11px] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-outline" /> {item.specificLocation}
            </div>
          </div>

          <div className="bg-surface-container-low p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-outline font-medium">
              <Calendar className="w-3.5 h-3.5" /> Date &amp; Time Window
            </div>
            <div className="font-semibold text-on-surface">{item.date}</div>
            <div className="text-on-surface-variant text-[11px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-outline" /> {item.timeWindow}
            </div>
          </div>

          <div className="bg-surface-container-low p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-outline font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Custody Details
            </div>
            <div className="font-semibold text-on-surface">
              {item.custodyLocker ? item.custodyLocker : 'Pending Intake'}
            </div>
            <div className="text-on-surface-variant text-[11px]">
              {item.isHandedToStaff ? 'Physically received by campus staff' : 'Reported by campus member'}
            </div>
          </div>
        </div>

        {/* Public Description */}
        <div className="space-y-1">
          <h3 className="text-xs font-bold text-on-surface">Public Description</h3>
          <p className="text-xs text-on-surface-variant leading-relaxed p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/60">
            {item.description}
          </p>
        </div>

        {/* Color tags & Brand */}
        {(item.brand || item.colorTags.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {item.brand && (
              <span className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface font-medium">
                Brand: <strong>{item.brand}</strong>
              </span>
            )}
            {item.colorTags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg border border-outline-variant text-on-surface-variant font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Privacy Note: Secret evidence is never shown */}
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-blue-900">
            <ShieldCheck className="w-4 h-4 text-blue-700" /> Privacy &amp; Anti-Fraud Protection
          </div>
          <p className="text-blue-950 text-[11px] leading-relaxed">
            Confidential markings and ownership clues are strictly concealed from public display to prevent fraudulent claims. Legitimate claimants must provide verifying details during the claim review.
          </p>
        </div>

        {/* Potential Matches Preview if any */}
        {potentialMatches.length > 0 && (
          <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                {potentialMatches.length} Algorithmic Potential Match
                {potentialMatches.length > 1 ? 'es' : ''} Identified
              </span>
              <button
                onClick={() => {
                  onClose();
                  navigate('/smart-match');
                }}
                className="text-xs font-bold text-purple-800 hover:underline flex items-center gap-1"
              >
                View in Smart Match Center <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-purple-950">
              Our frontend correlation algorithm found high compatibility with existing reports based on category, building, and timestamps.
            </p>
          </div>
        )}

        {/* Reporter info (masked for privacy) */}
        <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60 text-xs text-outline">
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> Logged by: {item.reporterName} ({item.reporterRole})
          </span>
          <span>Logged on: {new Date(item.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Action buttons */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-outline-variant rounded-xl text-xs font-semibold hover:bg-surface-container transition-colors"
          >
            Close
          </button>

          {item.type === 'found' && (
            <button
              onClick={() => {
                onClose();
                if (onInitiateClaim) onInitiateClaim(item);
              }}
              className="px-5 py-2 bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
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
              className="px-5 py-2 bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              I Found This Item
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
