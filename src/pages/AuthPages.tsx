import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Info,
  Shield,
  Key,
  Briefcase,
  Building,
  UserCheck,
  LogIn,
  BadgeCheck,
  Phone,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';

export const AuthPages: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();

  const modeParam = searchParams.get('mode') || 'signin';
  const roleParam = searchParams.get('role'); // 'student' | 'staff' | 'admin'

  // Map to active tab: 'signin' | 'student' | 'staff' | 'admin' | 'forgot' | 'reset'
  const getActiveTab = (): 'signin' | 'student' | 'staff' | 'admin' | 'forgot' | 'reset' => {
    if (modeParam === 'forgot') return 'forgot';
    if (modeParam === 'reset') return 'reset';
    if (modeParam === 'staff-register' || (modeParam === 'register' && roleParam === 'staff')) return 'staff';
    if (modeParam === 'admin-register' || (modeParam === 'register' && roleParam === 'admin')) return 'admin';
    if (modeParam === 'register') return 'student';
    return 'signin';
  };

  const activeTab = getActiveTab();

  // Form states - common
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Student specific
  const [rollNumber, setRollNumber] = useState('');
  const [studentDepartment, setStudentDepartment] = useState('Computer Science & Engineering');

  // Staff specific
  const [staffId, setStaffId] = useState('');
  const [staffDepartment, setStaffDepartment] = useState('Campus Security & Property Custody Division');
  const [designation, setDesignation] = useState('Assistant Custody Officer');

  // Admin specific
  const [adminId, setAdminId] = useState('');
  const [adminDepartment, setAdminDepartment] = useState('Dean Office / IT Administration');
  const [inviteCode, setInviteCode] = useState('');
  const [showInviteCode, setShowInviteCode] = useState(false);

  // Password reset
  const [resetEmail, setResetEmail] = useState('');

  // Status feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync / clear on mode change
  useEffect(() => {
    setError(null);
    setSuccessMsg(null);
    const qEmail = searchParams.get('email');
    if (qEmail) {
      setResetEmail(qEmail);
      setEmail(qEmail);
    }
  }, [modeParam, roleParam, searchParams]);

  const handleQuickDemoFill = (demoEmail: string, _demoRole: string) => {
    setEmail(demoEmail);
    const users = storageService.getUsers();
    const foundUser = users.find((u) => u.email.toLowerCase() === demoEmail.toLowerCase());
    setPassword(foundUser?.demoPassword || 'demo123');
    setError(null);
    setSuccessMsg(null);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = authService.signIn(email, password);
      setLoading(false);
      if (res.success && res.user) {
        setCurrentUser(res.user);
        const redirectUrl = searchParams.get('redirect');
        if (redirectUrl) {
          navigate(redirectUrl);
        } else if (res.user.role === 'staff') {
          navigate('/staff');
        } else if (res.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleStudentRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = authService.register({
        name: name.trim(),
        email: email.trim(),
        rollNumber: rollNumber.trim(),
        department: studentDepartment,
        phone: phone.trim() || '+91 98000 00000',
        password: password.trim(),
      });
      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(
          `Student demonstration account created for ${name.trim()}! You can now sign in using your institutional email and password.`
        );
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleStaffRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = authService.registerStaff({
        name: name.trim(),
        email: email.trim(),
        staffId: staffId.trim(),
        department: staffDepartment,
        designation: designation.trim(),
        password: password.trim(),
        phone: phone.trim(),
      });
      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please ensure both password entries are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await authService.registerAdmin({
        name: name.trim(),
        email: email.trim(),
        adminId: adminId.trim(),
        password: password.trim(),
        inviteCode: inviteCode.trim(),
        department: adminDepartment,
      });

      setLoading(false);

      if (res.success && res.user) {
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
        setInviteCode('');
      } else {
        setError(res.message);
      }
    } catch {
      setLoading(false);
      setError('An error occurred during cryptographic verification. Please try again.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = authService.requestPasswordReset(email);
      setLoading(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          setSearchParams({ mode: 'reset', email: email.trim() });
        }, 1200);
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = (resetEmail || email || searchParams.get('email') || '').trim();
    setError(null);
    setSuccessMsg(null);

    if (!targetEmail) {
      setError('Please provide your institutional email address.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const res = authService.resetPassword(targetEmail, password);
      setLoading(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => {
          setEmail(targetEmail);
          setPassword('');
          setSearchParams({ mode: 'signin' });
        }, 1500);
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const tabs = [
    {
      id: 'signin',
      label: 'Sign In',
      icon: <LogIn className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'signin' });
      },
    },
    {
      id: 'student',
      label: 'Student Sign Up',
      icon: <GraduationCap className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'student' });
      },
    },
    {
      id: 'staff',
      label: 'Staff Sign Up',
      icon: <Shield className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'staff' });
      },
    },
    {
      id: 'admin',
      label: 'Admin Sign Up',
      icon: <Key className="w-3.5 h-3.5" />,
      onClick: () => {
        setError(null);
        setSuccessMsg(null);
        setSearchParams({ mode: 'register', role: 'admin' });
      },
    },
  ];

  return (
    <div className="max-w-xl mx-auto my-6 pb-16 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#101F3C] text-white flex items-center justify-center mx-auto shadow-md">
          <GraduationCap className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A]">CampusLost Authentication</h1>
        <p className="text-xs text-[#64748B]">
          Easwari Engineering College Institutional Access &amp; Role Provisioning
        </p>
      </div>

      {/* Framer Motion Segmented Auth Selector (Sign In | Student | Staff | Admin) */}
      {activeTab !== 'forgot' && activeTab !== 'reset' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-slate-200/70 border border-[#CBD5E1] rounded-2xl text-xs font-semibold shadow-xs relative">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative py-2.5 px-3 rounded-xl transition-colors duration-150 flex items-center justify-center gap-1.5 text-xs select-none outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? 'text-white font-bold'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeAuthTabIndicator"
                    className="absolute inset-0 bg-[#2563EB] rounded-xl shadow-xs -z-0"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Main Auth Container */}
      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        {/* Error / Success Notifications */}
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-[#15803D]" />
              <span className="font-semibold">{successMsg}</span>
            </div>
            {activeTab !== 'signin' && (
              <div className="pt-2 border-t border-emerald-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSearchParams({ mode: 'signin' })}
                  className="px-3.5 py-1.5 bg-[#15803D] text-white font-bold text-xs rounded-lg hover:bg-emerald-800 transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <LogIn className="w-3.5 h-3.5" /> Proceed to Sign In
                </button>
              </div>
            )}
          </div>
        )}

        {/* Animated Form Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {/* 1. SIGN IN FORM */}
            {activeTab === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                College Institutional Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. aditya.r@easwari.ac.in"
                  className="w-full h-11 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#0F172A]">Password</label>
                <button
                  type="button"
                  onClick={() => setSearchParams({ mode: 'forgot' })}
                  className="text-[11px] text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-semibold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter demonstration password"
                  className="w-full h-11 pl-10 pr-10 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? 'Authenticating...' : 'Sign In to CampusLost'}
            </button>

            {/* Quick Demo Selector */}
            <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider block">
                  Quick Demo Access:
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">Password: demo123</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('aditya.r@easwari.ac.in', 'Student')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-[#0F172A] text-center font-medium border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-all"
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('p.sundaram@easwari.ac.in', 'Staff')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-[#0F172A] text-center font-medium border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-all"
                >
                  🛡️ Staff Guard
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoFill('admin@easwari.ac.in', 'Admin')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-[#0F172A] text-center font-medium border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-all"
                >
                  ⚙️ Admin
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 2. STUDENT REGISTRATION FORM */}
        {activeTab === 'student' && (
          <form onSubmit={handleStudentRegister} className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-[#E2E8F0] text-[#2563EB] font-semibold text-xs">
              <GraduationCap className="w-4 h-4 text-[#2563EB]" />
              <span>Student Account Registration</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Full Name *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Karthik V."
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Official College Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. karthik.v@easwari.ac.in"
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Roll / Register Number *
                </label>
                <div className="relative">
                  <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. 310622104050"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Contact Phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98402 12345"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Department
              </label>
              <div className="relative">
                <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <select
                  value={studentDepartment}
                  onChange={(e) => setStudentDepartment(e.target.value)}
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                >
                  <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="ECE / EEE Department">ECE / EEE Department</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                  <option value="Biomedical Engineering">Biomedical Engineering</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {loading ? 'Creating Student Account...' : 'Register Student Account'}
            </button>

            <div className="pt-2 text-center text-xs text-[#64748B]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-[#2563EB] hover:text-[#1D4ED8] font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* 3. STAFF REGISTRATION FORM */}
        {activeTab === 'staff' && (
          <form onSubmit={handleStaffRegister} className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-[#E2E8F0] text-[#2563EB] font-semibold text-xs">
              <Shield className="w-4 h-4 text-[#2563EB]" />
              <span>Campus Custody &amp; Staff Registration</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Full Name *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. M. Kavitha / Officer R. Sundaram"
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Official College Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. kavitha.m@easwari.ac.in"
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Staff ID / Employee ID *
                </label>
                <div className="relative">
                  <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    placeholder="e.g. EEC-SEC-404"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Designation *
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    required
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Custody Guard, Lab Officer"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Department *
                </label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <select
                    value={staffDepartment}
                    onChange={(e) => setStaffDepartment(e.target.value)}
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  >
                    <option value="Campus Security & Property Custody Division">
                      Campus Security &amp; Custody
                    </option>
                    <option value="Central Library & Research Desk">
                      Central Library Desk
                    </option>
                    <option value="Central Computing Facility (CCF)">
                      Central Computing Facility
                    </option>
                    <option value="Mechanical Engineering Block">
                      Mechanical Engineering Dept
                    </option>
                    <option value="ECE / EEE Complex">ECE / EEE Complex</option>
                    <option value="Computer Science & Engineering">
                      Computer Science Dept
                    </option>
                    <option value="Admin Block Custody Reception">
                      Admin Block Room 104 Reception
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Staff Contact Phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 44 4392 3004"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {loading ? 'Creating Staff Custody Account...' : 'Register Staff Member'}
            </button>

            <div className="pt-2 text-center text-xs text-[#64748B]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-[#2563EB] hover:text-[#1D4ED8] font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* 4. ADMIN REGISTRATION FORM */}
        {activeTab === 'admin' && (
          <form onSubmit={handleAdminRegister} className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-[#E2E8F0] text-[#B45309] font-semibold text-xs">
              <Key className="w-4 h-4 text-[#B45309]" />
              <span>Privileged Administrator Provisioning</span>
            </div>

            {/* Security Protocol Alert */}
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-[#64748B] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#B45309] font-bold">
                <Info className="w-4 h-4 shrink-0 text-[#B45309]" />
                <span>Restricted Provisioning Policy</span>
              </div>
              <p className="leading-relaxed text-amber-900">
                Administrator access grants privileged oversight over custody records and item moderation. To prevent unauthorized role assignment, registration requires an authorized one-time invitation token generated by Dean / IT Administration from the Admin Console.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Full Name *
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Prof. Rajesh Kumar"
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Official College Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. r.kumar@easwari.ac.in"
                  className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Administrator ID *
                </label>
                <div className="relative">
                  <BadgeCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    required
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="e.g. EEC-ADM-012"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Department / Administrative Unit
                </label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    value={adminDepartment}
                    onChange={(e) => setAdminDepartment(e.target.value)}
                    placeholder="e.g. Dean Office / IT Administration"
                    className="w-full h-10 pl-10 pr-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            {/* Admin Registration Code / Invitation Code */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Admin Registration Code or Invitation Code *</span>
                </label>
                <span className="text-[10px] text-[#64748B]">Required for Admin Role</span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B45309]" />
                <input
                  type={showInviteCode ? 'text' : 'password'}
                  required
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Enter authorized Dean/IT invitation token"
                  className="w-full h-11 pl-10 pr-10 bg-white border border-[#E2E8F0] rounded-xl text-xs font-mono text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#B45309] focus:ring-1 focus:ring-[#B45309] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowInviteCode(!showInviteCode)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  aria-label="Toggle code visibility"
                >
                  {showInviteCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[#64748B] mt-1">
                Demonstration note: Invitation tokens are generated by Dean Dr. Nathan via the Admin Console &gt; Accounts tab. Codes are verified via SHA-256 hash without plaintext exposure.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Administrator Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 pl-10 pr-9 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A]"
                  >
                    {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {loading ? 'Verifying Authorization & Provisioning...' : 'Provision Administrator Account'}
            </button>

            <div className="pt-2 text-center text-xs text-[#64748B]">
              Already have an administrator account?{' '}
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-[#2563EB] hover:text-[#1D4ED8] font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* 5. FORGOT PASSWORD */}
        {activeTab === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="p-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-[11px] text-[#64748B] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>
                Enter your registered Easwari demonstration email to verify your mock account. Since this application runs without a backend mail server, you will proceed directly to choose a new password.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                College Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. aditya.r@easwari.ac.in"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs"
            >
              {loading ? 'Verifying Account...' : 'Verify Demo Account'}
            </button>

            <div className="flex items-center justify-between text-xs pt-2">
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'reset', email })}
                className="text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-semibold"
              >
                Enter New Password &rarr;
              </button>
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-[#64748B] hover:text-[#0F172A]"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 6. RESET PASSWORD */}
        {activeTab === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="p-3.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-[11px] text-[#64748B] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <span>
                Set a new simulated password for your demo account. Changes are saved directly in browser storage and will take effect for subsequent sign-ins.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                College Email Address *
              </label>
              <input
                type="email"
                required
                value={resetEmail || email}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="e.g. aditya.r@easwari.ac.in"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                New Demonstration Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-10 px-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl shadow-xs"
            >
              {loading ? 'Saving...' : 'Update Demonstration Password'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setSearchParams({ mode: 'signin' })}
                className="text-xs text-[#2563EB] hover:text-[#1D4ED8] font-bold hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Security Architecture Notice */}
      <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl text-[11px] text-[#64748B] space-y-2 shadow-xs">
        <div className="flex items-center gap-2 text-[#2563EB] font-bold text-xs">
          <Shield className="w-4 h-4 text-[#2563EB]" />
          <span>Security Architecture &amp; Privilege Separation Notice</span>
        </div>
        <p className="leading-relaxed">
          <strong className="text-[#0F172A]">Frontend Demonstration Safeguards:</strong> In this individual student project, administrative provisioning uses client-side SHA-256 token verification. Plaintext secrets are never stored in browser storage or hardcoded in source code.
        </p>
        <p className="leading-relaxed">
          <strong className="text-[#0F172A]">Production Backend Requirement:</strong> Client-side code running in browser storage cannot enforce tamper-proof privilege separation against technical users who inspect localStorage. In a production institutional deployment, true security requires a trusted backend (e.g. Node.js/Java API with database row-level security and campus LDAP/SSO) to enforce role assignments.
        </p>
      </div>
    </div>
  );
};
