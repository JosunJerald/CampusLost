import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ArrowUpDown,
  RotateCcw,
  PackageOpen,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCard } from '../components/ItemCard';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { ClaimModal } from '../components/ClaimModal';
import { ItemReport, ItemCategory, CampusBuilding } from '../types';
import { DEMO_SHOWCASE_ITEMS } from '../data/demoItems';
import { AnimatedCounter, staggerFast, itemFadeUp } from '../utils/motion';

export const SearchPage: React.FC = () => {
  const { items, currentUser } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 12;

  // Sync from query param
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== searchQuery) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  // Modal states
  const [selectedItemForDetails, setSelectedItemForDetails] = useState<ItemReport | null>(null);
  const [selectedItemForClaim, setSelectedItemForClaim] = useState<ItemReport | null>(null);
  const [demoNoticeItem, setDemoNoticeItem] = useState<ItemReport | null>(null);

  // Combine live database items with isolated demo showcase items (preventing duplicate IDs)
  const allDisplayItems = useMemo(() => {
    const realIds = new Set(items.map((i) => i.id));
    const isolatedDemoItems = DEMO_SHOWCASE_ITEMS.filter((demo) => !realIds.has(demo.id));
    return [...items, ...isolatedDemoItems];
  }, [items]);

  const handleInitiateClaim = (item: ItemReport) => {
    // If it's a demo item, safely intercept to guarantee no database mutations or invalid claims
    if (item.isDemo) {
      setDemoNoticeItem(item);
      return;
    }

    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent('/search')}`);
      return;
    }
    setSelectedItemForClaim(item);
  };

  // Compute counts across displayed directory items
  const totalCount = allDisplayItems.length;
  const lostCount = allDisplayItems.filter((i) => i.type === 'lost').length;
  const foundCount = allDisplayItems.filter((i) => i.type === 'found').length;

  // Filter items
  const filteredItems = useMemo(() => {
    return allDisplayItems
      .filter((item) => {
        // Type filter
        if (typeFilter !== 'all' && item.type !== typeFilter) return false;

        // Keyword query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchCat = item.category.toLowerCase().includes(q);
          const matchLoc = item.building.toLowerCase().includes(q) || item.specificLocation.toLowerCase().includes(q);
          const matchBrand = item.brand ? item.brand.toLowerCase().includes(q) : false;
          const matchId = item.id.toLowerCase().includes(q);

          if (!matchTitle && !matchDesc && !matchCat && !matchLoc && !matchBrand && !matchId) {
            return false;
          }
        }

        // Category filter
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;

        // Building filter
        if (buildingFilter !== 'all' && item.building !== buildingFilter) return false;

        // Status filter
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;

        // Date filter
        if (dateFilter !== 'all') {
          const itemDate = new Date(item.date).getTime();
          const now = new Date().getTime();
          const dayMs = 24 * 60 * 60 * 1000;

          if (dateFilter === '24h' && now - itemDate > 1 * dayMs) return false;
          if (dateFilter === '7d' && now - itemDate > 7 * dayMs) return false;
          if (dateFilter === '30d' && now - itemDate > 30 * dayMs) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'oldest') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [allDisplayItems, searchQuery, typeFilter, categoryFilter, buildingFilter, dateFilter, statusFilter, sortBy]);

  // Paginated items
  const paginatedItems = filteredItems.slice(0, page * itemsPerPage);
  const hasMore = paginatedItems.length < filteredItems.length;

  const handleClearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setBuildingFilter('all');
    setDateFilter('all');
    setStatusFilter('all');
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    buildingFilter !== 'all' ||
    dateFilter !== 'all' ||
    statusFilter !== 'all';

  const categories: ItemCategory[] = [
    'Scientific Calculators & Electronics',
    'College ID Cards & Wallets',
    'Keys & Vehicle Access',
    'Audio Gear & Earbuds',
    'Textbooks & Laboratory Manuals',
    'Bags, Umbrellas & Bottles',
    'Watches & Jewelry',
    'Sports Equipment',
    'Other Belongings',
  ];

  const buildings: CampusBuilding[] = [
    'Admin Block (Room 104 Custody Office)',
    'Mechanical Engineering Block',
    'ECE / EEE Complex',
    'Central Library & Research Hall',
    'Central Computing Facility (CCF)',
    'Civil & Architecture Block',
    'Auditorium 1 & 2',
    'Boys Hostel / Girls Hostel',
    'Main Sports Ground & Canteen',
    'Campus Bus Bay & Parking',
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* FILTER PANEL */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
              Campus Property Directory
            </h1>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
              Live physical records maintained under Easwari Engineering College custody procedures.
            </p>
          </div>

          {/* Type Toggle: All / Lost / Found */}
          <div className="inline-flex p-1 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full text-xs font-medium border border-black/[0.04] dark:border-white/[0.08] shrink-0">
            <button
              onClick={() => {
                setTypeFilter('all');
                setPage(1);
              }}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
              }`}
            >
              All Items ({totalCount})
            </button>
            <button
              onClick={() => {
                setTypeFilter('lost');
                setPage(1);
              }}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                typeFilter === 'lost'
                  ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
              }`}
            >
              Lost Only ({lostCount})
            </button>
            <button
              onClick={() => {
                setTypeFilter('found');
                setPage(1);
              }}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                typeFilter === 'found'
                  ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold shadow-xs'
                  : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
              }`}
            >
              In Custody ({foundCount})
            </button>
          </div>
        </div>

        {/* Live Search Input Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#86868B] dark:text-[#7A7F7A] w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search keywords, brand (Casio, Boat), room, or reference ID..."
            className="w-full h-11 pl-10 pr-10 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 rounded-full text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] transition-all outline-hidden"
          />
          {searchQuery && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] p-1 rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.05]"
            >
              <X className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </div>

        {/* Multi-Dropdown Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-medium text-[#6E6E73] dark:text-[#A6AAA6] mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl px-2.5 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden transition-colors cursor-pointer"
            >
              <option value="all" className="dark:bg-[#202321]">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c} className="dark:bg-[#202321]">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Building / Zone */}
          <div>
            <label className="block text-[11px] font-medium text-[#6E6E73] dark:text-[#A6AAA6] mb-1">
              Campus Building / Zone
            </label>
            <select
              value={buildingFilter}
              onChange={(e) => {
                setBuildingFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl px-2.5 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden transition-colors cursor-pointer"
            >
              <option value="all" className="dark:bg-[#202321]">All Campus Locations</option>
              {buildings.map((b) => (
                <option key={b} value={b} className="dark:bg-[#202321]">
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Date Window */}
          <div>
            <label className="block text-[11px] font-medium text-[#6E6E73] dark:text-[#A6AAA6] mb-1">
              Timeframe
            </label>
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl px-2.5 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden transition-colors cursor-pointer"
            >
              <option value="all" className="dark:bg-[#202321]">All Dates</option>
              <option value="24h" className="dark:bg-[#202321]">Past 24 Hours</option>
              <option value="7d" className="dark:bg-[#202321]">Past 7 Days</option>
              <option value="30d" className="dark:bg-[#202321]">Past 30 Days</option>
            </select>
          </div>

          {/* Custody Status */}
          <div>
            <label className="block text-[11px] font-medium text-[#6E6E73] dark:text-[#A6AAA6] mb-1">
              Custody Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl px-2.5 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden transition-colors cursor-pointer"
            >
              <option value="all" className="dark:bg-[#202321]">All Active Statuses</option>
              <option value="in_custody" className="dark:bg-[#202321]">In Campus Custody</option>
              <option value="awaiting_intake" className="dark:bg-[#202321]">Awaiting Intake</option>
              <option value="potential_match" className="dark:bg-[#202321]">Potential Match Found</option>
              <option value="claim_pending" className="dark:bg-[#202321]">Claim Pending</option>
              <option value="ready_for_pickup" className="dark:bg-[#202321]">Ready for Pickup</option>
              <option value="reported" className="dark:bg-[#202321]">Reported Lost</option>
              <option value="returned" className="dark:bg-[#202321]">Returned / Resolved</option>
            </select>
          </div>
        </div>

        {/* Filter bar summary & clear button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] text-xs">
          <div className="flex items-center gap-2 text-[#6E6E73] dark:text-[#A6AAA6]">
            <span>
              Showing <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold"><AnimatedCounter value={filteredItems.length} /></strong> matching item
              {filteredItems.length === 1 ? '' : 's'}
            </span>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="text-[#2D5A43] dark:text-[#8BB79A] hover:underline font-medium flex items-center gap-1 ml-2 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[#6E6E73] dark:text-[#A6AAA6] flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3 text-[#2D5A43] dark:text-[#8BB79A]" /> Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-8 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-lg px-2 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] font-medium focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden cursor-pointer"
            >
              <option value="newest" className="dark:bg-[#202321]">Recently Reported</option>
              <option value="oldest" className="dark:bg-[#202321]">Oldest First</option>
              <option value="title" className="dark:bg-[#202321]">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* ITEMS REPOSITORY GRID */}
      {filteredItems.length === 0 ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-12 text-center space-y-4 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)]"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] text-[#86868B] dark:text-[#A6AAA6] flex items-center justify-center mx-auto">
            <PackageOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-base text-[#1D1D1F] dark:text-[#F5F5F2]">No matching items found</h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] max-w-md mx-auto">
              We couldn't find any items matching your active search terms. Try adjusting your filters or submit a new report.
            </p>
          </div>
          {hasActiveFilters && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleClearFilters}
              className="px-5 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full shadow-xs transition-colors cursor-pointer"
            >
              Reset Filters
            </motion.button>
          )}
        </motion.section>
      ) : (
        <section className="space-y-6">
          <motion.div
            variants={staggerFast}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {paginatedItems.map((item) => (
              <motion.div key={item.id} variants={itemFadeUp}>
                <ItemCard
                  item={item}
                  onClaim={(item) => handleInitiateClaim(item)}
                  onViewDetails={(item) => setSelectedItemForDetails(item)}
                  onFoundAction={(item) => setSelectedItemForDetails(item)}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Load More Pagination */}
          {hasMore && (
            <div className="text-center pt-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setPage((p) => p + 1)}
                className="px-6 py-2.5 bg-white dark:bg-[#202321] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] text-[#1D1D1F] dark:text-[#F5F5F2] border border-black/[0.08] dark:border-white/[0.08] font-medium text-xs rounded-full transition-all shadow-xs cursor-pointer"
              >
                Load More Items ({filteredItems.length - paginatedItems.length} remaining)
              </motion.button>
            </div>
          )}
        </section>
      )}

      {/* Modals */}
      <ItemDetailModal
        item={selectedItemForDetails}
        isOpen={!!selectedItemForDetails}
        onClose={() => setSelectedItemForDetails(null)}
        onInitiateClaim={(item) => {
          setSelectedItemForDetails(null);
          handleInitiateClaim(item);
        }}
      />

      <ClaimModal
        item={selectedItemForClaim}
        isOpen={!!selectedItemForClaim}
        onClose={() => setSelectedItemForClaim(null)}
        onSuccess={() => {}}
      />

      {/* Demo Showcase Claim Notice Dialog */}
      <AnimatePresence>
        {demoNoticeItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-md"
              onClick={() => setDemoNoticeItem(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 bg-white dark:bg-[#202321] border border-black/[0.08] dark:border-white/[0.08] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.12)] space-y-4 text-[#1D1D1F] dark:text-[#F5F5F2]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Sample Showcase Item</h3>
                    <p className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">CampusLost Interactive Demo</p>
                  </div>
                </div>
                <button
                  onClick={() => setDemoNoticeItem(null)}
                  className="p-1.5 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2] rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <p className="text-[#1D1D1F] dark:text-[#F5F5F2] font-medium">
                  &ldquo;{demoNoticeItem.title}&rdquo; is a demonstration sample card.
                </p>
                <p className="text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                  In live campus custody mode, clicking &ldquo;Claim Item&rdquo; prompts for confidential physical proof (such as serial numbers, stickers, or unique markings) and routes to Admin Block Room 104 staff for verification. No database changes or claims are initiated for sample items.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => {
                    const item = demoNoticeItem;
                    setDemoNoticeItem(null);
                    setSelectedItemForDetails(item);
                  }}
                  className="px-4 py-2 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full transition-colors border border-black/[0.04] dark:border-white/[0.06] cursor-pointer"
                >
                  View Sample Details
                </button>
                <button
                  onClick={() => setDemoNoticeItem(null)}
                  className="px-4 py-2 bg-[#1D1D1F] dark:bg-[#F5F5F2] hover:bg-[#333336] dark:hover:bg-white text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
