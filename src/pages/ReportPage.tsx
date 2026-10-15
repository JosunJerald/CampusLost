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
      <div className="text-center space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FF]">
          Campus Item Intake &amp; Notification Portal
        </h1>
        <p className="text-xs sm:text-sm text-[#A7B2CE]">
          Official record logging for Easwari Engineering College Property Custody Division.
        </p>
      </div>

      {/* Mode Switcher Toggle */}
      <div className="bg-[#151D32] border border-[#29324C] rounded-2xl p-2 flex gap-2 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setMode('lost');
            setSubmittedNotice(null);
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
            mode === 'lost'
              ? 'bg-[#8B5CF6] text-white shadow-md shadow-violet-950/40'
              : 'text-[#A7B2CE] hover:bg-[#1B2540] hover:text-[#F5F7FF]'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>I Lost Something on Campus</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('found');
            setSubmittedNotice(null);
          }}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
            mode === 'found'
              ? 'bg-[#8B5CF6] text-white shadow-md shadow-violet-950/40'
              : 'text-[#A7B2CE] hover:bg-[#1B2540] hover:text-[#F5F7FF]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>I Found an Unattended Item</span>
        </button>
      </div>

      {/* Success Notification Banner */}
      {submittedNotice && (
        <div className="bg-[#34D399]/15 border border-[#34D399]/30 rounded-2xl p-6 space-y-3 animate-in fade-in zoom-in-95">
          <div className="flex items-center gap-2 text-[#34D399] font-bold text-base">
            <CheckCircle className="w-6 h-6 text-[#34D399]" />
            <span className="text-[#F5F7FF]">
              {submittedNotice.type === 'lost' ? 'Lost Item Report' : 'Found Item Record'} Published!
            </span>
          </div>
          <p className="text-xs text-[#CFFAFE] leading-relaxed">
            Your report has been logged under reference{' '}
            <strong className="font-mono text-[#22D3EE]">{submittedNotice.id}</strong>. The Smart Match Engine will cross-reference this report with all campus records.
          </p>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              onClick={() => navigate('/smart-match')}
              className="px-4 py-2 bg-[#8B5CF6] text-white text-xs font-semibold rounded-xl hover:bg-[#7C3AED] transition-colors shadow-md shadow-violet-950/30"
            >
              Check Smart Match Center
            </button>
            <button
              onClick={() => navigate('/my-reports')}
              className="px-4 py-2 border border-[#29324C] text-[#F5F7FF] text-xs font-semibold rounded-xl hover:bg-[#1B2540] transition-colors"
            >
              View in My Reports
            </button>
            <button
              onClick={() => {
                setSubmittedNotice(null);
                setTitle('');
                setDescription('');
                setPrivateProof('');
                setSpecificLocation('');
                setImagePreview(null);
              }}
              className="px-4 py-2 text-[#22D3EE] text-xs font-semibold hover:underline"
            >
              Log Another Item
            </button>
          </div>
        </div>
      )}

      {/* Form Container */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8"
      >
        {/* Section 1: Taxonomy */}
        <div className="space-y-4">
          <div className="border-b border-[#29324C] pb-2">
            <h2 className="font-bold text-sm text-[#F5F7FF]">1. Item Taxonomy &amp; Details</h2>
            <p className="text-[11px] text-[#A7B2CE]">
              Classify the physical characteristics of the {mode} property.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Item Title / Designation *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Casio Scientific Calculator fx-991CW"
                className={`w-full h-11 px-3.5 bg-[#1B2540] border rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition-all ${
                  errors.title ? 'border-rose-500' : 'border-[#29324C]'
                }`}
              />
              {errors.title && <span className="text-[11px] text-rose-400">{errors.title}</span>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Primary Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full h-11 px-3 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] transition-all"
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
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Brand or Manufacturer
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Casio, Boat, Apple, Wildcraft, Decathlon"
                className="w-full h-11 px-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Subcategory / Model Variant
              </label>
              <input
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="e.g. fx-991CW ClassWiz / 750ml Flask"
                className="w-full h-11 px-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] transition-all"
              />
            </div>
          </div>

          {/* Color Tags */}
          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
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
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm'
                        : 'bg-[#1B2540] text-[#A7B2CE] border-[#29324C] hover:bg-[#222D4D] hover:text-[#F5F7FF]'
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
          <div className="border-b border-[#29324C] pb-2">
            <h2 className="font-bold text-sm text-[#F5F7FF]">2. Campus Geographic Coordinates</h2>
            <p className="text-[11px] text-[#A7B2CE]">
              Specify the location and timing where the item was {mode}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Campus Facility / Building *
              </label>
              <select
                value={building}
                onChange={(e) => setBuilding(e.target.value as CampusBuilding)}
                className="w-full h-11 px-3 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] transition-all"
              >
                {buildings.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Specific Room / Floor / Landmark *
              </label>
              <input
                type="text"
                required
                value={specificLocation}
                onChange={(e) => setSpecificLocation(e.target.value)}
                placeholder="e.g. Audi 2, Row F Seat 14 or CAD Lab 2"
                className={`w-full h-11 px-3.5 bg-[#1B2540] border rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] transition-all ${
                  errors.specificLocation ? 'border-rose-500' : 'border-[#29324C]'
                }`}
              />
              {errors.specificLocation && (
                <span className="text-[11px] text-rose-400">{errors.specificLocation}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Date of {mode === 'lost' ? 'Loss' : 'Discovery'} *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
                Approximate Time Window
              </label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="w-full h-11 px-3 bg-[#1B2540] border border-[#29324C] rounded-xl text-xs text-[#F5F7FF] focus:border-[#8B5CF6] transition-all"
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
          <div className="p-4 rounded-2xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 space-y-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="staff-handover-checkbox"
                checked={isHandedToStaff}
                onChange={(e) => setIsHandedToStaff(e.target.checked)}
                className="w-4 h-4 mt-1 rounded text-[#8B5CF6] focus:ring-[#8B5CF6] bg-[#1B2540] border-[#29324C]"
              />
              <div>
                <label
                  htmlFor="staff-handover-checkbox"
                  className="font-bold text-xs text-[#FBBF24] cursor-pointer block"
                >
                  I have physically handed over this item to authorized college staff / security
                </label>
                <p className="text-[11px] text-[#FDE68A] mt-0.5 leading-relaxed">
                  Clearly distinguish between an unattended item you are still holding versus one physically deposited at Admin Block Room 104 or Department Desk.
                </p>
              </div>
            </div>

            {isHandedToStaff && (
              <div className="pt-2 border-t border-[#FBBF24]/20 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#FBBF24] mb-1">
                    Staff Deposit Location / Desk
                  </label>
                  <input
                    type="text"
                    value={custodyLocker}
                    onChange={(e) => setCustodyLocker(e.target.value)}
                    placeholder="e.g. Admin Block Rm 104 or Security Guard Ext 404"
                    className="w-full h-9 px-3 bg-[#151D32] border border-[#FBBF24]/40 rounded-lg text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#FBBF24]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section 4: Public vs Confidential Evidence */}
        <div className="space-y-4">
          <div className="border-b border-[#29324C] pb-2">
            <h2 className="font-bold text-sm text-[#F5F7FF]">
              3. Verification Evidence &amp; Secret Markers
            </h2>
            <p className="text-[11px] text-[#A7B2CE]">
              Separate public visible descriptions from secret markers to prevent false claims.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
              Public Description (Visible on campus repository) *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="General appearance, brand color, broad location, case cover. Do NOT include secret identifying codes here..."
              className={`w-full px-3.5 py-2.5 bg-[#1B2540] border rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] transition-all ${
                errors.description ? 'border-rose-500' : 'border-[#29324C]'
              }`}
            />
            {errors.description && (
              <span className="text-[11px] text-rose-400">{errors.description}</span>
            )}
          </div>

          {/* Confidential identifying detail */}
          <div className="p-4 rounded-2xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C4B5FD]">
              <Lock className="w-4 h-4 text-[#8B5CF6]" />
              <span>Private Identifying Clue / Secret Proof * (Anti-Fraud Protection)</span>
            </div>
            <p className="text-[11px] text-[#A7B2CE] leading-relaxed">
              <strong>Strictly Confidential:</strong> Never displayed on public search feeds. Solely used by custody officers during verification.
            </p>
            <input
              type="text"
              required
              value={privateProof}
              onChange={(e) => setPrivateProof(e.target.value)}
              placeholder="e.g. Blue vinyl sticker inside battery lid / Specific scratch on bottom right / Serial code ends in 4018"
              className={`w-full h-11 px-3.5 bg-[#1B2540] border rounded-xl text-xs text-[#F5F7FF] placeholder:text-[#627299] focus:border-[#8B5CF6] transition-all ${
                errors.privateProof ? 'border-rose-500' : 'border-[#29324C]'
              }`}
            />
            {errors.privateProof && (
              <span className="text-[11px] text-rose-400">{errors.privateProof}</span>
            )}
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-semibold text-[#F5F7FF] mb-1">
              Photo Evidence / Reference Image (Optional)
            </label>
            <div className="border-2 border-dashed border-[#29324C] rounded-2xl p-6 text-center hover:border-[#8B5CF6] transition-colors bg-[#1B2540] relative">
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
                    className="w-32 h-32 object-cover rounded-xl mx-auto border border-[#29324C]"
                  />
                  <div className="text-xs text-[#22D3EE] font-semibold">Image selected. Click to replace.</div>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="w-8 h-8 text-[#627299] mx-auto" />
                  <div className="text-xs font-bold text-[#F5F7FF]">Click to select photo or drag here</div>
                  <div className="text-[10px] text-[#A7B2CE]">PNG, JPG, or WEBP up to 10MB</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-4 border-t border-[#29324C] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl border border-[#29324C] text-[#F5F7FF] text-xs font-semibold hover:bg-[#1B2540] transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold shadow-md shadow-violet-950/40 flex items-center gap-2 transition-all disabled:opacity-50 active:scale-[0.98]"
          >
            <CheckCircle className="w-4 h-4" />
            <span>
              {isSubmitting ? 'Publishing...' : `Publish ${mode === 'lost' ? 'Lost' : 'Found'} Report`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
