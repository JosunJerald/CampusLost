import React from 'react';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Calculator,
  CreditCard,
  Key,
  Headphones,
  BookOpen,
  ShoppingBag,
  Watch,
  Trophy,
  Package,
} from 'lucide-react';
import { ItemReport, ItemCategory } from '../types';
import { StatusBadge } from './StatusBadge';

interface ItemCardProps {
  item: ItemReport;
  onClaim?: (item: ItemReport) => void;
  onViewDetails?: (item: ItemReport) => void;
  onFoundAction?: (item: ItemReport) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onClaim,
  onViewDetails,
  onFoundAction,
}) => {
  const getCategoryIcon = (category: ItemCategory) => {
    switch (category) {
      case 'Scientific Calculators & Electronics':
        return <Calculator className="w-5 h-5" />;
      case 'College ID Cards & Wallets':
        return <CreditCard className="w-5 h-5" />;
      case 'Keys & Vehicle Access':
        return <Key className="w-5 h-5" />;
      case 'Audio Gear & Earbuds':
        return <Headphones className="w-5 h-5" />;
      case 'Textbooks & Laboratory Manuals':
        return <BookOpen className="w-5 h-5" />;
      case 'Bags, Umbrellas & Bottles':
        return <ShoppingBag className="w-5 h-5" />;
      case 'Watches & Jewelry':
        return <Watch className="w-5 h-5" />;
      case 'Sports Equipment':
        return <Trophy className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  return (
    <div className="bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 rounded-2xl p-5 shadow-lg shadow-black/20 hover:shadow-violet-950/20 transition-all duration-200 flex flex-col justify-between group">
      <div className="space-y-3">
        {/* Top bar with badge and timestamp */}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={item.status} size="sm" />
          <span className="text-[11px] text-[#A7B2CE] flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-[#22D3EE]" />
            {item.date}
          </span>
        </div>

        {/* Media or icon block */}
        <div className="flex items-start gap-3">
          {item.imageUrl ? (
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#1B2540] shrink-0 border border-[#29324C]">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-[#1B2540] text-[#22D3EE] border border-[#29324C] flex items-center justify-center shrink-0 group-hover:text-[#8B5CF6] transition-colors">
              {getCategoryIcon(item.category)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#22D3EE] tracking-wide truncate">
              {item.category}
            </div>
            <h3
              onClick={() => onViewDetails && onViewDetails(item)}
              className="font-bold text-sm text-[#F5F7FF] group-hover:text-[#8B5CF6] transition-colors cursor-pointer line-clamp-1"
              title={item.title}
            >
              {item.title}
            </h3>
            {item.brand && (
              <span className="text-[10px] text-[#A7B2CE] font-medium">Brand: {item.brand}</span>
            )}
          </div>
        </div>

        {/* Location & description */}
        <div className="space-y-1.5 text-xs text-[#A7B2CE]">
          <div className="flex items-center gap-1 text-[#F5F7FF] font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
            <span className="truncate">{item.building}</span>
          </div>
          <p className="line-clamp-2 text-[11px] leading-relaxed text-[#A7B2CE]">
            {item.description}
          </p>
        </div>

        {/* Confidential privacy notice */}
        <div className="p-2.5 bg-[#1B2540]/80 rounded-xl text-[11px] text-[#A7B2CE] flex items-center gap-1.5 border border-[#29324C]/60">
          <ShieldCheck className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
          <span className="truncate">Identifying marks protected under Privacy Guard.</span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="pt-3.5 mt-3.5 border-t border-[#29324C] flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[#A7B2CE] font-semibold bg-[#1B2540] px-2 py-0.5 rounded border border-[#29324C]">
          {item.custodyLocker ? item.custodyLocker : item.id}
        </span>

        <div className="flex items-center gap-2">
          {item.type === 'found' ? (
            <button
              onClick={() => (onClaim ? onClaim(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl shadow-md shadow-violet-950/40 hover:shadow-violet-900/60 transition-all active:scale-[0.98]"
            >
              Claim Item
            </button>
          ) : (
            <button
              onClick={() => (onFoundAction ? onFoundAction(item) : onViewDetails && onViewDetails(item))}
              className="px-3 py-1.5 bg-[#1B2540] hover:bg-[#222D4D] text-[#22D3EE] border border-[#29324C] hover:border-[#22D3EE]/40 text-xs font-semibold rounded-xl transition-all"
            >
              I Found This
            </button>
          )}

          <button
            onClick={() => onViewDetails && onViewDetails(item)}
            className="px-2.5 py-1.5 border border-[#29324C] hover:bg-[#1B2540] text-[#F5F7FF] text-xs rounded-xl transition-all"
            title="View details"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};
