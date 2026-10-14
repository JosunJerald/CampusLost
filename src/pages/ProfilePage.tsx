import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Phone, Lock, Bell, CheckCircle, ShieldCheck, AlertCircle, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

export const ProfilePage: React.FC = () => {
  const { currentUser, setCurrentUser, logout } = useApp();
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

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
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

    // Save the new password using the existing authentication service
    const res = authService.resetPassword(currentUser.email, trimmedNew);
    if (res.success) {
      setCurrentUser({
        ...currentUser,
        demoPassword: trimmedNew,
      });
      setPasswordMsg({
        text: 'Demonstration password updated successfully! Subsequent sign-ins will require your new password.',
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
    <div className="max-w-2xl mx-auto space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">Profile &amp; Settings</h1>
        <p className="text-xs text-on-surface-variant">
          Manage your demonstration campus credentials and recovery alert preferences.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile preferences updated successfully in browser storage!</span>
        </div>
      )}

      {/* User Information Card */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-outline-variant/60">
          <div className="w-16 h-16 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center font-bold text-xl shadow-sm">
            {name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">{currentUser.name}</h2>
            <p className="text-xs text-primary font-semibold capitalize">
              {currentUser.role} Demonstration Identity
            </p>
            <p className="text-[11px] text-outline mt-0.5">{currentUser.email}</p>
          </div>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-on-surface mb-1">Display Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl focus:border-primary text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-on-surface mb-1">
                Academic Department *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl focus:border-primary text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-on-surface mb-1">
                Roll Number / Staff ID
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="310622104018"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl focus:border-primary text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-on-surface mb-1">
              Contact Phone (Simulated)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98402 •••••"
              className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-xl focus:border-primary text-xs"
            />
          </div>
        </div>

        {/* Notifications preferences */}
        <div className="pt-4 border-t border-outline-variant/60 space-y-3">
          <div className="flex items-center gap-2 font-bold text-xs text-on-surface">
            <Bell className="w-4 h-4 text-primary" />
            <span>Notification &amp; Match Alerts</span>
          </div>

          <label className="flex items-center gap-3 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={notifMatch}
              onChange={(e) => setNotifMatch(e.target.checked)}
              className="w-4 h-4 rounded text-primary focus:ring-primary"
            />
            <span>Receive in-app alerts when potential Smart Matches exceed 70% threshold</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={notifClaim}
              onChange={(e) => setNotifClaim(e.target.checked)}
              className="w-4 h-4 rounded text-primary focus:ring-primary"
            />
            <span>Receive status updates and evidence requests regarding submitted claims</span>
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            Save Profile Settings
          </button>
        </div>
      </form>

      {/* Password Management Card */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
              <Lock className="w-4 h-4 text-secondary" /> Account Password
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Simulated credential settings stored in browser localStorage.
            </p>
          </div>
          <button
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="px-3.5 py-1.5 border border-outline-variant hover:bg-surface-container text-xs font-semibold rounded-xl"
          >
            {showPasswordSection ? 'Hide' : 'Change Password'}
          </button>
        </div>

        {passwordMsg && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              passwordMsg.isError
                ? 'bg-rose-50 border border-rose-200 text-rose-800'
                : 'bg-emerald-50 border border-emerald-200 text-emerald-900'
            }`}
          >
            {passwordMsg.isError ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            )}
            <span>{passwordMsg.text}</span>
          </div>
        )}

        {showPasswordSection && (
          <form onSubmit={handlePasswordChange} className="pt-3 border-t border-outline-variant/60 space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Current Demonstration Password *</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full h-9 px-3 bg-surface-container-low border border-outline-variant rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">New Demonstration Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter at least 6 characters"
                className="w-full h-9 px-3 bg-surface-container-low border border-outline-variant rounded-xl"
              />
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-2 bg-primary-container hover:bg-primary text-on-primary text-xs font-bold rounded-xl transition-all"
              >
                Update Password
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Session Card */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-on-surface">Active Demonstration Session</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Signed in as {currentUser.name} ({currentUser.email}).
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
