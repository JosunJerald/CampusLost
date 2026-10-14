import React, { useState } from 'react';
import {
  HelpCircle,
  Shield,
  Lock,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle2,
} from 'lucide-react';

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
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
          <HelpCircle className="w-4 h-4" /> Campus Support &amp; Regulations
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface">
          CampusLost Help, Safety &amp; Custody Guide
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto">
          Comprehensive instructions for reporting property, verifying ownership, and adhering to Easwari Engineering College custody protocols.
        </p>
      </div>

      {/* 4 Guidelines Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <Lock className="w-5 h-5 text-primary" />
            <h3>1. The Secret Identifying Proof Rule</h3>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            When reporting lost property, always specify one unique physical clue that a bystander wouldn't easily guess (e.g., sticker under battery lid, scratched edge, specific wallpaper). This remains hidden and verifies you as the true owner.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <Shield className="w-5 h-5 text-emerald-600" />
            <h3>2. Secure Campus Handover Protocol</h3>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Never agree to meet unverified individuals in secluded locations or outside campus gates. Complete all property exchanges inside the Campus Custody Office (Room 104) in the presence of an authorized officer.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-purple-600" />
            <h3>3. Algorithmic Match Recommendations</h3>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Scores generated in the Smart Match Center are mathematical suggestions based on category, date, and location similarity. They help narrow down candidates but require physical verification before release.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3>4. Anti-Scam &amp; Fraud Warnings</h3>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            No college staff member will ever ask for money, UPI transfers, or personal passwords to return found belongings. The campus lost and found service is completely free of charge.
          </p>
        </div>
      </div>

      {/* Accordion FAQs */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-on-surface pb-2 border-b border-outline-variant/60">
          Frequently Asked Questions (FAQ)
        </h2>

        <div className="divide-y divide-outline-variant/60">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-on-surface hover:text-primary transition-colors gap-4"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-primary shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-outline shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs text-on-surface-variant leading-relaxed animate-in fade-in duration-150">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Physical Office Information */}
      <section className="bg-surface-container-low border border-outline-variant rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-bold text-on-surface">Campus Custody Contact Directory</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant space-y-1">
            <div className="flex items-center gap-2 font-bold text-primary">
              <MapPin className="w-4 h-4" /> Physical Office
            </div>
            <div className="text-on-surface font-semibold">Admin Block Room 104</div>
            <div className="text-on-surface-variant text-[11px]">
              Ground Floor, Near Central Admissions Office
            </div>
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant space-y-1">
            <div className="flex items-center gap-2 font-bold text-primary">
              <Phone className="w-4 h-4" /> Internal Security Desk
            </div>
            <div className="text-on-surface font-semibold">Extension 404</div>
            <div className="text-on-surface-variant text-[11px]">
              Direct Phone: +91 44 4392 3000 (Simulated)
            </div>
          </div>

          <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant space-y-1">
            <div className="flex items-center gap-2 font-bold text-primary">
              <Clock className="w-4 h-4" /> Working Hours
            </div>
            <div className="text-on-surface font-semibold">08:30 AM – 05:00 PM IST</div>
            <div className="text-on-surface-variant text-[11px]">
              Monday through Saturday (Academic Terms)
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
