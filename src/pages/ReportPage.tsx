import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Package,
  Upload,
  Lock,
  CheckCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCategory, CampusBuilding, ItemType } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition, buttonPressProps } from '../utils/motion';

export const ReportPage: React.FC = () => {
  const { addItem, currentUser } = useApp();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialMode: ItemType = searchParams.get('mode') === 'found' ? 'found' : 'lost';
  const prefillTitle = searchParams.get('prefill') || '';

  const [mode, setMode] = useState<ItemType>(initialMode);
  const [title, setTitle] = useState(prefillTitle);
  const [category, setCategory] = useState<ItemCategory>('Scientific Calculators & Electronics');
  const [subcategory, setSubcategory] = useState('');
  const [brand, setBrand] = useState('');
  const [selectedColors, setSelectedColors] = useState<string[]>(['Black']);
  const [building, setBuilding] = useState<CampusBuilding>('Mechanical Engineering Block');
  const [specificLocation, setSpecificLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeWindow, setTimeWindow] = useState('Morning (08:30 AM - 11:00 AM)');
  const [description, setDescription] = useState('');
  const [privateProof, setPrivateProof] = useState('');
  const [isHandedToStaff, setIsHandedToStaff] = useState(mode === 'found');
  const [custodyLocker, setCustodyLocker] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<{ id: string; type: ItemType } | null>(null);

  if (!currentUser) return null;

  // Sync mode from query param if it changes
  useEffect(() => {
    const qMode = searchParams.get('mode');
    if (qMode === 'found' || qMode === 'lost') {
      setMode(qMode);
    }
    const qPrefill = searchParams.get('prefill');
    if (qPrefill) {
      setTitle(qPrefill);
    }
  }, [searchParams]);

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

  const colorOptions = ['Black', 'Silver/Grey', 'Navy Blue', 'White', 'Red/Burgundy', 'Green', 'Yellow/Gold'];

  const toggleColor = (c: string) => {
    if (selectedColors.includes(c)) {
      setSelectedColors(selectedColors.filter((col) => col !== c));
    } else {
      setSelectedColors([...selectedColors, c]);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const err: { [key: string]: string } = {};
    if (!title.trim()) err.title = 'Item title is required';
    if (!description.trim()) err.description = 'Public description is required';
    if (!specificLocation.trim()) err.specificLocation = 'Specific room or landmark is required';
    if (!privateProof.trim()) {
      err.privateProof =
        mode === 'lost'
          ? 'Secret identifying clue is required to verify your ownership later'
          : 'Confidential distinguishing feature is required for staff verification';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const newItem = addItem({
        type: mode,
        title: title.trim(),
        category,
        subcategory: subcategory.trim() || undefined,
        brand: brand.trim() || undefined,
        colorTags: selectedColors,
        building,
        specificLocation: specificLocation.trim(),
        date,
        timeWindow,
        description: description.trim(),
        privateProof: privateProof.trim(),
        imageUrl: imageUrl || undefined,
        status: mode === 'found' ? (isHandedToStaff ? 'in_custody' : 'awaiting_intake') : 'reported',
        isHandedToStaff: mode === 'found' ? isHandedToStaff : false,
        custodyLocker: mode === 'found' && isHandedToStaff ? custodyLocker || 'Admin Block Intake Tray' : undefined,
        reporterId: currentUser.id,
        reporterName: currentUser.name,
        reporterEmail: currentUser.email,
        reporterRole: currentUser.role,
        moderationStatus: 'approved',
      });

      setIsSubmitting(false);
      setSubmittedNotice({ id: newItem.id, type: newItem.type });
    }, 400);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Page Title */}
      <div className="text-center space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Campus Item Intake &amp; Notification Portal
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          Official record logging for Easwari Engineering College Property Custody Division.
        </p>
      </div>

      {/* Mode Switcher Toggle */}
      <div className="bg-slate-100 border border-[#E2E8F0] rounded-2xl p-1.5 flex gap-2 shadow-xs relative">
        <button
          type="button"
          onClick={() => {
            setMode('lost');
            setSubmittedNotice(null);
          }}
          className={`relative z-10 flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            mode === 'lost' ? 'text-white' : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          {mode === 'lost' && (
            <motion.div
              layoutId="reportModeIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-[#2563EB] rounded-xl shadow-xs -z-10"
            />
          )}
          <Search className="w-4 h-4" />
          <span>I Lost Something on Campus</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('found');
            setSubmittedNotice(null);
          }}
          className={`relative z-10 flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            mode === 'found' ? 'text-white' : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          {mode === 'found' && (
            <motion.div
              layoutId="reportModeIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-[#2563EB] rounded-xl shadow-xs -z-10"
            />
          )}
          <Package className="w-4 h-4" />
          <span>I Found an Unattended Item</span>
        </button>
      </div>

      {/* Success Notification Banner */}
      <AnimatePresence>
        {submittedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={springTransition}
            className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-3 shadow-xs"
          >
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
              <span>
                {submittedNotice.type === 'lost' ? 'Lost Item Report' : 'Found Item Record'} Published!
              </span>
            </div>
            <p className="text-xs text-emerald-900 leading-relaxed">
              Your report has been logged under reference{' '}
              <strong className="font-mono text-[#2563EB]">{submittedNotice.id}</strong>. The Smart Match Engine will cross-reference this report with all campus records.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/smart-match')}
                className="px-4 py-2 bg-[#2563EB] text-white text-xs font-semibold rounded-xl hover:bg-[#1D4ED8] transition-colors shadow-xs cursor-pointer"
              >
                Check Smart Match Center
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/my-reports')}
                className="px-4 py-2 border border-[#E2E8F0] bg-white text-[#0F172A] text-xs font-semibold rounded-xl hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
              >
                View in My Reports
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSubmittedNotice(null);
                  setTitle('');
                  setDescription('');
                  setPrivateProof('');
                  setSpecificLocation('');
                  setImagePreview(null);
                }}
                className="px-4 py-2 text-[#2563EB] text-xs font-semibold hover:underline cursor-pointer"
              >
                Log Another Item
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Container */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xs space-y-8"
      >
        {/* Section 1: Taxonomy */}
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <h2 className="font-bold text-sm text-[#0F172A]">1. Item Taxonomy &amp; Details</h2>
            <p className="text-[11px] text-[#64748B]">
              Classify the physical characteristics of the {mode} property.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Item Title / Designation *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Casio Scientific Calculator fx-991CW"
                className={`w-full h-11 px-3.5 bg-slate-50 border rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all outline-hidden ${
                  errors.title ? 'border-rose-500' : 'border-[#E2E8F0]'
                }`}
              />
              {errors.title && <span className="text-[11px] text-rose-600 font-medium">{errors.title}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Primary Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full h-11 px-3 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Brand or Manufacturer
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Casio, Boat, Apple, Wildcraft, Decathlon"
                className="w-full h-11 px-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Subcategory / Model Variant
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. fx-991CW ClassWiz / 750ml Flask"
                className="w-full h-11 px-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              />
            </div>
          </div>

          {/* Color Tags */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Color Palette Tags
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {colorOptions.map((c) => {
                const isSelected = selectedColors.includes(c);
                return (
                  <motion.button
                    key={c}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleColor(c)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                        : 'bg-slate-50 text-[#64748B] border-[#E2E8F0] hover:bg-slate-100 hover:text-[#0F172A]'
                    }`}
                  >
                    {c}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Campus Coordinates */}
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <h2 className="font-bold text-sm text-[#0F172A]">2. Campus Geographic Coordinates</h2>
            <p className="text-[11px] text-[#64748B]">
              Specify the location and timing where the item was {mode}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Campus Facility / Building *
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value as CampusBuilding)}
                className="w-full h-11 px-3 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              >
                {buildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Specific Room / Floor / Landmark *
              </label>
              <input
                type="text"
                required
                value={specificLocation}
                onChange={(e) => setSpecificLocation(e.target.value)}
                placeholder="e.g. Audi 2, Row F Seat 14 or CAD Lab 2"
                className={`w-full h-11 px-3.5 bg-slate-50 border rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden ${
                  errors.specificLocation ? 'border-rose-500' : 'border-[#E2E8F0]'
                }`}
              />
              {errors.specificLocation && (
                <span className="text-[11px] text-rose-600 font-medium">{errors.specificLocation}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Date of {mode === 'lost' ? 'Loss' : 'Discovery'} *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Approximate Time Window
              </label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-full h-11 px-3 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden"
              >
                <option>Morning (08:30 AM - 11:00 AM)</option>
                <option>Mid-Day Lecture (11:00 AM - 01:30 PM)</option>
                <option>Afternoon Practical (01:30 PM - 03:30 PM)</option>
                <option>Evening Extracurricular (03:30 PM - 05:30 PM)</option>
                <option>Night / Hostel Hours (After 06:00 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Staff Handover Check (ONLY for found items) */}
        {mode === 'found' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="staff-handover-checkbox"
                checked={isHandedToStaff}
                onChange={(e) => setIsHandedToStaff(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-[#2563EB] focus:ring-[#2563EB] bg-white border-[#E2E8F0] cursor-pointer"
              />
              <div>
                <label
                  htmlFor="staff-handover-checkbox"
                  className="font-bold text-xs text-amber-900 cursor-pointer block"
                >
                  I have physically handed over this item to authorized college staff / security
                </label>
                <p className="text-[11px] text-amber-700 mt-0.5 leading-relaxed">
                  Clearly distinguish between an unattended item you are still holding versus one physically deposited at Admin Block Room 104 or Department Desk.
                </p>
              </div>
            </div>

            <AnimatePresence>
              {isHandedToStaff && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="pt-2 border-t border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs overflow-hidden"
                >
                  <div>
                    <label className="block font-semibold text-amber-900 mb-1">
                      Staff Deposit Location / Desk
                    </label>
                    <input
                      type="text"
                      value={custodyLocker}
                      onChange={(e) => setCustodyLocker(e.target.value)}
                      placeholder="e.g. Admin Block Rm 104 or Security Guard Ext 404"
                      className="w-full h-9 px-3 bg-white border border-amber-300 rounded-lg text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] outline-hidden"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Section 4: Public vs Confidential Evidence */}
        <div className="space-y-4">
          <div className="border-b border-[#E2E8F0] pb-2">
            <h2 className="font-bold text-sm text-[#0F172A]">
              3. Verification Evidence &amp; Secret Markers
            </h2>
            <p className="text-[11px] text-[#64748B]">
              Separate public visible descriptions from secret markers to prevent false claims.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Public Description (Visible on campus repository) *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="General appearance, brand color, broad location, case cover. Do NOT include secret identifying codes here..."
              className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#2563EB] transition-all outline-hidden ${
                errors.description ? 'border-rose-500' : 'border-[#E2E8F0]'
              }`}
            />
            {errors.description && (
              <span className="text-[11px] text-rose-600 font-medium">{errors.description}</span>
            )}
          </div>

          {/* Confidential identifying detail */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <Lock className="w-4 h-4 text-amber-700" />
              <span>Private Identifying Clue / Secret Proof * (Anti-Fraud Protection)</span>
            </div>
            <p className="text-[11px] text-amber-700 leading-relaxed">
              <strong>Strictly Confidential:</strong> Never displayed on public search feeds. Solely used by custody officers during verification.
            </p>
            <input
              type="text"
              required
              value={privateProof}
              onChange={(e) => setPrivateProof(e.target.value)}
              placeholder="e.g. Blue vinyl sticker inside battery lid / Specific scratch on bottom right / Serial code ends in 4018"
              className={`w-full h-11 px-3.5 bg-white border rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] transition-all outline-hidden ${
                errors.privateProof ? 'border-rose-500' : 'border-amber-300'
              }`}
            />
            {errors.privateProof && (
              <span className="text-[11px] text-rose-600 font-medium">{errors.privateProof}</span>
            )}
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Photo Evidence / Reference Image (Optional)
            </label>
            <div className="border-2 border-dashed border-[#E2E8F0] rounded-2xl p-6 text-center hover:border-[#2563EB] transition-colors bg-slate-50 relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              {imagePreview ? (
                <div className="space-y-2">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-xl mx-auto border border-[#E2E8F0]"
                  />
                  <div className="text-xs text-[#2563EB] font-semibold">Image selected. Click to replace.</div>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="w-8 h-8 text-[#94A3B8] mx-auto" />
                  <div className="text-xs font-bold text-[#0F172A]">Click to select photo or drag here</div>
                  <div className="text-[10px] text-[#64748B]">PNG, JPG, or WEBP up to 10MB</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-xs font-semibold hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            Cancel
          </motion.button>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>
              {isSubmitting ? 'Publishing...' : `Publish ${mode === 'lost' ? 'Lost' : 'Found'} Report`}
            </span>
          </motion.button>
        </div>
      </form>
    </div>
  );
};
