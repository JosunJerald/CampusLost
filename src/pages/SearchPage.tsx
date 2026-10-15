import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ArrowUpDown,
  RotateCcw,
  PackageOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCard } from '../components/ItemCard';
import { ItemDetailModal } from '../components/ItemDetailModal';
import { ClaimModal } from '../components/ClaimModal';
import { ItemReport, ItemCategory, CampusBuilding } from '../types';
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
  const itemsPerPage = 6;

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

  const handleInitiateClaim = (item: ItemReport) => {
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent('/search')}`);
      return;
    }
    setSelectedItemForClaim(item);
  };

  // Compute counts
  const totalCount = items.length;
  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;

  // Filter items
  const filteredItems = useMemo(() => {
    return items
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
  }, [items, searchQuery, typeFilter, categoryFilter, buildingFilter, dateFilter, statusFilter, sortBy]);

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
    <div className="space-y-6 pb-12">
      {/* FILTER PANEL */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
              Browse Active Campus Repository
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Live physical inventory managed under Easwari Engineering College Campus Custody protocol.
            </p>
          </div>

          {/* Type Toggle: All / Lost / Found */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-semibold border border-[#E2E8F0] shrink-0 relative">
            <button
              onClick={() => {
                setTypeFilter('all');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-all relative ${
                typeFilter === 'all'
                  ? 'bg-[#2563EB] text-white font-bold shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              All Items ({totalCount})
            </button>
            <button
              onClick={() => {
                setTypeFilter('lost');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-all relative ${
                typeFilter === 'lost'
                  ? 'bg-[#2563EB] text-white font-bold shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Lost Only ({lostCount})
            </button>
            <button
              onClick={() => {
                setTypeFilter('found');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg transition-all relative ${
                typeFilter === 'found'
                  ? 'bg-[#2563EB] text-white font-bold shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Found &amp; In Custody ({foundCount})
            </button>
          </div>
        </div>

        {/* Live Search Input Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search keywords, item title, brand (e.g. Casio, Boat), room, or reference ID..."
            className="w-full h-11 pl-10 pr-10 bg-slate-50 border border-[#E2E8F0] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] transition-all outline-hidden"
          />
          {searchQuery && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}
        </div>

        {/* Multi-Dropdown Filter Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Item Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-slate-50 border border-[#E2E8F0] rounded-xl px-2.5 text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] outline-hidden transition-colors"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Building / Zone */}
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Campus Building / Zone
            </label>
            <select
              value={buildingFilter}
              onChange={(e) => {
                setBuildingFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-slate-50 border border-[#E2E8F0] rounded-xl px-2.5 text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] outline-hidden transition-colors"
            >
              <option value="all">All Campus Locations</option>
              {buildings.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Date Window */}
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Reported Date Window
            </label>
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-slate-50 border border-[#E2E8F0] rounded-xl px-2.5 text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] outline-hidden transition-colors"
            >
              <option value="all">All Dates</option>
              <option value="24h">Past 24 Hours</option>
              <option value="7d">Past 7 Days</option>
              <option value="30d">Past 30 Days</option>
            </select>
          </div>

          {/* Custody Status */}
          <div>
            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
              Custody Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full h-9 bg-slate-50 border border-[#E2E8F0] rounded-xl px-2.5 text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] outline-hidden transition-colors"
            >
              <option value="all">All Active Statuses</option>
              <option value="in_custody">In Campus Custody</option>
              <option value="awaiting_intake">Awaiting Intake</option>
              <option value="potential_match">Potential Match Found</option>
              <option value="claim_pending">Claim Pending</option>
              <option value="ready_for_pickup">Ready for Pickup</option>
              <option value="reported">Reported Lost</option>
              <option value="returned">Returned / Resolved</option>
            </select>
          </div>
        </div>

        {/* Filter bar summary & clear button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0] text-xs">
          <div className="flex items-center gap-2 text-[#64748B]">
            <span>
              Showing <strong className="text-[#0F172A]"><AnimatedCounter value={filteredItems.length} /></strong> matching item
              {filteredItems.length === 1 ? '' : 's'}
            </span>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-semibold flex items-center gap-1 ml-2"
              >
                <RotateCcw className="w-3 h-3" /> Clear all filters
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[#64748B] flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3 text-[#2563EB]" /> Sort by:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-8 bg-slate-50 border border-[#E2E8F0] rounded-lg px-2 text-xs text-[#0F172A] font-semibold focus:border-[#2563EB] outline-hidden"
            >
              <option value="newest">Recently Reported</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* ITEMS REPOSITORY GRID WITH STAGGER ANIMATION */}
      {filteredItems.length === 0 ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-12 text-center space-y-4 shadow-xs"
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center mx-auto">
            <PackageOpen className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-[#0F172A]">No matching campus items found</h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              We couldn't find any items matching your active search terms and filter criteria. Try adjusting your filters or submit a new report.
            </p>
          </div>
          {hasActiveFilters && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleClearFilters}
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
            >
              Reset Search Filters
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
                className="px-6 py-2.5 bg-white hover:bg-slate-50 text-[#2563EB] border border-[#E2E8F0] hover:border-[#2563EB]/40 font-bold text-xs rounded-xl transition-all shadow-xs"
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
    </div>
  );
};
