import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Package,
  Upload,
  Lock,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCategory, CampusBuilding, ItemType } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';
import { uploadItemImage } from '../services/storageUploadService';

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

  // Image upload states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<{ id: string; type: ItemType; title?: string } | null>(null);

  if (!currentUser) return null;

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
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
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
          ? 'Identifying clue is required to verify ownership later'
          : 'Confidential distinguishing feature is required for verification';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent duplicate submissions
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmittedNotice(null);

    try {
      let uploadedPublicUrl: string | undefined = undefined;

      // Upload file directly to Supabase Storage if user selected an image
      if (imageFile) {
        try {
          const publicUrl = await uploadItemImage(imageFile);
          if (publicUrl) {
            uploadedPublicUrl = publicUrl;
          }
        } catch (uploadErr) {
          console.warn('Image upload failed, continuing with report:', uploadErr);
        }
      }

      // Await database insertion
      const newItem = await addItem({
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
        imageUrl: uploadedPublicUrl,
        status: mode === 'found' ? (isHandedToStaff ? 'in_custody' : 'awaiting_intake') : 'reported',
        isHandedToStaff: mode === 'found' ? isHandedToStaff : false,
        custodyLocker: mode === 'found' && isHandedToStaff ? custodyLocker || 'Admin Block Intake Tray' : undefined,
        reporterId: currentUser.id,
        reporterName: currentUser.name,
        reporterEmail: currentUser.email,
        reporterRole: currentUser.role,
        moderationStatus: 'approved',
      });

      // Show verified success notification
      setSubmittedNotice({ id: newItem.id, type: newItem.type, title: newItem.title });

      // Clear the form only after confirmed success
      setTitle('');
      setSubcategory('');
      setBrand('');
      setDescription('');
      setPrivateProof('');
      setSpecificLocation('');
      setImageFile(null);
      setImagePreview(null);
      setErrors({});
    } catch (err: any) {
      console.error('Failed to submit item report:', err);
      // Keep form inputs intact and show useful error message
      setSubmitError(err.message || 'Database error: Could not publish report. Please verify your connection or try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Page Title */}
      <div className="text-center space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] tracking-tight">
          Campus Property Report
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6]">
          Official intake registry for Easwari Engineering College Property Custody Division.
        </p>
      </div>

      {/* Mode Switcher Toggle */}
      <div className="bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-full p-1 flex gap-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setMode('lost');
            setSubmittedNotice(null);
            setSubmitError(null);
          }}
          className={`flex-1 py-2.5 px-4 rounded-full font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            mode === 'lost' ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] shadow-xs font-semibold' : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          <Search className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>I Lost an Item on Campus</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('found');
            setSubmittedNotice(null);
            setSubmitError(null);
          }}
          className={`flex-1 py-2.5 px-4 rounded-full font-medium text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            mode === 'found' ? 'bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] shadow-xs font-semibold' : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          <Package className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>I Found an Unattended Item</span>
        </button>
      </div>

      {/* Error Alert Box */}
      <AnimatePresence>
        {submitError && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="bg-[#FDF0F0] dark:bg-[#341B1B] border border-[#F29E9E]/40 rounded-2xl p-4 flex items-start gap-3 shadow-xs"
          >
            <div className="w-6 h-6 rounded-full bg-[#8A2626] text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
              !
            </div>
            <div className="space-y-1 flex-1">
              <h3 className="text-xs font-semibold text-[#8A2626] dark:text-[#F29E9E]">
                Submission Failed
              </h3>
              <p className="text-xs text-[#8A2626]/90 dark:text-[#F29E9E]/90 leading-relaxed">
                {submitError}
              </p>
              <p className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] pt-0.5">
                Your entered information has been preserved in the form below. Please verify and retry.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Notification Banner */}
      <AnimatePresence>
        {submittedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#D1E2D7] dark:border-[#8BB79A]/20 rounded-3xl p-6 space-y-3 shadow-xs"
          >
            <div className="flex items-center gap-2 text-[#204633] dark:text-[#8BB79A] font-semibold text-base">
              <CheckCircle className="w-5 h-5 text-[#2D5A43] dark:text-[#8BB79A]" />
              <span>
                Report Published Successfully! Your {submittedNotice.type === 'lost' ? 'lost-item' : 'found-item'} report is now available online.
              </span>
            </div>
            <p className="text-xs text-[#527461] dark:text-[#A6AAA6] leading-relaxed">
              Your report has been assigned reference{' '}
              <strong className="font-mono text-[#1D1D1F] dark:text-[#F5F5F2]">#{submittedNotice.id}</strong>. The Smart Match Engine will cross-reference this record automatically.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                onClick={() => navigate('/smart-match')}
                className="px-4 py-2 bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium rounded-full transition-colors cursor-pointer"
              >
                Open Smart Match
              </button>
              <button
                onClick={() => navigate('/my-reports')}
                className="px-4 py-2 border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium rounded-full hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
              >
                View in My Reports
              </button>
              <button
                onClick={() => {
                  setSubmittedNotice(null);
                  setSubmitError(null);
                }}
                className="px-4 py-2 text-[#2D5A43] dark:text-[#8BB79A] text-xs font-medium hover:underline cursor-pointer"
              >
                Log Another Item
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Container */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.02)] space-y-8"
      >
        {/* Section 1: Taxonomy */}
        <div className="space-y-4">
          <div className="border-b border-black/[0.06] dark:border-white/[0.08] pb-2">
            <h2 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Item Details</h2>
            <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
              Classify the physical characteristics of the {mode} property.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Item Title / Designation *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Casio fx-991CW Calculator"
                className={`w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 transition-all outline-hidden ${
                  errors.title ? 'border-[#8A2626]' : 'border-black/[0.06] dark:border-white/[0.08]'
                }`}
              />
              {errors.title && <span className="text-[11px] text-[#8A2626] font-medium">{errors.title}</span>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Primary Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full h-11 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c} className="dark:bg-[#202321]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Brand / Manufacturer
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Casio, Boat, Apple, Wildcraft"
                className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Subcategory / Model Variant
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. fx-991CW ClassWiz / 750ml Flask"
                className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden"
              />
            </div>
          </div>

          {/* Color Tags */}
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
              Color Palette Tags
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              {colorOptions.map((c) => {
                const isSelected = selectedColors.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleColor(c)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2D5A43] text-white border-[#2D5A43] shadow-xs'
                        : 'bg-[#F5F5F7] dark:bg-[#292D2A] text-[#6E6E73] dark:text-[#A6AAA6] border-black/[0.06] dark:border-white/[0.08] hover:bg-[#EAEAEA] dark:hover:bg-[#343834] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Campus Coordinates */}
        <div className="space-y-4">
          <div className="border-b border-black/[0.06] dark:border-white/[0.08] pb-2">
            <h2 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Campus Location &amp; Time</h2>
            <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
              Specify where and when the item was {mode}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Campus Facility / Building *
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value as CampusBuilding)}
                className="w-full h-11 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden cursor-pointer"
              >
                {buildings.map((b) => (
                  <option key={b} value={b} className="dark:bg-[#202321]">
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Specific Room / Floor / Landmark *
              </label>
              <input
                type="text"
                required
                value={specificLocation}
                onChange={(e) => setSpecificLocation(e.target.value)}
                placeholder="e.g. Audi 2, Row F Seat 14 or CAD Lab 2"
                className={`w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden ${
                  errors.specificLocation ? 'border-[#8A2626]' : 'border-black/[0.06] dark:border-white/[0.08]'
                }`}
              />
              {errors.specificLocation && (
                <span className="text-[11px] text-[#8A2626] font-medium">{errors.specificLocation}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Date of {mode === 'lost' ? 'Loss' : 'Discovery'} *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
                Approximate Time Window
              </label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-full h-11 px-3 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden cursor-pointer"
              >
                <option className="dark:bg-[#202321]">Morning (08:30 AM - 11:00 AM)</option>
                <option className="dark:bg-[#202321]">Mid-Day Lecture (11:00 AM - 01:30 PM)</option>
                <option className="dark:bg-[#202321]">Afternoon Practical (01:30 PM - 03:30 PM)</option>
                <option className="dark:bg-[#202321]">Evening Extracurricular (03:30 PM - 05:30 PM)</option>
                <option className="dark:bg-[#202321]">Night / Hostel Hours (After 06:00 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Staff Handover Check (ONLY for found items) */}
        {mode === 'found' && (
          <div className="p-4 rounded-2xl bg-[#FAF4E8] dark:bg-[#2C2619] border border-[#EFE1C4] dark:border-[#524424] space-y-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="staff-handover-checkbox"
                checked={isHandedToStaff}
                onChange={(e) => setIsHandedToStaff(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-[#2D5A43] focus:ring-[#2D5A43] bg-white dark:bg-[#202321] border-black/[0.06] dark:border-white/[0.08] cursor-pointer"
              />
              <div>
                <label
                  htmlFor="staff-handover-checkbox"
                  className="font-medium text-xs text-[#7D5414] dark:text-[#E2C37E] cursor-pointer block"
                >
                  I have physically handed over this item to authorized college staff / custody
                </label>
                <p className="text-[11px] text-[#A6782B] dark:text-[#D1A95B] mt-0.5 leading-relaxed">
                  Distinguishes between an unattended item you are still holding versus one deposited at Admin Block Room 104 or Department Desk.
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
                  className="pt-2 border-t border-[#EFE1C4] dark:border-[#524424] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs overflow-hidden"
                >
                  <div>
                    <label className="block font-medium text-[#7D5414] dark:text-[#E2C37E] mb-1">
                      Staff Deposit Desk / Locker
                    </label>
                    <input
                      type="text"
                      value={custodyLocker}
                      onChange={(e) => setCustodyLocker(e.target.value)}
                      placeholder="e.g. Admin Block Rm 104 Reception"
                      className="w-full h-9 px-3 bg-white dark:bg-[#202321] border border-[#EFE1C4] dark:border-[#524424] rounded-lg text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] outline-hidden"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Section 4: Public vs Confidential Evidence */}
        <div className="space-y-4">
          <div className="border-b border-black/[0.06] dark:border-white/[0.08] pb-2">
            <h2 className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">
              Verification Evidence &amp; Secret Markers
            </h2>
            <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
              Separate public visible descriptions from confidential markers to prevent fraud.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
              Public Description (Visible in directory) *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="General appearance, brand color, broad location, case cover. Do NOT include secret identifying codes here..."
              className={`w-full px-3.5 py-2.5 bg-[#F5F5F7] dark:bg-[#292D2A] border rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] transition-all outline-hidden ${
                errors.description ? 'border-[#8A2626]' : 'border-black/[0.06] dark:border-white/[0.08]'
              }`}
            />
            {errors.description && (
              <span className="text-[11px] text-[#8A2626] font-medium">{errors.description}</span>
            )}
          </div>

          {/* Confidential identifying detail */}
          <div className="p-4 rounded-2xl bg-[#F9FBF9] dark:bg-[#1E2620] border border-[#D2E4D8] dark:border-[#8BB79A]/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
              <Lock className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
              <span>Confidential Identifying Clue / Secret Proof * (Privacy Guard)</span>
            </div>
            <p className="text-[11px] text-[#557563] dark:text-[#A6AAA6] leading-relaxed">
              <strong>Strictly Confidential:</strong> Never displayed on public search feeds. Solely used by custody officers during verification.
            </p>
            <input
              type="text"
              required
              value={privateProof}
              onChange={(e) => setPrivateProof(e.target.value)}
              placeholder="e.g. Blue vinyl sticker inside battery lid / Specific scratch on bottom right / Serial code ends in 4018"
              className={`w-full h-11 px-3.5 bg-white dark:bg-[#202321] border rounded-xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 transition-all outline-hidden ${
                errors.privateProof ? 'border-[#8A2626]' : 'border-[#C5DACD] dark:border-[#8BB79A]/30'
              }`}
            />
            {errors.privateProof && (
              <span className="text-[11px] text-[#8A2626] font-medium">{errors.privateProof}</span>
            )}
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2] mb-1">
              Reference Image (Optional)
            </label>
            <div className="border border-dashed border-black/[0.12] dark:border-white/[0.15] rounded-2xl p-6 text-center hover:border-[#2D5A43] dark:hover:border-[#8BB79A] transition-colors bg-[#F5F5F7] dark:bg-[#292D2A] relative">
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
                    className="w-32 h-32 object-cover rounded-xl mx-auto border border-black/[0.06] dark:border-white/[0.08]"
                  />
                  <div className="text-xs text-[#2D5A43] dark:text-[#8BB79A] font-medium">Image selected. Click to replace.</div>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="w-6 h-6 text-[#86868B] dark:text-[#A6AAA6] mx-auto" />
                  <div className="text-xs font-medium text-[#1D1D1F] dark:text-[#F5F5F2]">Select photo or drag here</div>
                  <div className="text-[10px] text-[#86868B] dark:text-[#A6AAA6]">PNG, JPG, or WEBP up to 10MB</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2 rounded-full border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#202321] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-medium hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F2] dark:hover:bg-[#E5E5E0] text-white dark:text-[#171918] text-xs font-medium shadow-xs flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Publishing Record...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Publish {mode === 'lost' ? 'Lost' : 'Found'} Report</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
