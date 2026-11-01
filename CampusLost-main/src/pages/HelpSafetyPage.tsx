import React, { useState } from 'react';
import {
  HelpCircle,
  Shield,
  Lock,
  AlertTriangle,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';

export const HelpSafetyPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does CampusLost protect my property from false or unauthorized claims?',
      a: 'CampusLost implements the Privacy Guard Protocol: distinguishing features, secret stickers, serial numbers, and private scratches are concealed from public listings. Only the claimant who can independently describe those hidden markers can have their claim approved by custody personnel.',
    },
    {
      q: 'Where do I physically go to collect an approved item?',
      a: 'All physical collections take place at the Campus Custody Office located in the Admin Block, Ground Floor, Room 104. Operating hours are 08:30 AM to 05:00 PM IST on working academic days. You must present your college RFID card and your generated handover token.',
    },
    {
      q: 'How does the Smart Match Engine calculate compatibility scores?',
      a: 'The correlation engine evaluates 4 distinct factors: Item Taxonomy/Category (up to 35 pts), Building & Zone Proximity (up to 25 pts), Incident Date Window (up to 20 pts), and Descriptive Brand/Vocabulary Overlap (up to 20 pts). Scores indicate likelihood of correlation to assist staff and students, not legal ownership.',
    },
    {
      q: 'What should I do if I find an unattended item on campus?',
      a: 'First, log a "Report Found Item" on CampusLost within 24 hours. Immediately deposit the physical item at Admin Block Room 104 or with the nearest department office receptionist so an official chain of custody is established.',
    },
    {
      q: 'What happens if a student attempts to claim an item that is not theirs?',
      a: 'False claims are logged in the tamper-evident demonstration audit ledger. Under Section 14 of the Easwari Engineering College Student Code of Conduct, dishonest property claims are referred to the College Disciplinary Committee.',
    },
    {
      q: 'Is this portal connected to a live production database?',
      a: 'This deliverable is a high-fidelity frontend application built for Easwari Engineering College. It persists data in your local browser storage for demonstration and testing purposes without requiring backend servers.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-16">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30 text-[#2D5A43] dark:text-[#8BB79A] text-xs font-semibold shadow-apple-xs">
          <HelpCircle className="w-4 h-4" /> Campus Support &amp; Regulations
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2]">
          CampusLost Help, Safety &amp; Custody Guide
        </h1>
        <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] max-w-xl mx-auto leading-relaxed">
          Comprehensive instructions for reporting property, verifying ownership, and adhering to Easwari Engineering College custody protocols.
        </p>
      </div>

      {/* 4 Guidelines Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          transition={springTransition}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] rounded-3xl p-6 shadow-apple-xs space-y-2.5 transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">1. The Secret Identifying Proof Rule</h3>
          </div>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            When reporting lost property, always specify one unique physical clue that a bystander wouldn't easily guess (e.g., sticker under battery lid, scratched edge, specific wallpaper). This remains hidden and verifies you as the true owner.
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={springTransition}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] rounded-3xl p-6 shadow-apple-xs space-y-2.5 transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">2. Secure Campus Handover Protocol</h3>
          </div>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            Never agree to meet unverified individuals in secluded locations or outside campus gates. Complete all property exchanges inside the Campus Custody Office (Room 104) in the presence of an authorized officer.
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={springTransition}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] rounded-3xl p-6 shadow-apple-xs space-y-2.5 transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">3. Algorithmic Match Recommendations</h3>
          </div>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            Scores generated in the Smart Match Center are mathematical suggestions based on category, date, and location similarity. They help narrow down candidates but require physical verification before release.
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={springTransition}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] hover:border-black/[0.12] dark:hover:border-white/[0.15] rounded-3xl p-6 shadow-apple-xs space-y-2.5 transition-all"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FEF3C7] dark:bg-[#2C2619] text-[#B45309] dark:text-[#E2C37E] flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">4. Anti-Scam &amp; Fraud Warnings</h3>
          </div>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
            No college staff member will ever ask for money, UPI transfers, or personal passwords to return found belongings. The campus lost and found service is completely free of charge.
          </p>
        </motion.div>
      </div>

      {/* Accordion FAQs */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-4 transition-colors">
        <h2 className="text-base sm:text-lg font-bold text-[#1D1D1F] dark:text-[#F5F5F2] pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          Frequently Asked Questions (FAQ)
        </h2>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#1D1D1F] dark:text-[#F5F5F2] hover:text-[#2D5A43] dark:hover:text-[#8BB79A] transition-colors gap-4 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-[#2D5A43] dark:text-[#8BB79A]"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="mt-2.5 text-xs text-[#6E6E73] dark:text-[#A6AAA6] leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Physical Office Information */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-4 shadow-apple-xs transition-colors">
        <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">Campus Custody Contact Directory</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
              <MapPin className="w-4 h-4" /> Physical Office
            </div>
            <div className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-sm">Admin Block Room 104</div>
            <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px] leading-relaxed">
              Ground Floor, Near Central Admissions Office
            </div>
          </div>

          <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
              <Phone className="w-4 h-4" /> Internal Security Desk
            </div>
            <div className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-sm">Extension 404</div>
            <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px] leading-relaxed">
              Direct Phone: +91 44 4392 3000 (Simulated)
            </div>
          </div>

          <div className="bg-[#FBFBFD] dark:bg-[#292D2A] p-5 rounded-2xl border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
            <div className="flex items-center gap-2 font-semibold text-[#2D5A43] dark:text-[#8BB79A]">
              <Clock className="w-4 h-4" /> Working Hours
            </div>
            <div className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold text-sm">08:30 AM – 05:00 PM IST</div>
            <div className="text-[#6E6E73] dark:text-[#A6AAA6] text-[11px] leading-relaxed">
              Monday through Saturday (Academic Terms)
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
