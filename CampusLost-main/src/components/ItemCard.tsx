import React, { useState } from 'react';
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
  const [imageError, setImageError] = useState(false);

  const getCategoryIcon = (category: ItemCategory) => {
    switch (category) {
      case 'Scientific Calculators & Electronics':
        return <Calculator className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'College ID Cards & Wallets':
        return <CreditCard className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Keys & Vehicle Access':
        return <Key className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Audio Gear & Earbuds':
        return <Headphones className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Textbooks & Laboratory Manuals':
        return <BookOpen className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Bags, Umbrellas & Bottles':
        return <ShoppingBag className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Watches & Jewelry':
        return <Watch className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      case 'Sports Equipment':
        return <Trophy className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
      default:
        return <Package className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />;
    }
  };

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
      className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.14] rounded-2xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.04)] dark:shadow-none transition-all duration-200 flex flex-col justify-between group relative overflow-hidden h-full"
    >
      <div className="space-y-3.5">
        {/* Top bar with badge and timestamp */}
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={item.status} size="sm" />
          <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-[#86868B] dark:text-[#A6AAA6]" />
            {item.date}
          </span>
        </div>

        {/* Media Banner or Icon Header */}
        {item.imageUrl && !imageError ? (
          <div
            onClick={() => onViewDetails && onViewDetails(item)}
            className="w-full h-40 rounded-xl overflow-hidden bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] cursor-pointer relative"
          >
            <img
              src={item.imageUrl}
              alt={item.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              loading="lazy"
            />
          </div>
        ) : (
          <div className={`w-full ${item.imageUrl ? 'h-40' : 'h-24'} rounded-xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.06] flex items-center justify-center group-hover:bg-[#EAF2ED]/60 dark:group-hover:bg-[#1E3325]/40 transition-colors`}>
            {getCategoryIcon(item.category)}
          </div>
        )}

        {/* Item Title & Category */}
        <div className="space-y-1">
          <div className="text-[11px] font-medium text-[#2D5A43] dark:text-[#8BB79A] tracking-wide truncate">
            {item.category}
          </div>
          <h3
            onClick={() => onViewDetails && onViewDetails(item)}
            className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2] group-hover:text-[#2D5A43] dark:group-hover:text-[#8BB79A] transition-colors cursor-pointer line-clamp-1"
            title={item.title}
          >
            {item.title}
          </h3>
          {item.brand && (
            <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-normal block">
              Brand: {item.brand}
            </span>
          )}
        </div>

        {/* Location & description */}
        <div className="space-y-1.5 text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
          <div className="flex items-center gap-1 text-[#1D1D1F] dark:text-[#F5F5F2] font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
            <span className="truncate">{item.building}</span>
          </div>
          <p className="line-clamp-2 text-[11px] leading-relaxed text-[#6E6E73] dark:text-[#A6AAA6]">
            {item.description}
          </p>
        </div>

        {/* Confidential privacy notice */}
        <div className="p-2.5 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-xl text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] flex items-center gap-1.5 border border-black/[0.04] dark:border-white/[0.06]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
          <span className="truncate">Identifying marks secured under Privacy Guard.</span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="pt-3.5 mt-3.5 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono text-[#6E6E73] dark:text-[#A6AAA6] bg-[#F5F5F7] dark:bg-[#292D2A] px-2 py-0.5 rounded-md border border-black/[0.04] dark:border-white/[0.06]">
          {item.custodyLocker ? item.custodyLocker : item.id}
        </span>

        <div className="flex items-center gap-2">
          {item.type === 'found' ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => (onClaim ? onClaim(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
            >
              Claim Item
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => (onFoundAction ? onFoundAction(item) : onViewDetails && onViewDetails(item))}
              className="px-3.5 py-1.5 bg-[#EAF2ED] dark:bg-[#1E3325] hover:bg-[#DCECE1] dark:hover:bg-[#264432] text-[#2D5A43] dark:text-[#8BB79A] border border-[#D1E2D7] dark:border-[#8BB79A]/20 text-xs font-semibold rounded-full transition-colors cursor-pointer"
            >
              I Found This
            </motion.button>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => onViewDetails && onViewDetails(item)}
            className="px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-colors border border-black/[0.04] dark:border-white/[0.06] cursor-pointer"
            title="View details"
          >
            Details
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
