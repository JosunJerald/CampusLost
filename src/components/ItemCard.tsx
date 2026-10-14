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
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div className="space-y-3">
        {/* Top bar with badge and timestamp */}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={item.status} size="sm" />
          <span className="text-[11px] text-outline flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.date}
          </span>
        </div>

        {/* Media or icon block */}
        <div className="flex items-start gap-3">
          {item.imageUrl ? (
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-surface-container-low shrink-0 border border-outline-variant/60">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-surface-container text-primary flex items-center justify-center shrink-0">
              {getCategoryIcon(item.category)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-secondary truncate">
              {item.category}
            </div>
            <h3
              onClick={() => onViewDetails && onViewDetails(item)}
              className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors cursor-pointer line-clamp-1"
              title={item.title}
            >
              {item.title}
            </h3>
            {item.brand && (
              <span className="text-[10px] text-outline font-medium">Brand: {item.brand}</span>
            )}
          </div>
        </div>

        {/* Location & description */}
        <div className="space-y-1.5 text-xs text-on-surface-variant">
          <div className="flex items-center gap-1 text-on-surface font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-outline shrink-0" />
            <span className="truncate">{item.building}</span>
          </div>
          <p className="line-clamp-2 text-[11px] leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Confidential privacy notice */}
        <div className="p-2 bg-surface-container-low rounded-xl text-[11px] text-outline flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-secondary shrink-0" />
          <span className="truncate">Identifying marks protected under Privacy Guard.</span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="pt-3.5 mt-3.5 border-t border-outline-variant/60 flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-outline font-medium">
          {item.custodyLocker ? item.custodyLocker : item.id}
        </span>

        <div className="flex items-center gap-2">
          {item.type === 'found' ? (
            <button
              onClick={() => (onClaim ? onClaim(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              Claim Item
            </button>
          ) : (
            <button
              onClick={() => (onFoundAction ? onFoundAction(item) : onViewDetails && onViewDetails(item))}
              className="px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-primary text-xs font-semibold rounded-xl transition-all"
            >
              I Found This
            </button>
          )}

          <button
            onClick={() => onViewDetails && onViewDetails(item)}
            className="px-2.5 py-1.5 border border-outline-variant hover:bg-surface-container text-on-surface text-xs rounded-xl transition-all"
            title="View details"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};
