import React from 'react';
import { motion } from 'framer-motion';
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
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.22, ease: 'easeOut' } }}
      className="bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between group relative"
    >
      <div className="space-y-3">
        {/* Top bar with badge and timestamp */}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={item.status} size="sm" />
          <span className="text-[11px] text-[#64748B] flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-[#2563EB]" />
            {item.date}
          </span>
        </div>

        {/* Media or icon block */}
        <div className="flex items-start gap-3">
          {item.imageUrl ? (
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-[#E2E8F0]">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 flex items-center justify-center shrink-0 group-hover:bg-[#2563EB] group-hover:text-white transition-colors duration-200">
              {getCategoryIcon(item.category)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#2563EB] tracking-wide truncate">
              {item.category}
            </div>
            <h3
              onClick={() => onViewDetails && onViewDetails(item)}
              className="font-bold text-sm text-[#0F172A] group-hover:text-[#2563EB] transition-colors cursor-pointer line-clamp-1"
              title={item.title}
            >
              {item.title}
            </h3>
            {item.brand && (
              <span className="text-[10px] text-[#64748B] font-medium">Brand: {item.brand}</span>
            )}
          </div>
        </div>

        {/* Location & description */}
        <div className="space-y-1.5 text-xs text-[#64748B]">
          <div className="flex items-center gap-1 text-[#0F172A] font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span className="truncate">{item.building}</span>
          </div>
          <p className="line-clamp-2 text-[11px] leading-relaxed text-[#64748B]">
            {item.description}
          </p>
        </div>

        {/* Confidential privacy notice */}
        <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-[#64748B] flex items-center gap-1.5 border border-[#E2E8F0]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          <span className="truncate">Identifying marks protected under Privacy Guard.</span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="pt-3.5 mt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[#64748B] font-semibold bg-slate-100 px-2 py-0.5 rounded border border-[#E2E8F0]">
          {item.custodyLocker ? item.custodyLocker : item.id}
        </span>

        <div className="flex items-center gap-2">
          {item.type === 'found' ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => (onClaim ? onClaim(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Claim Item
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => (onFoundAction ? onFoundAction(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#1E40AF] border border-blue-200 text-xs font-semibold rounded-xl transition-colors"
            >
              I Found This
            </motion.button>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onViewDetails && onViewDetails(item)}
            className="px-2.5 py-1.5 border border-[#E2E8F0] hover:bg-slate-50 text-[#0F172A] text-xs font-medium rounded-xl transition-colors bg-white shadow-xs"
            title="View details"
          >
            Details
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
