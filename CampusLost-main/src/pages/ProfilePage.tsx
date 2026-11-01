import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Bell, CheckCircle, AlertCircle, LogOut, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { springTransition } from '../utils/motion';

export const ProfilePage: React.FC = () => {
  const { currentUser, setCurrentUser, logout, theme, setTheme } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const [name, setName] = useState(currentUser.name);
  const [department, setDepartment] = useState(currentUser.department);
  const [rollNumber, setRollNumber] = useState(currentUser.rollNumber || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [notifMatch, setNotifMatch] = useState(currentUser.notificationPreferences?.matchAlerts ?? true);
  const [notifClaim, setNotifClaim] = useState(currentUser.notificationPreferences?.claimUpdates ?? true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    setName(currentUser.name);
    setDepartment(currentUser.department);
    setRollNumber(currentUser.rollNumber || '');
    setPhone(currentUser.phone || '');
    setNotifMatch(currentUser.notificationPreferences?.matchAlerts ?? true);
    setNotifClaim(currentUser.notificationPreferences?.claimUpdates ?? true);
  }, [currentUser]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...currentUser,
      name: name.trim(),
      department: department.trim(),
      rollNumber: rollNumber.trim() || undefined,
      phone: phone.trim() || undefined,
      notificationPreferences: {
        ...currentUser.notificationPreferences,
        matchAlerts: notifMatch,
        claimUpdates: notifClaim,
      },
    };

    setCurrentUser(updated);
    storageService.setCurrentUser(updated);

    // Also persist in users registry
    const users = storageService.getUsers();
    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx !== -1) {
      users[idx] = updated;
      storageService.saveUsers(users);
    }

    // Persist to Supabase profiles table for real authenticated accounts
    if (!currentUser.isDemo) {
      supabase
        .from('profiles')
        .update({
          full_name: updated.name,
          department: updated.department,
          roll_number: updated.rollNumber || null,
          phone: updated.phone || null,
        })
        .eq('id', currentUser.id)
        .then(({ error }) => {
          if (error) console.error('Error updating profile in Supabase:', error);
        });
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    const trimmedCurrent = currentPassword.trim();
    const trimmedNew = newPassword.trim();

    if (!trimmedCurrent) {
      setPasswordMsg({
        text: 'Please enter your current demonstration password.',
        isError: true,
      });
      return;
    }

    // Validate entered current password against currently signed-in user's saved password
    const users = storageService.getUsers();
    const activeUser = users.find((u) => u.email.toLowerCase() === currentUser.email.toLowerCase()) || currentUser;
    const expectedCurrent = activeUser.demoPassword ? activeUser.demoPassword : 'demo123';

    if (trimmedCurrent !== expectedCurrent) {
      setPasswordMsg({
        text: 'Incorrect current demonstration password. Please check your current password.',
        isError: true,
      });
      return;
    }

    if (!trimmedNew || trimmedNew.length < 6) {
      setPasswordMsg({
        text: 'New demonstration password must be at least 6 characters.',
        isError: true,
      });
      return;
    }

    // Save the new password using the authentication service
    const res = await authService.resetPassword(trimmedNew);
    if (res.success) {
      setCurrentUser({
        ...currentUser,
        demoPassword: trimmedNew,
      });
      setPasswordMsg({
        text: 'Password updated successfully! Subsequent sign-ins will require your new password.',
        isError: false,
      });
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setShowPasswordSection(false), 2000);
    } else {
      setPasswordMsg({
        text: res.message,
        isError: true,
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2]">Profile &amp; Settings</h1>
        <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
          Manage your demonstration campus credentials and recovery alert preferences.
        </p>
      </div>

      <AnimatePresence>
        {savedSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={springTransition}
            className="p-4 bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30 rounded-2xl text-[#2D5A43] dark:text-[#8BB79A] text-xs font-semibold flex items-center gap-2 shadow-apple-xs"
          >
            <CheckCircle className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A] shrink-0" />
            <span>Profile preferences updated successfully in browser storage!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Information Card */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-6 transition-colors"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="w-16 h-16 rounded-2xl bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/15 dark:border-[#8BB79A]/30 flex items-center justify-center font-bold text-xl">
            {name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">{currentUser.name}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30">
                {currentUser.role} Demonstration Identity
              </span>
            </div>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1">{currentUser.email}</p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">Display Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] transition-all outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">
                Academic Department *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] transition-all outline-hidden"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">
                Roll Number / Staff ID
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="310622104018"
                className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 text-xs font-mono text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] transition-all outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">
              Contact Phone (Simulated)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98402 •••••"
              className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] transition-all outline-hidden"
            />
          </div>
        </div>

        {/* Notifications preferences */}
        <div className="pt-5 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3.5">
          <div className="flex items-center gap-2 font-bold text-xs text-[#1D1D1F] dark:text-[#F5F5F2]">
            <Bell className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" />
            <span>Notification &amp; Match Alerts</span>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#F0F0F2] dark:hover:bg-[#323633] cursor-pointer text-xs text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors border border-black/[0.04] dark:border-white/[0.04]">
            <input
              type="checkbox"
              checked={notifMatch}
              onChange={(e) => setNotifMatch(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded text-[#2D5A43] focus:ring-[#2D5A43] accent-[#2D5A43] dark:accent-[#8BB79A]"
            />
            <span className="leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F2]">Receive in-app alerts when potential Smart Matches exceed 70% threshold</span>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#F0F0F2] dark:hover:bg-[#323633] cursor-pointer text-xs text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors border border-black/[0.04] dark:border-white/[0.04]">
            <input
              type="checkbox"
              checked={notifClaim}
              onChange={(e) => setNotifClaim(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded text-[#2D5A43] focus:ring-[#2D5A43] accent-[#2D5A43] dark:accent-[#8BB79A]"
            />
            <span className="leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F2]">Receive status updates and evidence requests regarding submitted claims</span>
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#2D5A43] dark:bg-[#8BB79A] hover:bg-[#234735] dark:hover:bg-[#7aa789] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-apple-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            Save Profile Settings
          </button>
        </div>
      </form>

      {/* Appearance & Theme Card */}
      <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-5 transition-colors">
        <div>
          <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#8BB79A]" />
            ) : (
              <Sun className="w-4 h-4 text-[#D97706]" />
            )}
            <span>Interface Appearance</span>
          </h3>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
            Choose your preferred CampusLost visual theme. Saved directly in your browser.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
              theme === 'light'
                ? 'bg-[#F5F5F7] dark:bg-[#292D2A] border-[#2D5A43] dark:border-[#8BB79A] ring-2 ring-[#2D5A43]/20 shadow-apple-xs'
                : 'bg-white dark:bg-[#202321] border-black/[0.06] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-full bg-[#FFF8E7] text-[#D97706] flex items-center justify-center">
                <Sun className="w-4 h-4" />
              </div>
              {theme === 'light' && (
                <span className="w-2 h-2 rounded-full bg-[#2D5A43]" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Light Theme</p>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">Warm ivory &amp; crisp sage</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
              theme === 'dark'
                ? 'bg-[#292D2A] border-[#8BB79A] ring-2 ring-[#8BB79A]/20 shadow-apple-xs'
                : 'bg-white dark:bg-[#202321] border-black/[0.06] dark:border-white/[0.08] hover:bg-[#F5F5F7] dark:hover:bg-[#292D2A]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-full bg-[#1E3325] text-[#8BB79A] flex items-center justify-center">
                <Moon className="w-4 h-4" />
              </div>
              {theme === 'dark' && (
                <span className="w-2 h-2 rounded-full bg-[#8BB79A]" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">Dark Theme</p>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">Deep charcoal &amp; muted accents</p>
            </div>
          </button>
        </div>
      </div>

      {/* Password Management Card */}
      <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-5 transition-colors">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#2D5A43] dark:text-[#8BB79A]" /> Account Password
            </h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
              Simulated credential settings stored in browser localStorage.
            </p>
          </div>
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="px-4 py-2 border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#E5E5EA] dark:hover:bg-[#323633] text-[#1D1D1F] dark:text-[#F5F5F2] text-xs font-semibold rounded-full transition-colors cursor-pointer"
          >
            {showPasswordSection ? 'Hide' : 'Change Password'}
          </button>
        </div>

        <AnimatePresence>
          {passwordMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
                passwordMsg.isError
                  ? 'bg-[#FEF2F2] dark:bg-[#341B1B] border border-[#B91C1C]/15 dark:border-[#F29E9E]/20 text-[#B91C1C] dark:text-[#F29E9E]'
                  : 'bg-[#EAF2ED] dark:bg-[#1E3325] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30 text-[#2D5A43] dark:text-[#8BB79A]'
              }`}
            >
              {passwordMsg.isError ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C] dark:text-[#F29E9E]" />
              ) : (
                <CheckCircle className="w-4 h-4 shrink-0 text-[#2D5A43] dark:text-[#8BB79A]" />
              )}
              <span>{passwordMsg.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showPasswordSection && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              onSubmit={handlePasswordChange}
              className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3.5 text-xs overflow-hidden"
            >
              <div>
                <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">Current Demonstration Password *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] mb-1.5 uppercase tracking-wider text-[11px]">New Demonstration Password *</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full h-11 px-3.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl text-xs text-[#1D1D1F] dark:text-[#F5F5F2] placeholder:text-[#86868B] dark:placeholder:text-[#7A7F7A] focus:bg-white dark:focus:bg-[#202321] focus:border-[#2D5A43] dark:focus:border-[#8BB79A] focus:ring-2 focus:ring-[#2D5A43]/15 dark:focus:ring-[#8BB79A]/20 outline-hidden transition-all"
                />
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#2D5A43] dark:bg-[#8BB79A] hover:bg-[#234735] dark:hover:bg-[#7aa789] text-white dark:text-[#171918] text-xs font-semibold rounded-full shadow-apple-xs transition-all cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Session Card */}
      <div className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
        <div>
          <h3 className="font-bold text-sm text-[#1D1D1F] dark:text-[#F5F5F2]">Active Demonstration Session</h3>
          <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
            Signed in as <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">{currentUser.name}</strong> ({currentUser.email}).
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-[#FEF2F2] dark:bg-[#341B1B] border border-[#B91C1C]/15 dark:border-[#F29E9E]/20 hover:bg-[#FEE2E2] dark:hover:bg-[#422222] text-[#B91C1C] dark:text-[#F29E9E] font-semibold text-xs rounded-full flex items-center gap-1.5 self-start sm:self-auto transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
