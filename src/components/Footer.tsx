import React, { useState } from 'react';
import { Shield, Lock, FileText, AlertTriangle, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  const [modalContent, setModalContent] = useState<{ title: string; text: string } | null>(null);

  const openNotice = (title: string, text: string) => {
    setModalContent({ title, text });
  };

  return (
    <>
      <footer className="w-full border-t border-outline-variant py-8 px-4 md:px-8 bg-surface-container-lowest mt-auto">
        <div className="max-w-[1360px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-bold text-sm shadow-sm">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-primary">CampusLost — Easwari Engineering College</span>
              <p className="text-xs text-on-surface-variant">
                Campus Property Custody &amp; Algorithmic Reconnection Portal. Demonstration frontend build.
              </p>
            </div>
          </div>

          <nav aria-label="Institutional Links" className="flex flex-wrap items-center gap-3 text-xs">
            <button
              onClick={() =>
                openNotice(
                  'Custody Protocol v4.1',
                  'All items found on Easwari Engineering College grounds must be logged into CampusLost within 24 hours and deposited at the Campus Custody Office (Admin Block Ground Floor Room 104) or Central Library Circulation Desk.'
                )
              }
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-primary" /> Custody Policy
            </button>
            <span className="text-outline-variant">•</span>
            <button
              onClick={() =>
                openNotice(
                  'Privacy Guard Protocol',
                  'To prevent false claims and protect students, confidential identifiers (such as serial numbers, engraved initials, and secret markings) are never exposed publicly and are verified solely by authorized custody personnel during physical return.'
                )
              }
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
            >
              <Lock className="w-3.5 h-3.5 text-emerald-600" /> Privacy Guard Protocol
            </button>
            <span className="text-outline-variant">•</span>
            <button
              onClick={() =>
                openNotice(
                  'Anti-Fraud Disciplinary Regulation',
                  'Submitting dishonest ownership claims is a violation of Section 14 of the Easwari Engineering College Student Code of Conduct and results in disciplinary committee review.'
                )
              }
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Report Fraud
            </button>
            <span className="text-outline-variant">•</span>
            <button
              onClick={() =>
                openNotice(
                  'Campus Custody Locker Directory',
                  'Physical custody intake points:\n• Admin Block Ground Floor Room 104 (Lockers #01 - #20)\n• Central Library 1st Floor Desk (Lockers #21 - #30)\n• Mechanical Engineering Department Office (Intake Tray)\n• Central Computing Facility Helpdesk (Lab 1)'
                )
              }
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-secondary" /> Lockers Directory
            </button>
            <span className="text-outline-variant">•</span>
            <Link
              to="/help"
              className="text-rose-700 font-bold hover:underline flex items-center gap-1"
            >
              <Phone className="w-3.5 h-3.5" /> Emergency Dispatch
            </Link>
          </nav>
        </div>

        <div className="max-w-[1360px] mx-auto mt-4 pt-4 border-t border-outline-variant/40 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-outline">
          <p>
            Demonstration Notice: Standalone frontend simulation for Easwari Engineering College. Local demo state is saved in your browser storage.
          </p>
          <div className="flex items-center gap-3">
            <Link to="/help" className="hover:text-on-surface">FAQ &amp; Safety</Link>
            <span>•</span>
            <Link to="/profile" className="hover:text-on-surface">Demo Settings</Link>
          </div>
        </div>
      </footer>

      {/* Notice modal dialog */}
      {modalContent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-outline-variant/60">
              <h3 className="font-bold text-on-surface text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" /> {modalContent.title}
              </h3>
              <button
                onClick={() => setModalContent(null)}
                className="p-1 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-on-surface-variant whitespace-pre-line leading-relaxed">
              {modalContent.text}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setModalContent(null)}
                className="px-4 py-2 bg-primary-container text-on-primary text-xs font-semibold rounded-xl hover:bg-primary transition-colors"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
