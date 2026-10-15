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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#C4B5FD] text-xs font-bold">
          <HelpCircle className="w-4 h-4 text-[#8B5CF6]" /> Campus Support &amp; Regulations
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FF]">
          CampusLost Help, Safety &amp; Custody Guide
        </h1>
        <p className="text-xs sm:text-sm text-[#A7B2CE] max-w-xl mx-auto">
          Comprehensive instructions for reporting property, verifying ownership, and adhering to Easwari Engineering College custody protocols.
        </p>
      </div>

      {/* 4 Guidelines Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#151D32] border border-[#29324C] hover:border-[#8B5CF6]/50 rounded-3xl p-6 shadow-xl space-y-2 transition-all">
          <div className="flex items-center gap-2 text-[#8B5CF6] font-bold text-sm">
            <Lock className="w-5 h-5 text-[#8B5CF6]" />
            <h3 className="text-[#F5F7FF]">1. The Secret Identifying Proof Rule</h3>
          </div>
          <p className="text-xs text-[#A7B2CE] leading-relaxed">
            When reporting lost property, always specify one unique physical clue that a bystander wouldn't easily guess (e.g., sticker under battery lid, scratched edge, specific wallpaper). This remains hidden and verifies you as the true owner.
          </p>
        </div>

        <div className="bg-[#151D32] border border-[#29324C] hover:border-[#34D399]/50 rounded-3xl p-6 shadow-xl space-y-2 transition-all">
          <div className="flex items-center gap-2 text-[#34D399] font-bold text-sm">
            <Shield className="w-5 h-5 text-[#34D399]" />
            <h3 className="text-[#F5F7FF]">2. Secure Campus Handover Protocol</h3>
          </div>
          <p className="text-xs text-[#A7B2CE] leading-relaxed">
            Never agree to meet unverified individuals in secluded locations or outside campus gates. Complete all property exchanges inside the Campus Custody Office (Room 104) in the presence of an authorized officer.
          </p>
        </div>

        <div className="bg-[#151D32] border border-[#29324C] hover:border-[#22D3EE]/50 rounded-3xl p-6 shadow-xl space-y-2 transition-all">
          <div className="flex items-center gap-2 text-[#22D3EE] font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-[#22D3EE]" />
            <h3 className="text-[#F5F7FF]">3. Algorithmic Match Recommendations</h3>
          </div>
          <p className="text-xs text-[#A7B2CE] leading-relaxed">
            Scores generated in the Smart Match Center are mathematical suggestions based on category, date, and location similarity. They help narrow down candidates but require physical verification before release.
          </p>
        </div>

        <div className="bg-[#151D32] border border-[#29324C] hover:border-[#FBBF24]/50 rounded-3xl p-6 shadow-xl space-y-2 transition-all">
          <div className="flex items-center gap-2 text-[#FBBF24] font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-[#FBBF24]" />
            <h3 className="text-[#F5F7FF]">4. Anti-Scam &amp; Fraud Warnings</h3>
          </div>
          <p className="text-xs text-[#A7B2CE] leading-relaxed">
            No college staff member will ever ask for money, UPI transfers, or personal passwords to return found belongings. The campus lost and found service is completely free of charge.
          </p>
        </div>
      </div>

      {/* Accordion FAQs */}
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
        <h2 className="text-lg font-bold text-[#F5F7FF] pb-3 border-b border-[#29324C]">
          Frequently Asked Questions (FAQ)
        </h2>

        <div className="divide-y divide-[#29324C]">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="py-3.5">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#F5F7FF] hover:text-[#8B5CF6] transition-colors gap-4"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#627299] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs text-[#A7B2CE] leading-relaxed animate-in fade-in duration-150">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Physical Office Information */}
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
        <h2 className="text-base font-bold text-[#F5F7FF]">Campus Custody Contact Directory</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#1B2540] p-4 rounded-2xl border border-[#29324C] space-y-1">
            <div className="flex items-center gap-2 font-bold text-[#8B5CF6]">
              <MapPin className="w-4 h-4" /> Physical Office
            </div>
            <div className="text-[#F5F7FF] font-semibold">Admin Block Room 104</div>
            <div className="text-[#A7B2CE] text-[11px]">
              Ground Floor, Near Central Admissions Office
            </div>
          </div>

          <div className="bg-[#1B2540] p-4 rounded-2xl border border-[#29324C] space-y-1">
            <div className="flex items-center gap-2 font-bold text-[#22D3EE]">
              <Phone className="w-4 h-4" /> Internal Security Desk
            </div>
            <div className="text-[#F5F7FF] font-semibold">Extension 404</div>
            <div className="text-[#A7B2CE] text-[11px]">
              Direct Phone: +91 44 4392 3000 (Simulated)
            </div>
          </div>

          <div className="bg-[#1B2540] p-4 rounded-2xl border border-[#29324C] space-y-1">
            <div className="flex items-center gap-2 font-bold text-[#34D399]">
              <Clock className="w-4 h-4" /> Working Hours
            </div>
            <div className="text-[#F5F7FF] font-semibold">08:30 AM – 05:00 PM IST</div>
            <div className="text-[#A7B2CE] text-[11px]">
              Monday through Saturday (Academic Terms)
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
